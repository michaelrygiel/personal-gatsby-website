(function () {
  var theme = 'light';
  try {
    var saved = localStorage.getItem('mr-theme');
    if (saved === 'dark' || saved === 'light') {
      theme = saved;
    }
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);
  var meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = theme;
  }
})();
