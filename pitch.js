// Use VTurb playback time in seconds, never time spent on the page.
(() => {
  const pitch = 45 * 60 + 47;
  const player = document.querySelector('vturb-smartplayer');
  if (!player) return;
  const events = ['video:timeupdate', 'video:play', 'video:playing', 'video:seeked'];
  function checkPitch() {
    if (player.inSmartAutoPlay || player.inResume) return;
    const time = player.currentTime;
    if (!Number.isFinite(time) || time < pitch) return;
    // Once unlocked, keep the offer visible for this page view.
    for (const event of events) player.removeEventListener(event, checkPitch);
    document.documentElement.removeAttribute('data-before-pitch');
    document.dispatchEvent(new Event('offer:ready'));
  }
  for (const event of events) player.addEventListener(event, checkPitch);
})();
