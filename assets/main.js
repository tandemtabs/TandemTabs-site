// TandemTabs site. No dependencies, no tracking.
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Download buttons point at the Releases page. Once a release has TandemTabs.dmg, they download it.
  var DMG = "https://github.com/tandemtabs/TandemTabs/releases/latest/download/TandemTabs.dmg";
  if (window.fetch) {
    fetch("https://api.github.com/repos/tandemtabs/TandemTabs/releases/latest")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (release) {
        if (!release || !(release.assets || []).some(function (a) { return a.name === "TandemTabs.dmg"; })) return;
        document.querySelectorAll("[data-download]").forEach(function (a) {
          a.href = DMG;
          a.title = "TandemTabs " + (release.tag_name || "") + " for macOS";
        });
      })
      .catch(function () {});
  }

  // Demo video: poster fallback if assets/demo.mp4 can't be loaded.
  var player = document.querySelector("[data-player]");
  var video = player && player.querySelector("video");
  if (video) {
    var fallback = function () {
      player.classList.add("is-missing");
      player.querySelector(".player-fallback").hidden = false;
    };
    var src = video.querySelector("source");
    if (src) src.addEventListener("error", fallback);
    video.addEventListener("error", fallback);
    // NETWORK_NO_SOURCE is also reported briefly while the browser picks a <source>, so only
    // trust it once the page has loaded (an error that fired before this script ran is caught here).
    if (video.error) fallback();
    else window.addEventListener("load", function () {
      if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE && video.readyState === 0) fallback();
    });
  }

  // Navigation tab bar: the tab of the section in view is the active one.
  var navTabs = Array.prototype.slice.call(document.querySelectorAll("[data-spy]"));
  var sections = navTabs.map(function (t) { return document.getElementById(t.getAttribute("data-spy")); });
  function spy() {
    var line = window.innerHeight * 0.35, current = 0;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) current = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
    navTabs.forEach(function (t, i) {
      t.classList.toggle("is-active", i === current);
      if (i === current) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
    });
  }
  if (navTabs.length) {
    var queued = false;
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; spy(); });
    }, { passive: true });
    window.addEventListener("resize", spy);
    spy();
  }

  // Playground: behaves like a real group.
  var play = document.querySelector("[data-play]");
  if (!play) return;
  var tabs = Array.prototype.slice.call(play.querySelectorAll(".tab"));
  var wins = Array.prototype.slice.call(play.querySelectorAll(".win"));
  var stage = play.querySelector("[data-stage]");
  var pip = play.querySelector("[data-pip]");
  var pipLog = play.querySelector("[data-pip-log]");
  var pipBadge = play.querySelector("[data-pip-badge]");
  var hint = play.querySelector("[data-hint]");
  var splitChip = play.querySelector('[data-act="split"]');
  var pipChip = play.querySelector('[data-act="pip"]');
  var TERM = 1;
  var state = { active: 0, previous: 1, split: false, pip: false };

  function render() {
    var panes = state.split ? [state.previous, state.active] : [state.active];
    wins.forEach(function (w, i) {
      var shown = panes.indexOf(i) !== -1;
      w.classList.toggle("is-shown", shown);
      w.style.order = shown ? panes.indexOf(i) : 0;
    });
    tabs.forEach(function (t, i) {
      var on = i === state.active;
      t.classList.toggle("is-active", on);
      t.classList.toggle("is-pane", state.split && panes.indexOf(i) !== -1);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    // Like the app: the panel shows only while its own window isn't on screen.
    var termVisible = panes.indexOf(TERM) !== -1;
    pip.hidden = !state.pip || termVisible;
    pipBadge.hidden = !state.pip;
    splitChip.setAttribute("aria-pressed", state.split ? "true" : "false");
    pipChip.setAttribute("aria-pressed", state.pip ? "true" : "false");
  }

  function select(i) {
    if (i === state.active) return;
    if (state.split && i !== state.previous) state.split = false; // a third tab ends side by side
    state.previous = state.active;
    state.active = i;
    render();
  }
  function step(d) { select((state.active + d + tabs.length) % tabs.length); }
  function say(html) { hint.innerHTML = html; }

  function toggleSplit() {
    state.split = !state.split;
    say(state.split ? "Side by side. Click either pane's tab: nothing moves. Pick a third tab to go back."
                    : "Back to one window.");
    render();
  }
  function togglePip() {
    state.pip = !state.pip;
    if (state.pip && state.active === TERM) say("The terminal is in picture in picture. Now switch to another tab.");
    else if (state.pip) say("The terminal is in picture in picture. The tests keep running in the panel.");
    else say("Picture in picture closed.");
    render();
  }

  tabs.forEach(function (t, i) { t.addEventListener("click", function () { select(i); }); });
  play.querySelector(".bar").addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
      tabs[state.active].focus();
    }
  });
  splitChip.addEventListener("click", toggleSplit);
  pipChip.addEventListener("click", togglePip);
  play.querySelector("[data-pip-close]").addEventListener("click", function () { if (state.pip) togglePip(); });
  pip.addEventListener("click", function (e) { if (!e.target.closest("[data-pip-close]")) select(TERM); });

  // The real shortcuts work on the page: ⌃⌥←/→, ⌃⌥1–4, ⌃⌥S, ⌃⌥P.
  document.addEventListener("keydown", function (e) {
    if (!e.ctrlKey || !e.altKey || e.metaKey) return;
    var c = e.code;
    if (c === "ArrowRight") step(1);
    else if (c === "ArrowLeft") step(-1);
    else if (c === "KeyS") toggleSplit();
    else if (c === "KeyP") togglePip();
    else if (/^Digit[1-9]$/.test(c)) select(Math.min(+c.slice(5), tabs.length) - 1);
    else return;
    e.preventDefault();
  });

  // A test run that keeps going, so the picture in picture is visibly live.
  var log = play.querySelector("[data-log]");
  var suites = ["SplitViewTests", "PictureInPictureTests", "MissionControlTests", "ControlTests", "KeyboardNavigationTests",
    "LiveDragAndFullscreenTests", "TabBarAppearanceTests", "DiagnosticsTests", "FillScreenTests", "PersistenceTests"];
  var lines = ['<span class="dim">$ swift test --package-path Packages/TandemKit</span>', "Building for debugging...", "Build complete! (4.12s)"];
  var n = 0, passed = 0;
  function tick() {
    if (document.hidden) return;
    var suite = suites[n % suites.length];
    var count = 3 + (n * 7) % 11;
    passed += count;
    lines.push('<span class="ok">✔</span> ' + suite + " <span class=\"dim\">" + count + " tests, " + (0.04 + (n % 5) * 0.03).toFixed(2) + "s</span>");
    n++;
    if (n % suites.length === 0) {
      lines.push('<span class="ok">✔ Test run with ' + passed + " tests passed</span>", '<span class="dim">$ swift test  # again</span>');
      passed = 0;
    }
    lines = lines.slice(-18);
    log.innerHTML = lines.join("\n");
    pipLog.innerHTML = lines.slice(-9).join("\n");
  }
  tick();
  setInterval(tick, reduceMotion ? 2500 : 700);
  render();
})();
