/* Runs before first paint so script-only states never flash. If main.js fails, undo after 3s. */
document.documentElement.classList.add('js');
setTimeout(function () {
  if (!window.fbfReady) document.documentElement.classList.remove('js');
}, 3000);
