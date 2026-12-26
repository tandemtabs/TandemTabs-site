// TandemTabs site. No dependencies, no tracking.
(function () {
  "use strict";

  // 1. Download buttons. They point at the Releases page by default. When a release with a DMG
  //    exists, they download it directly (GitHub's public API allows cross-origin reads).
  var DMG = "https://github.com/tandemtabs/TandemTabs/releases/latest/download/TandemTabs.dmg";
  if (window.fetch) {
    fetch("https://api.github.com/repos/tandemtabs/TandemTabs/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (release) {
        if (!release || !release.assets) return;
        var hasDmg = release.assets.some(function (a) { return a.name === "TandemTabs.dmg"; });
        if (!hasDmg) return;
        document.querySelectorAll("[data-download]").forEach(function (link) {
          link.href = DMG;
          link.title = "TandemTabs " + (release.tag_name || "") + " for macOS";
        });
      })
      .catch(function () { /* keep the Releases page link */ });
  }

  // 2. Demo video: show the "coming soon" poster when assets/demo.mp4 is missing.
  var player = document.querySelector("[data-player]");
  var video = player && player.querySelector("video");
  if (video) {
    var showFallback = function () {
      player.classList.add("is-missing");
      var fallback = player.querySelector(".player-fallback");
      if (fallback) fallback.hidden = false;
    };
    var sources = video.querySelectorAll("source");
    if (sources.length) sources[sources.length - 1].addEventListener("error", showFallback);
    video.addEventListener("error", showFallback);
    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) showFallback();
  }

  // 3. Hero mock: cycle the tabs like a real group (skipped with reduced motion).
  var mock = document.querySelector("[data-mock]");
  if (!mock || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var tabs = mock.querySelectorAll(".tab");
  var panes = mock.querySelectorAll(".pane");
  var current = 0;
  setInterval(function () {
    if (document.hidden) return;
    tabs[current].classList.remove("is-active");
    panes[current].classList.remove("is-active");
    current = (current + 1) % tabs.length;
    tabs[current].classList.add("is-active");
    panes[current].classList.add("is-active");
  }, 2600);
})();
