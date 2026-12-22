// Checks axe does not make: names and roles, links, reduced motion, reflow and text resizing.
import { test, expect } from "@playwright/test";
import { openShowcase, setNames } from "./support.js";

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

test.describe("names and roles", () => {
  test("every set is a section with a heading", async ({ page }) => {
    for (const name of setNames) {
      for (const set of await page.locator(`[data-set="${name}"]`).all()) {
        await expect.soft(set, `set "${name}" should render a <section>`).toHaveJSProperty("localName", "section");
        await expect.soft(set.getByRole("heading").first(), `set "${name}" needs a heading`).toBeVisible();
      }
    }
  });

  test("link text makes sense out of context (WCAG 2.4.9, best practice)", async ({ page }) => {
    const generic = /^(read more|more|learn more|click here|here|link|details|continue)$/i;
    const vague = [];
    for (const link of await page.getByRole("link").all()) {
      const name = (await link.evaluate((el) => el.ariaLabel ?? el.textContent)).trim();
      const description = await link.getAttribute("aria-describedby");
      if (generic.test(name) && !description) vague.push(`"${name}" in ${await link.evaluate((el) => window.a11y.describe(el.closest("[data-card], [data-set]")))}`);
    }
    expect(vague, "say where the link goes, or point aria-describedby at the card's heading").toEqual([]);
  });

  test("links in text are underlined, so color is not the only cue (WCAG 1.4.1)", async ({ page }) => {
    for (const link of await page.locator("main p a[href]").all()) {
      await expect.soft(link).toHaveCSS("text-decoration-line", /underline/);
    }
  });
});

test.describe("reduced motion (WCAG 2.3.3, best practice)", () => {
  test.use({ reducedMotion: "reduce" });

  test("nothing moves when the visitor asks for reduced motion", async ({ page }) => {
    for (const control of await page.locator("a[href], button, [tabindex]").all()) {
      await control.hover();
      await control.focus();
    }
    const moving = await page.evaluate(() => {
      const motion = /^(all|transform|translate|scale|rotate|top|right|bottom|left|inset.*|margin.*|block-size|inline-size|width|height)$/;
      const found = [];
      if (getComputedStyle(document.documentElement).scrollBehavior === "smooth") found.push("html: scroll-behavior: smooth");
      for (const el of document.querySelectorAll("*")) {
        for (const pseudo of [null, "::before", "::after"]) {
          const s = getComputedStyle(el, pseudo);
          const seconds = (list) => list.split(",").map((t) => parseFloat(t) * (t.trim().endsWith("ms") ? 0.001 : 1));
          const durations = seconds(s.animationDuration);
          if (s.animationName !== "none" && durations.some((d) => d > 0.01)) found.push(`${window.a11y.describe(el)}${pseudo ?? ""}: animation ${s.animationName}`);
          const props = s.transitionProperty.split(",").map((p) => p.trim());
          const tDur = seconds(s.transitionDuration);
          props.forEach((p, i) => {
            if (motion.test(p) && tDur[i % tDur.length] > 0.01) found.push(`${window.a11y.describe(el)}${pseudo ?? ""}: transition ${p}`);
          });
        }
      }
      return found;
    });
    expect(moving, "wrap motion in @media (prefers-reduced-motion: no-preference)").toEqual([]);
  });
});

test.describe("resizing and reflow", () => {
  // Content that a clipping container cuts off, and, for reflow, a page that scrolls sideways
  const overflow = (page, { sideways = false } = {}) =>
    page.evaluate((sideways) => {
      const found = [];
      if (sideways && document.documentElement.scrollWidth > innerWidth + 1) found.push(`page scrolls sideways: ${document.documentElement.scrollWidth}px wide in a ${innerWidth}px window`);
      for (const el of document.body.querySelectorAll("*")) {
        const s = getComputedStyle(el);
        const clips = /hidden|clip/.test(s.overflowX + s.overflowY);
        if (clips && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) found.push(`${window.a11y.describe(el)} clips its content`);
      }
      return found;
    }, sideways);

  test("content reflows at 320px wide without sideways scrolling (WCAG 1.4.10)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await overflow(page, { sideways: true })).toEqual([]);
  });

  test("text resized to 200% loses no content (WCAG 1.4.4)", async ({ page }) => {
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    expect(await overflow(page)).toEqual([]);
  });

  test("increased text spacing loses no content (WCAG 1.4.12)", async ({ page }) => {
    await page.addStyleTag({
      content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
        p { margin-block-end: 2em !important; }`,
    });
    expect(await overflow(page)).toEqual([]);
  });
});
