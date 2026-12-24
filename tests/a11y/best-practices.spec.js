// Checks axe does not make: names and roles, links, reduced motion, reflow and text resizing.
import { test, expect } from "@playwright/test";
import { brandOf, openShowcase, sectionNames } from "./support.js";

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

test.describe("names and roles", () => {
  test("every set is a named section with a heading", async ({ page }) => {
    for (const name of sectionNames(brandOf())) {
      for (const set of await page.locator(`[data-set="${name}"]`).all()) {
        await expect.soft(set, `set "${name}" should render a <section>`).toHaveJSProperty("localName", "section");
        await expect.soft(set.getByRole("heading").first(), `set "${name}" needs a heading`).toBeVisible();
        // A section is a region landmark only with a name: aria-labelledby on the section, id on its heading
        await expect.soft(set, `set "${name}" should be named by its heading`).toHaveRole("region");
      }
    }
  });

  test("link text makes sense out of context (WCAG 2.4.9, best practice)", async ({ page }) => {
    const generic = /^(read more|more|learn more|click here|here|link|details|continue)$/i;
    const vague = [];
    for (const link of await page.getByRole("link").all()) {
      const name = (await link.evaluate((el) => el.ariaLabel ?? el.textContent)).trim();
      const description = await link.getAttribute("aria-describedby");
      if (generic.test(name) && !description)
        vague.push(
          `"${name}" in ${await link.evaluate((el) => window.a11y.describe(el.closest("[data-card], [data-set]")))}`,
        );
    }
    expect(vague, "say where the link goes, or point aria-describedby at the card's heading").toEqual([]);
  });

  test("images reserve their space before loading and keep their shape", async ({ page }) => {
    const images = page.locator("main img");
    await expect(images, "the showcase should show at least one image").not.toHaveCount(0);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      const state = await image.evaluate(async (img) => {
        // WebKit aborts decode() when it switches srcset candidates midway; the retry waits for the new one
        await img.decode().catch(() => img.decode());
        // The laid-out size, without transforms, so an image that is only rotated does not count as stretched
        const style = getComputedStyle(img);
        const [width, height] = [parseFloat(style.width), parseFloat(style.height)];
        return {
          name: window.a11y.describe(img),
          attrs: Number(img.getAttribute("width")) > 0 && Number(img.getAttribute("height")) > 0,
          shown: width / height,
          file: img.naturalWidth / img.naturalHeight,
        };
      });
      // Without width and height the browser cannot reserve the space, and the page jumps when it loads (CLS)
      expect.soft(state.attrs, `${state.name} needs width and height attributes`).toBe(true);
      expect.soft(Math.abs(state.shown - state.file), `${state.name} is stretched or squashed`).toBeLessThan(0.02);
    }
  });

  test("links are underlined, so color is not the only cue (WCAG 1.4.1)", async ({ page }) => {
    // A link styled as a button has its border as the cue instead
    for (const link of await page.locator("main a[href]:not([data-button])").all()) {
      await expect.soft(link).toHaveCSS("text-decoration-line", /underline/);
    }
  });
});

test.describe("reduced motion (WCAG 2.3.3, best practice)", () => {
  test.use({ reducedMotion: "reduce" });

  test("nothing moves when the visitor asks for reduced motion", async ({ page }) => {
    // Open every disclosure in the content, so controls inside, such as a link in an FAQ answer, can be hovered
    await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)));
    for (const control of await page.locator("a[href], button, [tabindex]").all()) {
      // Focus first: some controls, such as the skip link, are only on screen while focused
      // A control hidden at this width, such as a menu button shown only on phones, cannot be hovered
      await control.focus();
      if (await control.isVisible()) await control.hover();
    }
    const moving = await page.evaluate(() => {
      const motion =
        /^(all|transform|translate|scale|rotate|top|right|bottom|left|inset.*|margin.*|block-size|inline-size|width|height)$/;
      const found = [];
      if (getComputedStyle(document.documentElement).scrollBehavior === "smooth")
        found.push("html: scroll-behavior: smooth");
      for (const el of document.querySelectorAll("*")) {
        for (const pseudo of [null, "::before", "::after"]) {
          const s = getComputedStyle(el, pseudo);
          const seconds = (list) => list.split(",").map((t) => parseFloat(t) * (t.trim().endsWith("ms") ? 0.001 : 1));
          const durations = seconds(s.animationDuration);
          if (s.animationName !== "none" && durations.some((d) => d > 0.01))
            found.push(`${window.a11y.describe(el)}${pseudo ?? ""}: animation ${s.animationName}`);
          const props = s.transitionProperty.split(",").map((p) => p.trim());
          const tDur = seconds(s.transitionDuration);
          props.forEach((p, i) => {
            if (motion.test(p) && tDur[i % tDur.length] > 0.01)
              found.push(`${window.a11y.describe(el)}${pseudo ?? ""}: transition ${p}`);
          });
        }
      }
      return found;
    });
    expect(
      moving,
      "nest @media (prefers-reduced-motion: reduce) in the rule and turn the motion off (src/css/README.md)",
    ).toEqual([]);
  });
});

