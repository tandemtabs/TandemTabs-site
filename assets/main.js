// Shows the "Demo video coming soon" fallback when assets/demo.mp4 is missing
// or can't be played. Does nothing if the <video> was swapped for a YouTube embed.
(function () {
  var player = document.querySelector("[data-player]");
  if (!player) return;
  var video = player.querySelector("video");
  if (!video) return;

  function showFallback() {
    player.classList.add("is-missing");
    var fallback = player.querySelector(".player-fallback");
    if (fallback) fallback.hidden = false;
  }

  // Errors on <source> elements don't bubble to <video>; listen on each one.
  var sources = video.querySelectorAll("source");
  if (sources.length) {
    sources[sources.length - 1].addEventListener("error", showFallback);
  }
  video.addEventListener("error", showFallback);

  // Covers the case where the error fired before this script ran.
  if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
    showFallback();
  }
})();
