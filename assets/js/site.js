/* Catmin site: consent banner, store/video click events, lazy YouTube player */
(function () {
  var KEY = 'catmin_consent';
  function g() { if (typeof window.gtag === 'function') window.gtag.apply(null, arguments); }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  /* Small consent card (shown only where consent is required, or when reopened) */
  function showBanner() {
    if (document.querySelector('.consent')) return;
    var d = document.createElement('div');
    d.className = 'consent';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Analytics choice');
    d.innerHTML = '<p><strong>Can we count visits?</strong> <span class="consent-more">This website uses Google Analytics to see which pages help. The Catmin extension itself collects nothing. </span><a href="' + privacyUrl() + '#this-website">Details</a></p>' +
      '<div class="consent-btns"><button type="button" class="btn small" data-c="granted">Allow</button><button type="button" class="btn small ghost" data-c="denied">No thanks</button></div>';
    d.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute('data-c');
      if (!v) return;
      save(v);
      g('consent', 'update', { analytics_storage: v });
      d.remove();
    });
    document.body.appendChild(d);
  }
  function privacyUrl() {
    var a = document.querySelector('a[href$="privacy/"]');
    return a ? a.getAttribute('href') : '/catmin/privacy/';
  }
  if (window.catminNeedsConsent) showBanner();
  document.querySelectorAll('[data-consent-open]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
  });

  /* Store, rating and channel clicks */
  function where(el) {
    if (el.closest('.site-head')) return 'header';
    if (el.closest('.site-foot')) return 'footer';
    var s = el.closest('section[id], section');
    return (s && s.id) || (el.closest('.hero') ? 'hero' : (el.closest('.band') ? 'bottom_band' : 'page'));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href;
    var loc = where(a);
    if (/chromewebstore\.google\.com|microsoftedge\.microsoft\.com/.test(h)) {
      var store = /microsoftedge/.test(h) ? 'edge' : 'chrome';
      if (/\/reviews/.test(h)) g('event', 'rate_click', { store: store, link_location: loc });
      else g('event', 'store_click', { store: store, link_location: loc });
    } else if (/youtube\.com\/@catminapp/.test(h)) {
      g('event', 'youtube_channel_click', { link_location: loc });
    }
  }, true);

  /* Lazy YouTube player (privacy-enhanced) + video_play event */
  document.querySelectorAll('.yt[data-id]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.id + '?autoplay=1&rel=0';
      f.title = b.getAttribute('aria-label');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      b.replaceChildren(f);
      g('event', 'video_play', { video_id: b.dataset.id, video_title: b.getAttribute('aria-label') || '' });
    }, { once: true });
  });
})();
