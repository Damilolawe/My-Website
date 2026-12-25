// Runs before first paint: pick the 3D layout up front so the page does not shift when it arrives.
(function () {
  var c = document.createElement('canvas');
  if (window.WebGL2RenderingContext && c.getContext && !(navigator.connection && navigator.connection.saveData)) {
    document.documentElement.className += ' gl';
  }
})();
