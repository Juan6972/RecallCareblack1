
/* Sticky offer bar. Shows when the hidden offer ([data-fv-offer]) is visible, steps aside while a package box is on screen. No libraries. */
(function () {
  function init() {
    var bar = document.getElementById('fv-sticky'), tab = document.getElementById('fv-sticky-tab'), gate = document.querySelector('[data-fv-offer]');
    if (!bar || !tab) return;
    var open = false, minimised = false, overPkg = false, top = false;
    var player = document.querySelector('.video-box') || document.querySelector('[id^=vidalytics_embed_]');
    var pkgs = [].slice.call(document.querySelectorAll('.pkgcontainer'));
    /* lowest per-bottle price on the page */
    var low = null;
    [].forEach.call(document.querySelectorAll('.pkgprc'), function (p) { var m = /(\d+(?:\.\d+)?)/.exec(p.textContent.replace(/,/g, '')); if (m) { var n = parseFloat(m[1]); if (low === null || n < low) low = n; } });
    if (low !== null) bar.querySelector('.fvs-price').innerHTML = 'As low as <b>$' + low + '/bottle</b>';
    function raise(el) { el.hidden = false; el.fvsWant = true; var up = function () { if (el.fvsWant) el.classList.add('is-up'); }; if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(up); }); setTimeout(up, 120); }
    function lower(el) { el.fvsWant = false; el.classList.remove('is-up'); }
    function render() {
      if (!open) return;
      var showBar = !minimised && !overPkg, showTab = minimised && !overPkg;
      bar.classList.toggle('is-top', top); tab.classList.toggle('is-top', top);
      if (showBar) raise(bar); else lower(bar);
      if (showTab) raise(tab); else lower(tab);
      document.body.classList.toggle('fvs-on', showBar && !top);
    }
    function visible() { return !gate || (getComputedStyle(gate).display !== 'none' && gate.offsetHeight > 0); }
    function check() { if (!open && visible()) { open = true; render(); clearInterval(poll); if (mo) mo.disconnect(); } }
    var mo = null, poll = setInterval(check, 500);
    if (gate && window.MutationObserver) { mo = new MutationObserver(check); mo.observe(gate, { attributes: true, attributeFilter: ['style', 'class'] }); mo.observe(document.head, { childList: true }); }
    check();
    /* step aside while any package box is on screen */
    if (window.IntersectionObserver && pkgs.length) {
      var seen = {};
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { seen[pkgs.indexOf(e.target)] = e.isIntersecting; });
        overPkg = Object.keys(seen).some(function (k) { return seen[k]; });
        render();
      }, { rootMargin: '0px 0px -90px 0px', threshold: 0.15 });
      pkgs.forEach(function (p) { io.observe(p); });
    }
    /* button: the nearest package section below, else the first one */
    bar.querySelector('.fvs-btn').addEventListener('click', function (e) {
      if (!pkgs.length) return;
      e.preventDefault();
      var t = pkgs[0];
      for (var i = 0; i < pkgs.length; i++) { if (pkgs[i].getBoundingClientRect().top > 40) { t = pkgs[i]; break; } }
      var sec = t.closest('[class*="sec"]'), h = sec && sec.querySelector('h1,h2,h3,.s2hding,.s9hding,p[class*="hding"]');
      var anchor = (h && h.getBoundingClientRect().top < t.getBoundingClientRect().top && t.getBoundingClientRect().top - h.getBoundingClientRect().top < 220) ? h : t;
      var y = anchor.getBoundingClientRect().top + window.pageYOffset - 16;
      try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (err) { window.scrollTo(0, y); }
    });
    /* dock at the top while the video reaches into the bottom strip of the screen (captions, controls) */
    function dock() {
      if (!player) return;
      var r = player.getBoundingClientRect(), strip = (bar.offsetHeight || 90) + 8, t = r.top < innerHeight && r.bottom > innerHeight - strip && r.bottom > 0;
      if (t !== top) { top = t; render(); }
    }
    var ticking = false;
    function onScroll() { if (ticking) return; ticking = true; (window.requestAnimationFrame || setTimeout)(function () { ticking = false; dock(); }); }
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll);
    dock();
    bar.querySelector('.fvs-x').addEventListener('click', function () { minimised = true; render(); });
    tab.addEventListener('click', function () { minimised = false; render(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
