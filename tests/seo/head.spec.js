// What search engines and link previews read from each brand's built site: titles, descriptions,
// canonical and Open Graph tags, the sitemap, robots.txt, the 404 page and structured data. The
// values come from the brand's content/site.json and content pages, so every brand is checked against its own.
import { existsSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { brandDir, brandOf, contentFiles, pathOf, readContent, siteOf } from "../a11y/support.js";

// The brand's content pages by path, with the title and description each must show
const contentPages = async (brand) =>
  contentFiles(brand).map((file) => ({ path: pathOf(file), ...readContent(brand, file) }));

// An attribute of the first match, or null at once when nothing matches
const attr = (page, selector, name) =>
  page.evaluate(([s, n]) => document.querySelector(s)?.getAttribute(n) ?? null, [selector, name]);

// The preview server answers a missing file with the home page, so check the type as well as the status
const isImage = async (request, path) => {
  const response = await request.get(path);
  return response.ok() && (response.headers()["content-type"] ?? "").startsWith("image/");
};

test.skip(
  () => test.info().project.name.startsWith("webkit") || !!test.info().project.metadata.theme,
  "reads the built HTML, so the engine and theme do not matter",
);

test("every content page has its title, description, language, canonical and link preview", async ({
  page,
  request,
}) => {
  const site = await siteOf(brandOf());
  for (const { path, title, description } of await contentPages(brandOf())) {
    await page.goto(path);
    const url = new URL(path, site.url).href;
    await expect
      .soft(page, `${path}: the title names the page and the site`)
      .toHaveTitle(title === site.name ? title : `${title} · ${site.name}`);
    expect.soft(await attr(page, 'meta[name="description"]', "content"), `${path}: description`).toBe(description);
    expect.soft(await attr(page, "html", "lang"), `${path}: lang comes from site.json locale`).toBe(site.locale);
    expect.soft(await attr(page, 'link[rel="canonical"]', "href"), `${path}: canonical`).toBe(url);
    expect.soft(await attr(page, 'meta[property="og:url"]', "content"), `${path}: og:url`).toBe(url);
    expect.soft(await attr(page, 'meta[property="og:title"]', "content"), `${path}: og:title`).toBe(title);
    await expect.soft(page.locator('meta[name="robots"]'), `${path} should be indexable`).toHaveCount(0);

    // The preview image must be an absolute address on the site, and the file must exist
    const image = new URL(/** @type {string} */ (await attr(page, 'meta[property="og:image"]', "content")));
    expect.soft(image.origin, `${path}: og:image must be absolute, on ${site.url}`).toBe(new URL(site.url).origin);
    expect.soft(await isImage(request, image.pathname), `${path}: ${image.pathname} must be an image`).toBe(true);
  }
});

test("the favicon exists", async ({ page, request }) => {
  await page.goto("/");
  const icon = /** @type {string} */ (await attr(page, 'link[rel="icon"]', "href"));
  expect(await isImage(request, icon), `add ${icon} to ${brandDir(brandOf())}/public/`).toBe(true);
});

test("the web manifest is linked when the brand has one, and names the site and real icons", async ({
  page,
  request,
}) => {
  const site = await siteOf(brandOf());
  const shipsOne = existsSync(path.join(brandDir(brandOf()), "public/site.webmanifest"));
  await page.goto("/");
  const href = await attr(page, 'link[rel="manifest"]', "href");
  expect(href, shipsOne ? "link public/site.webmanifest" : "no manifest, so no link").toBe(
    shipsOne ? "/site.webmanifest" : null,
  );
  if (!href) return;
  const manifest = await (await request.get(href)).json();
  expect.soft(manifest.name, "the manifest names the site").toBe(site.name);
  expect.soft(manifest.icons?.length, "the manifest lists its icons").toBeGreaterThan(0);
  for (const { src } of manifest.icons ?? []) {
    expect.soft(await isImage(request, src), `${src} in the manifest must be an image`).toBe(true);
  }
});

test("the sitemap lists every indexable page by its full address, and robots.txt points to it", async ({ request }) => {
  const site = await siteOf(brandOf());
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc).sort();
  const indexable = (await contentPages(brandOf()))
    .filter((p) => !p.noindex)
    .map((p) => new URL(p.path, site.url).href);
  expect(listed, "the showcase and noindex pages stay out").toEqual(indexable.sort());
  expect(await (await request.get("/robots.txt")).text()).toContain(
    `Sitemap: ${new URL("/sitemap.xml", site.url).href}`,
  );
});

test("the showcase stays out of search results", async ({ page }) => {
  await page.goto("/showcase/");
  expect(await attr(page, 'meta[name="robots"]', "content")).toBe("noindex");
});

test("404.html has the shell, one h1, no canonical and stays out of search results", async ({ page }) => {
  const response = await page.goto("/404.html");
  expect(response?.status()).toBe(200);
  for (const role of ["banner", "main", "contentinfo"]) await expect.soft(page.getByRole(role)).toHaveCount(1);
  await expect.soft(page.locator("h1")).toHaveCount(1);
  expect.soft(await attr(page, 'meta[name="robots"]', "content")).toBe("noindex");
  await expect.soft(page.locator('link[rel="canonical"], meta[property="og:url"]')).toHaveCount(0);
});

test("the home page describes the organization in structured data", async ({ page }) => {
  const site = await siteOf(brandOf());
  await page.goto("/");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const organization = blocks.map((text) => JSON.parse(text)).find((data) => data["@type"] === "Organization");
  expect(organization, "add Organization JSON-LD to the home page").toMatchObject({
    "@context": "https://schema.org",
    name: site.name,
    url: new URL("/", site.url).href,
  });
});
