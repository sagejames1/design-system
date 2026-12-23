// What search engines and link previews read from each brand's built site: titles, descriptions,
// canonical and Open Graph tags, the sitemap, robots.txt, the 404 page and structured data. The
// values come from the brand's site.js and content pages, so every brand is checked against its own.
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test, expect } from "@playwright/test";
import { brandOf, contentPaths, siteOf } from "../a11y/support.js";

const content = fileURLToPath(new URL("../../src/brands/", import.meta.url));

// The brand's content pages by path, with the title and description each must show
async function contentPages(brand) {
  const files = readdirSync(`${content}${brand}/content`).filter((file) => file.endsWith(".js"));
  return Promise.all(
    files.map(async (file, i) => ({
      path: contentPaths(brand)[i],
      ...(await import(`${content}${brand}/content/${file}`)).default,
    })),
  );
}

// An attribute of the first match, or null at once when nothing matches
const attr = (page, selector, name) =>
  page.evaluate(([s, n]) => document.querySelector(s)?.getAttribute(n) ?? null, [selector, name]);

// The preview server answers a missing file with the home page, so check the type as well as the status
const isImage = async (request, path) => {
  const response = await request.get(path);
  return response.ok() && (response.headers()["content-type"] ?? "").startsWith("image/");
};

test.skip(() => test.info().project.name.startsWith("webkit"), "reads the built HTML, so the engine does not matter");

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
    expect.soft(await attr(page, "html", "lang"), `${path}: lang comes from site.js locale`).toBe(site.locale);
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
  expect(await isImage(request, icon), `add ${icon} to src/brands/${brandOf()}/public/`).toBe(true);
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
