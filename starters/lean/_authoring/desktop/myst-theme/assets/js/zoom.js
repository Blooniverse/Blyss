// The stylesheet (assets/css/main.css) sizes the text by the window. A browser that zooms in makes the window smaller
// by as much, so that the text would stay as it is. This script tells the stylesheet the zoom of the browser as --zoom,
// and marks a window that has become narrow or low for its text. It loads before the page shows, so that nothing jumps.
//
// No browser tells its zoom. In Chrome, Edge and Safari, it shows in the size of the window, which they give without
// the zoom, beside that of the page. Firefox gives both with the zoom, so there --zoom stays 1.
(() => {
  const root = document.documentElement;
  // The steps of the browsers.
  const steps = [5, 4, 3, 2.5, 2, 1.75, 1.5, 1.25, 1.15, 1.1, 1, 0.9, 0.85, 0.8, 0.75, 2 / 3, 0.5, 1 / 3, 0.25];

  // The density of a display is mostly a multiple of 1/4. That of the pixels of the page is this density times the zoom.
  function isDensity(density) {
    return density > 0.99 && density < 4.01 && Math.abs(density * 4 - Math.round(density * 4)) < 0.02;
  }

  // Some displays have a density between these.
  function isUncommonDensity(density) {
    return [1.1, 1.2, 1.4, 1.6, 1.8].some(uncommon => Math.abs(density - uncommon) < 0.004);
  }

  // A window has toolbars above its page, or nothing around it in full screen.
  function fits(zoom) {
    const beside = outerWidth - innerWidth * zoom;
    const above = outerHeight - innerHeight * zoom;
    return above > 25 || Math.max(Math.abs(beside), Math.abs(above)) < 2 * zoom;
  }

  // The page is as wide as its window, but for the borders and for less than one of its pixels.
  function fills(zoom) {
    return Math.abs(outerWidth - innerWidth * zoom) < 16 + zoom;
  }

  // When in doubt, the zoom is 1, which leaves the text as the stylesheet alone sizes it.
  function readZoom() {
    // The lower of the two leaves out the toolbars above the page or a sidebar beside it.
    const ratio = Math.min(outerWidth / innerWidth, outerHeight / innerHeight);
    // A phone that shows the desktop site shrinks the page, which is no zoom of the browser.
    const isShrunk = window.visualViewport?.scale < 0.99;
    if (parent !== window || isShrunk || !(ratio > 0) || Math.abs(ratio - 1) < 0.05) return 1;
    return (
      // On most displays, whose density is 1 or 2: any zoom, also between the steps.
      [devicePixelRatio, devicePixelRatio / 2].find(zoom => Math.abs(zoom / ratio - 1) < 0.01 && fits(zoom)) ??
      // On a display of an uncommon density: at 125%, the density of the page is that of a common display at 100%, so that
      // only its width tells them apart.
      steps.find(step => fills(step) && isUncommonDensity(devicePixelRatio / step) && fits(step)) ??
      // With a sidebar and toolbars, which together look like a zoom or a larger one: the largest step that explains
      // the density.
      steps.find(step => step < ratio * 1.01 && (step >= 1 || ratio < 1) && isDensity(devicePixelRatio / step) && fits(step)) ??
      // On a display of any other density.
      steps.find(step => fills(step) && fits(step)) ??
      1
    );
  }

  let isNarrow = false;

  function update() {
    if (window.visualViewport?.scale > 1.01) return; // two fingers enlarge the page as it is
    const zoom = readZoom();
    root.style.setProperty("--zoom", zoom);
    // The text is 3% of the shorter side times the zoom. The window is thus narrow below about 33rem, and low below 15rem.
    isNarrow = zoom > 1 && innerWidth < innerHeight * zoom;
    root.toggleAttribute("data-narrow", isNarrow);
    root.toggleAttribute("data-low", innerHeight < 0.45 * Math.min(innerWidth, innerHeight) * zoom);
  }

  update();
  addEventListener("resize", update);
  addEventListener("pageshow", update);
  // The zoom does not apply to the paper, which may be wide enough for the columns.
  addEventListener("beforeprint", () => root.toggleAttribute("data-narrow", false));
  addEventListener("afterprint", () => root.toggleAttribute("data-narrow", isNarrow));
})();
