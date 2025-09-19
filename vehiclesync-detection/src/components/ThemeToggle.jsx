function ThemeToggle({ theme, handleThemeToggle, className = "" }) {
  return (
    <button
      className={`bg-[var(--card-bg)] text-[var(--text)] p-2 rounded-full hover:bg-[var(--primary)] hover:text-white transition-all duration-200 ${className}`}
      onClick={handleThemeToggle}
      aria-label="Toggle dark/light theme"
    >
      <i className={`fas ${theme === 'dark' ? 'fa-moon' : 'fa-sun'}`}></i>
    </button>
  );
}

export default ThemeToggle;