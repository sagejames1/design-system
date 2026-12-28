// Runs inside the page (added with page.addInitScript) and exposes window.a11y,
// which reads colors, backgrounds and focus state the way the browser renders them.
window.a11y = (() => {
  let ctx;

  // Any CSS color the browser supports (hex, rgb, oklch, named, system colors) as [r, g, b, a]
  function toRGBA(color) {
    ctx ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
      willReadFrequently: true,
    });
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "transparent";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  }

  function blend([r, g, b, a], [br, bg, bb]) {
    return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1];
  }

  // The solid color behind an element, compositing translucent ancestors.
  // Returns null when a background image makes the color unknowable.
  function background(el) {
    const layers = [];
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none") return null;
      const color = toRGBA(style.backgroundColor);
      if (color[3] > 0) layers.push(color);
      if (color[3] >= 1) break;
    }
    return layers.reverse().reduce((under, layer) => blend(layer, under), toRGBA("Canvas"));
  }

  function describe(el) {
    const set = el.closest("[data-set]")?.dataset.set;
    const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${set ? `[data-set="${set}"] ` : ""}<${el.localName}> "${text}"`;
  }

  // Every --sj-color-* variable declared on :root, resolved the way an element renders it,
  // inside a [data-color-scheme] region when `scheme` is given
  function colorTokens(scheme) {
    const names = new Set();
    const walk = (rules) => {
      for (const rule of rules) {
        if (rule.selectorText === ":root") {
          for (const name of rule.style) if (name.startsWith("--sj-color-")) names.add(name);
        }
        if (rule.cssRules) walk(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules);
    const region = document.body.appendChild(document.createElement("div"));
    if (scheme) region.dataset.colorScheme = scheme;
    const probe = region.appendChild(document.createElement("span"));
    const tokens = Object.fromEntries(
      [...names].map((name) => {
        // background-color does not inherit, so an unresolvable token reads as transparent
        probe.style.backgroundColor = `var(${name})`;
        return [name.slice("--sj-color-".length), toRGBA(getComputedStyle(probe).backgroundColor)];
      }),
    );
    region.remove();
    return tokens;
  }

  // Every visible element that directly holds text, with its rendered colors and type
  // Every element under root, and root itself, that holds text directly
  function textRuns(root = document.body) {
    const runs = [];
    for (const el of [root, ...root.querySelectorAll("*")]) {
      const hasText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      if (!hasText || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const style = getComputedStyle(el);
      runs.push({
        element: describe(el),
        color: blend(toRGBA(style.color), background(el) ?? [0, 0, 0, 1]),
        background: background(el),
        fontSize: parseFloat(style.fontSize),
        fontWeight: Number(style.fontWeight),
        small: !!el.closest("small"),
      });
    }
    return runs;
  }

  const FOCUSABLE =
    'a[href], area[href], button, input, select, textarea, summary, iframe, [contenteditable=""], [contenteditable="true"], [tabindex]';

  // A named group of radio buttons is one Tab stop, its checked button or else its first; arrow keys move inside it
  function radioStop(el) {
    if (el.type !== "radio" || !el.name) return true;
    const group = [...document.querySelectorAll(`input[type="radio"]`)].filter(
      (other) => other.name === el.name && other.form === el.form && !other.disabled,
    );
    return el === (group.find((other) => other.checked) ?? group[0]);
  }

  // Elements a keyboard user should reach with Tab, in DOM order, each tagged with an index
  function tabStops() {
    return [...document.querySelectorAll(FOCUSABLE)]
      .filter((el) => el.tabIndex >= 0 && !el.disabled && el.checkVisibility({ visibilityProperty: true }))
      .filter(radioStop)
      .map((el, i) => {
        el.dataset.a11yStop = i;
        return { index: i, element: describe(el), tabIndex: el.getAttribute("tabindex") };
      });
  }

  // State of the focused element: its indicator, and whether something covers it (WCAG 2.4.11)
  function focusState() {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const inset = 1;
    const points = [
      [rect.left + rect.width / 2, rect.top + rect.height / 2],
      [rect.left + inset, rect.top + inset],
      [rect.right - inset, rect.top + inset],
      [rect.left + inset, rect.bottom - inset],
      [rect.right - inset, rect.bottom - inset],
    ].filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
    const visiblePoints = points.filter(([x, y]) => {
      const hit = document.elementFromPoint(x, y);
      return hit && (hit === el || el.contains(hit));
    }).length;
    return {
      index: el.dataset.a11yStop === undefined ? null : Number(el.dataset.a11yStop),
      element: describe(el),
      focusVisible: el.matches(":focus-visible"),
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth),
      outlineColor: toRGBA(style.outlineColor),
      boxShadow: style.boxShadow,
      background: background(el.parentElement),
      visiblePoints,
    };
  }

  // Whether a control opens a menu that is now closed: a button with aria-expanded="false", a
  // button that opens a native popover (popovertarget), or the summary of a closed <details>
  function collapsed(el) {
    if (!el) return false;
    if (el.getAttribute("aria-expanded") === "false") return true;
    if (el.popoverTargetElement) return !el.popoverTargetElement.matches(":popover-open");
    return el.localName === "summary" && !el.parentElement.open;
  }

  return { toRGBA, background, describe, colorTokens, textRuns, tabStops, focusState, collapsed };
})();
