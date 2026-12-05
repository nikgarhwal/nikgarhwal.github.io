// theme.js runs first, before the page is drawn, so there is no flash of the wrong theme.
// It also marks whether the visitor prefers calm (reduced) motion.
(function () {
  var root = document.documentElement, theme = null, motion = null;
  try { theme = localStorage.getItem("theme"); motion = localStorage.getItem("motion"); } catch (e) {}
  root.dataset.theme = theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  root.dataset.motion = motion || (matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduced" : "full");
})();