test.describe("resizing and reflow", () => {
  // Content that spills out of its box, boxes in a set that overlap, and a page that scrolls sideways.
  // These are the usual ways text resizing (1.4.4), text spacing (1.4.12) and reflow (1.4.10) fail.
  // Decoration hidden with aria-hidden="true", such as a layer of icons over a hero, holds no content
  // to lose, so it may clip and overlap.
  const overflow = (page) =>
    page.evaluate(() => {
      const found = [];
      const { scrollWidth } = document.documentElement;
      if (scrollWidth > innerWidth + 1)
        found.push(`page scrolls sideways: ${scrollWidth}px wide in a ${innerWidth}px window`);
      for (const el of document.body.querySelectorAll("*")) {
        const s = getComputedStyle(el);
        if (s.display === "inline" || s.display === "contents" || el.closest('[aria-hidden="true"]')) continue;
        // Visible overflow still pushes into the next box, so every box counts, not only clipping ones.
        // Glyphs of a tall font can poke a few pixels out of a tight line height without hiding
        // anything, so vertical spill counts only beyond 15% of the font size.
        const glyphs = Math.max(1, parseFloat(s.fontSize) * 0.15);
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + glyphs) {
          const clips = /hidden|clip/.test(s.overflowX + s.overflowY);
          found.push(
            `${window.a11y.describe(el)} ${clips ? "clips" : "spills out of its box:"} ${clips ? "its content" : `${el.scrollWidth}x${el.scrollHeight} content in ${el.clientWidth}x${el.clientHeight}`}`,
          );
        }
      }
      const boxes = (parent) =>
        [...parent.children].filter(
          (el) =>
            !["inline", "contents", "none"].includes(getComputedStyle(el).display) &&
            !el.closest('[aria-hidden="true"]'),
        );
      for (const set of document.querySelectorAll("[data-set]")) {
        for (const parent of [set, ...set.querySelectorAll("*")]) {
          const rects = boxes(parent).map((el) => [el, el.getBoundingClientRect()]);
          rects.forEach(([a, ra], i) => {
            for (const [b, rb] of rects.slice(i + 1)) {
              const overlap =
                Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left) > 1 &&
                Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 1;
              if (overlap) found.push(`${window.a11y.describe(a)} overlaps ${window.a11y.describe(b)}`);
            }
          });
        }
      }
      return found;
    });

  const largeText = "html { font-size: 200% !important; }";
  const wideSpacing = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
    p { margin-block-end: 2em !important; }`;

  test("content reflows at 320px wide without sideways scrolling (WCAG 1.4.10)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await overflow(page)).toEqual([]);
  });

  test("text resized to 200% loses no content (WCAG 1.4.4)", { tag: "@viewport" }, async ({ page }) => {
    await page.addStyleTag({ content: largeText });
    expect(await overflow(page)).toEqual([]);
  });

  test("increased text spacing loses no content (WCAG 1.4.12)", { tag: "@viewport" }, async ({ page }) => {
    await page.addStyleTag({ content: wideSpacing });
    expect(await overflow(page)).toEqual([]);
  });

  test("the resize check catches a box too small for its text", async ({ page }) => {
    await page.addStyleTag({ content: `${largeText} [data-card] { block-size: 6rem; }` });
    expect(await overflow(page), "the check found nothing, so the tests above cannot fail").not.toEqual([]);
  });
});
