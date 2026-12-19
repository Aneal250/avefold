(() => {
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const label = document.getElementById("themeLabel");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  // Exit cleanly if this script is later reused on a page without the profile UI.
  if (!toggle || !label || !themeColor) return;

  function getSavedTheme() {
    try {
      const savedTheme = localStorage.getItem("profile-theme");
      return savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : null;
    } catch {
      return null;
    }
  }

  function setTheme(theme) {
    const isDark = theme === "dark";
    root.dataset.theme = theme;
    label.textContent = isDark ? "Dark mode" : "Light mode";
    toggle.setAttribute(
      "aria-label",
      `Switch to ${isDark ? "light" : "dark"} mode`,
    );
    toggle.setAttribute("aria-pressed", String(isDark));
    themeColor.content = isDark ? "#090C16" : "#f5f7fb";

    try {
      localStorage.setItem("profile-theme", theme);
    } catch {
      // The toggle still works for this page load when storage is unavailable.
    }
  }

  const initialTheme =
    getSavedTheme() ??
    (window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light");

  setTheme(initialTheme);
  toggle.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
})();
