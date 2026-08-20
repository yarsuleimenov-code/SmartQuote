(function () {
  const navigationVersion = "20260820-contact-directory";

  function versioned(src) {
    return `${src}?v=${navigationVersion}`;
  }

  function loadScript(src, onLoad) {
    const script = document.createElement("script");
    script.src = versioned(src);
    script.async = false;
    script.onload = onLoad;
    script.onerror = () => console.error(`Unable to load navigation dependency: ${src}`);
    document.head.appendChild(script);
  }

  function start() {
    if (window.OperationalTowerNavigationRuntime?.init) {
      window.OperationalTowerNavigationRuntime.init();
      return;
    }
    loadScript("js/navigation.js");
  }

  if (window.OperationalTowerNavigation) start();
  else loadScript("js/navigationConfig.js", start);
})();
