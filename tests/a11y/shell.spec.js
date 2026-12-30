// The page shell and each brand's header and footer. Brands design their own header and footer, so
// these tests check what a visitor can do with them, not how they look: skip the header (WCAG 2.4.1),
// find the landmarks, reach every navigation link by keyboard at any width, close a menu with Escape,
// and see the current page.
// Contrast, focus visibility and reflow are covered for them by the other tests, which scan the whole page.
import { test, expect } from "@playwright/test";
import { brandOf, contentPaths, openShowcase, siteOf } from "./support.js";

const paths = () => ["/showcase/", ...contentPaths(brandOf())];

test("a page starts loading the page a visitor points at, and cross-fades into it unless they reduce motion", async ({
  page,
}) => {
  for (const path of paths()) {
    await page.goto(path);
    const rules = await page.locator('script[type="speculationrules"]').allTextContents();
    expect
      .soft(
        rules.map((text) => JSON.parse(text)),
        `${path}: prerender same-origin links on hover (index.html)`,
      )
      .toEqual([{ prerender: [{ where: { href_matches: "/*" }, eagerness: "moderate" }] }]);
  }
  // pageswap, on the page being left, reports the view transition the click started, or none. Every
  // page shares the CSS, so this shows the opt-in. pagereveal on the new page is not used: under load,
  // Chromium driven by Playwright sometimes drops the transition there, with or without the expect link.
  await page.addInitScript(() =>
    addEventListener("pageswap", (event) => sessionStorage.setItem("transition", String(!!event.viewTransition))),
  );
  for (const reducedMotion of /** @type {const} */ (["no-preference", "reduce"])) {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/showcase/");
    // The first link in the header or footer to another page of the site, such as its home page
    const other = 'a[href^="/"]:not([href^="/showcase"], [href^="/#"]):visible';
    await page.locator(`header ${other}, footer ${other}`).first().click();
    await page.waitForURL((url) => url.pathname !== "/showcase/");
    expect
      .soft(await page.evaluate(() => sessionStorage.getItem("transition")), `with reduced motion: ${reducedMotion}`)
      .toBe(String(reducedMotion === "no-preference"));
  }
});

test("the skip link is the first stop, shows when focused and jumps to the main content", async ({ page }) => {
  await openShowcase(page, "/");
  await page.keyboard.press("Tab");
  const skip = page.locator(":focus");
  await expect(skip, "the first Tab should reach the skip link").toHaveAttribute("href", "#main");
  await expect(skip, "the skip link should be on screen while it has focus").toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  // On the first control in <main>, or past <main> when it has none, but never back in the header
  const { where, hasControl } = await page.evaluate(() => {
    const main = /** @type {HTMLElement} */ (document.querySelector("main"));
    const focused = /** @type {Node} */ (document.activeElement);
    const after = main.compareDocumentPosition(focused) & Node.DOCUMENT_POSITION_FOLLOWING;
    return {
      where: main.contains(focused) ? "main" : after ? "after main" : "before main",
      hasControl: Boolean(main.querySelector('a[href], button, summary, input, select, textarea, [tabindex="0"]')),
    };
  });
  expect(where, "Tab after following the skip link should land on the first control in <main>").toBe(
    hasControl ? "main" : "after main",
  );
});

test("every page has one banner, main and contentinfo landmark, and distinctly named navigation", async ({ page }) => {
  for (const path of paths()) {
    await openShowcase(page, path);
    for (const role of ["banner", "main", "contentinfo"]) {
      await expect.soft(page.getByRole(role), `${path} needs exactly one ${role} landmark`).toHaveCount(1);
    }
    const names = await page.getByRole("navigation").evaluateAll((navs) =>
      navs.map((nav) => {
        const labelledBy = nav.getAttribute("aria-labelledby");
        return (labelledBy ? document.getElementById(labelledBy)?.textContent : nav.getAttribute("aria-label")) ?? "";
      }),
    );
    if (names.length > 1) {
      expect
        .soft(
          names.filter((name) => !name.trim()),
          `${path}: name every <nav> with aria-label`,
        )
        .toEqual([]);
      expect.soft(new Set(names).size, `${path}: each <nav> needs a different name, not ${names}`).toBe(names.length);
    }
  }
});

test("Tab reaches every link in the site's nav from the header, at every width", async ({ page }) => {
  const { nav } = await siteOf(brandOf());
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await openShowcase(page, "/");
    const reached = new Set();
    // Tab through the header until focus enters main, opening any collapsed menu on the way
    for (let i = 0; i < 100; i++) {
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() => {
        const el = /** @type {HTMLElement | null} */ (document.activeElement);
        return {
          inMain: Boolean(el?.closest("main")),
          inHeader: Boolean(el?.closest("header") && !el.closest("main")),
          href: el?.getAttribute("href"),
          collapsed: window.a11y.collapsed(el),
        };
      });
      if (focus.inMain) break;
      if (focus.inHeader && focus.href) reached.add(focus.href);
      if (focus.inHeader && focus.collapsed) await page.keyboard.press("Enter");
    }
    const missing = nav.filter(({ href }) => !reached.has(href)).map(({ href, label }) => `${label} (${href})`);
    expect.soft(missing, `at ${width}px, Tab through the header should reach every link in site.json nav`).toEqual([]);
  }
});

test("Escape closes an open menu in the header and puts focus back on its button", async ({ page }) => {
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await openShowcase(page, "/");
    const buttons = page.locator("header:not(main header) :is(button, summary):visible");
    for (const button of await buttons.all()) {
      if (!(await button.evaluate((el) => window.a11y.collapsed(el)))) continue;
      await button.focus();
      await page.keyboard.press("Enter");
      const label = `at ${width}px, the menu ${await button.evaluate((el) => window.a11y.describe(el))}`;
      expect(await button.evaluate((el) => window.a11y.collapsed(el)), `${label} should open on Enter`).toBe(false);
      await page.keyboard.press("Escape");
      expect
        .soft(await button.evaluate((el) => window.a11y.collapsed(el)), `${label} should close on Escape`)
        .toBe(true);
      await expect.soft(button, `${label} should get focus back after Escape`).toBeFocused();
    }
  }
});

test("the footer links to everything in the site's footer list", async ({ page }) => {
  const { footer } = await siteOf(brandOf());
  await openShowcase(page, "/");
  for (const { href, label } of footer) {
    await expect
      .soft(page.getByRole("contentinfo").locator(`a[href="${href}"]`), `the footer should link to ${label} (${href})`)
      .not.toHaveCount(0);
  }
});

test('links in the header and footer mark the current page, and only it, with aria-current="page"', async ({
  page,
}) => {
  for (const path of paths()) {
    await openShowcase(page, path);
    const links = await page
      .locator("header:not(main header) a[href], footer:not(main footer) a[href]")
      .evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), current: a.getAttribute("aria-current") })));
    const wrong = links.filter(({ href, current }) => (href === path) !== (current === "page"));
    expect.soft(wrong, `on ${path}, only links to ${path} should have aria-current="page"`).toEqual([]);
  }
});
