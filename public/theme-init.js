(function () {
  try {
    var stored = localStorage.getItem("medresearch_theme");
    var mode = stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    var prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var resolved = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
    var root = document.documentElement;
    if (resolved === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.style.colorScheme = resolved;
  } catch {
    // Ignore storage access restrictions
  }
})();
