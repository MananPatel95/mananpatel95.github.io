/* Shared light/dark setting. The homepage toggle saves localStorage "theme"
   ("dark" or "light"); older pages saved "darkMode" ("true"). Load this in
   <head> before any stylesheet so pages don't flash the wrong theme. */
(function () {
    var dark = false;
    try {
        var theme = localStorage.getItem('theme');
        dark = theme ? theme === 'dark' : localStorage.getItem('darkMode') === 'true';
    } catch (e) {}
    document.documentElement.classList.toggle('dark', dark);
})();
