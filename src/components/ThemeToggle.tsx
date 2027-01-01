const toggleTheme = () => {
  const root = document.documentElement;
  const current =
    root.style.colorScheme ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  root.style.colorScheme = next;
  try {
    localStorage.setItem("react-wordle:theme", next);
  } catch {
    // Storage is blocked: the theme still changes, it just won't be remembered.
  }
};

/** Stateless: styles.css highlights the active half through light-dark(). */
const ThemeToggle = () => (
  <button
    aria-label="Switch between day and night mode"
    className="pill theme-toggle"
    onClick={toggleTheme}
    type="button"
  >
    <span className="day">Day</span>
    <span className="night">Night</span>
  </button>
);

export default ThemeToggle;
