/* Catmin site: playful layer. Catmin-only hero demo (scenes), petting, 20-second eye break,
   a corner Catmin that lives on this site like the extension does, scroll reveals.
   Plain JS, no libraries. Respects prefers-reduced-motion and pauses when the tab is hidden. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = (document.querySelector('meta[name="catmin-base"]') || {}).content || '';
  var CAT = base + 'assets/cats/';
  function pose(p) { return CAT + p + '-sarman.svg'; }
  function g() { if (typeof window.gtag === 'function') window.gtag.apply(null, arguments); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  ['oturan', 'goz-kirpma', 'mirlayan', 'uyuyan', 'gerinen', 'top-vuran', 'dinleyen', 'yuruyen-1', 'yuruyen-2'].forEach(function (p) { var i = new Image(); i.src = pose(p); });

  function burst(host, x, y, chars, n) {
    if (reduce || !host) return;
    for (var i = 0; i < (n || 5); i++) {
      var s = document.createElement('span');
      s.className = 'float-heart';
      s.textContent = chars[i % chars.length];
      s.style.left = (x + (Math.random() * 60 - 30)) + 'px';
      s.style.top = (y + (Math.random() * 16 - 8)) + 'px';
      s.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
      s.style.animationDelay = (i * 70) + 'ms';
      host.appendChild(s);
      setTimeout(function (el) { el.remove(); }.bind(null, s), 1400 + i * 70);
    }
  }
  function petCount(add) {
    var n = (parseInt(store('catmin_pets') || '0', 10) || 0) + (add || 0);
    if (add) store('catmin_pets', String(n));
    document.querySelectorAll('.pet-count b').forEach(function (b) { b.textContent = n; });
    return n;
  }

  /* ---------- hero: Catmin shows what it does ---------- */
  var stage = document.querySelector('.stage');
  if (stage) {
    var catBtn = stage.querySelector('.hero-cat'), img = catBtn.querySelector('img');
    var bubble = stage.querySelector('.bubble'), bubbleText = bubble.querySelector('.bubble-text');
    var chips = stage.querySelector('.scenes');
    var eyeN = stage.querySelector('.fx-eye-n');
    var SCENES = {
      eye: { pose: 'gerinen', say: '👀 20 seconds: look far away with me!', dur: 4200 },
      shot: { pose: 'goz-kirpma', say: '📸 Screenshot saved. No new tab!', dur: 3600 },
      translate: { pose: 'oturan', say: '🌐 Translated right on the page.', dur: 3600 },
      zoom: { pose: 'oturan', say: '🔍 Tiny text? I make it big.', dur: 3800 },
      remind: { pose: 'dinleyen', say: '⏰ Your meeting starts in 5 minutes!', dur: 3800 },
      play: { pose: 'top-vuran', say: '🧶 Break time! Catch my yarn.', dur: 3600 },
      guard: { pose: 'uyuyan', say: '🔒 You’re away, I’m guarding your screen.', dur: 4000 }
    };
    var order = Object.keys(SCENES), cur = -1, autoT = 0, resumeT = 0, eyeT = 0, blinkT = 0, purrT = 0, auto = !reduce;
    petCount(0);

    function say(t) {
      bubble.classList.remove('pop'); void bubble.offsetWidth;
      bubbleText.textContent = t; bubble.classList.add('pop');
    }
    function hop() { catBtn.classList.remove('hop'); void catBtn.offsetWidth; catBtn.classList.add('hop'); }
    function play(i, byUser) {
      clearTimeout(autoT); clearInterval(eyeT);
      cur = (i + order.length) % order.length;
      var key = order[cur], sc = SCENES[key];
      stage.dataset.scene = ''; void stage.offsetWidth; stage.dataset.scene = key;
      stage.dataset.mood = 'sit';
      img.src = pose(sc.pose); hop(); say(sc.say);
      chips.style.setProperty('--dur', sc.dur + 'ms');
      chips.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.scene === key ? 'true' : 'false'); });
      if (key === 'eye') { var n = 20; eyeN.textContent = n; eyeT = setInterval(function () { if (n > 17) eyeN.textContent = --n; }, 1000); }
      if (byUser) g('event', 'hero_scene', { scene: key });
      if (auto) autoT = setTimeout(function () { play(cur + 1); }, sc.dur);
    }
    function pauseAuto() {
      auto = false; chips.classList.add('paused'); clearTimeout(autoT); clearTimeout(resumeT);
      if (!reduce) resumeT = setTimeout(function () { auto = true; chips.classList.remove('paused'); play(cur + 1); }, 9000);
    }
    chips.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { pauseAuto(); play(order.indexOf(b.dataset.scene), true); });
    });
    catBtn.addEventListener('click', function () {
      var r = stage.getBoundingClientRect(), c = catBtn.getBoundingClientRect();
      var n = petCount(1);
      clearTimeout(purrT);
      stage.dataset.mood = 'purr'; img.src = pose('mirlayan');
      say(n % 10 === 0 ? '💜 ' + n + ' pets! You’re my favourite human.' : '💜 Purrrr…');
      burst(stage, c.left - r.left + c.width / 2, c.top - r.top + 10, ['💜', '💗', '✨'], 5);
      pauseAuto();
      purrT = setTimeout(function () { stage.dataset.mood = 'sit'; img.src = pose(SCENES[order[cur]] ? SCENES[order[cur]].pose : 'oturan'); }, 1500);
      if (n === 1 || n % 5 === 0) g('event', 'pet_cat', { pets: n });
    });
    /* blink while sitting */
    (function blink() {
      blinkT = setTimeout(function () {
        if (stage.dataset.mood === 'sit' && /oturan/.test(img.src) && !document.hidden) {
          img.src = pose('goz-kirpma'); setTimeout(function () { if (/goz-kirpma/.test(img.src) && order[cur] !== 'shot') img.src = pose('oturan'); }, 170);
        }
        blink();
      }, 2400 + Math.random() * 2400);
    })();
    /* gentle 3D tilt */
    var win = stage.querySelector('.browser');
    if (!reduce && matchMedia('(hover:hover)').matches) {
      var raf = 0;
      stage.addEventListener('mousemove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          win.style.transform = 'perspective(1100px) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
        });
      });
      stage.addEventListener('mouseleave', function () { win.style.transform = ''; });
    }
    /* start: say hi, then run the scenes while the hero is on screen */
    say('👋 Hi, I’m Catmin, your web assistant!');
    var started = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var on = es[0].isIntersecting;
        if (on && !started) { started = true; if (auto) autoT = setTimeout(function () { play(0); }, 1800); else play(0); }
        else if (!on) { clearTimeout(autoT); }
        else if (on && auto && started) { autoT = setTimeout(function () { play(cur + 1); }, 1200); }
      }, { threshold: 0.3 }).observe(stage);
    } else play(0);
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(autoT); else if (auto && started) play(cur + 1); });
  }

  /* ---------- the cats (Catmin first) ---------- */
  document.querySelectorAll('.cat-cards button[data-coat]').forEach(function (b) {
    var im = b.querySelector('img'), c = b.dataset.coat;
    b.addEventListener('click', function () {
      im.src = CAT + 'mirlayan-' + c + '.svg'; b.classList.add('happy');
      burst(b, b.offsetWidth / 2, 20, ['💜', '💗'], 3);
      setTimeout(function () { im.src = CAT + 'oturan-' + c + '.svg'; b.classList.remove('happy'); }, 1300);
    });
  });

  /* ---------- 20-second eye break ---------- */
  var eb = document.querySelector('.eyebreak');
  if (eb) {
    var btn = eb.querySelector('.eb-start'), ring = eb.querySelector('.eb-ring circle.bar'), num = eb.querySelector('.eb-num'),
      msg = eb.querySelector('.eb-msg'), ebImg = eb.querySelector('.eb-cat'), timer = 0, left = 20, C = 2 * Math.PI * 52;
    ring.style.strokeDasharray = C; ring.style.strokeDashoffset = 0;
    function draw() { num.textContent = left; ring.style.strokeDashoffset = C * (1 - left / 20); }
    function stop(done) {
      clearInterval(timer); timer = 0; eb.classList.remove('running');
      btn.textContent = done ? 'Do it again' : 'Start a 20-second break';
      if (done) {
        ebImg.src = pose('mirlayan'); msg.textContent = 'Nice! 20 seconds done. Your eyes say thanks.';
        burst(eb, eb.offsetWidth / 2, 60, ['💜', '✨', '💗'], 7); g('event', 'eye_break_demo', { result: 'done' });
      } else { ebImg.src = pose('oturan'); msg.textContent = 'No worries, try it any time.'; left = 20; draw(); }
    }
    btn.addEventListener('click', function () {
      if (timer) return stop(false);
      left = 20; draw(); eb.classList.add('running'); ebImg.src = pose('gerinen');
      msg.textContent = 'Look at something about 20 feet (6 m) away…'; btn.textContent = 'Stop';
      g('event', 'eye_break_demo', { result: 'start' });
      timer = setInterval(function () {
        left--; draw();
        if (left === 12) msg.textContent = 'A window, a plant, the far wall. Blink a few times.';
        if (left === 5) msg.textContent = 'Almost there…';
        if (left <= 0) stop(true);
      }, 1000);
    });
  }

  /* ---------- corner Catmin: lives in the corner of this site, like the extension ---------- */
  if (sess('catmin_buddy_off') !== '1') {
    var bd = document.createElement('div');
    bd.className = 'buddy'; bd.hidden = true;
    bd.innerHTML = '<span class="b-cush" aria-hidden="true"></span><p class="b-say" role="status" aria-live="polite"></p>' +
      '<button class="b-cat" type="button" aria-label="Pet Catmin"><img src="' + pose('oturan') + '" width="116" height="116" alt=""></button>' +
      '<button class="b-x" type="button" aria-label="Hide Catmin">✕</button>';
    document.body.appendChild(bd);
    var bImg = bd.querySelector('.b-cat img'), bSay = bd.querySelector('.b-say'), sayT = 0, walkT = 0, home = false, shown = false, lastSaid = '';
    function bsay(t, ms) {
      if (!t || t === lastSaid) return; lastSaid = t;
      clearTimeout(sayT); bSay.textContent = t; bSay.classList.add('on');
      sayT = setTimeout(function () { bSay.classList.remove('on'); }, ms || 3800);
    }
    function arrive() {
      if (shown) return; shown = true; bd.hidden = false;
      if (reduce) { bd.classList.add('home'); home = true; bsay(pendingSay || 'Hi! I live in the corner here 😺'); return; }
      bd.classList.add('walking'); var f = 0;
      walkT = setInterval(function () { f = 1 - f; bImg.src = pose('yuruyen-' + (f + 1)); }, 190);
      bd.addEventListener('animationend', function done(e) {
        if (e.target !== bd) return; bd.removeEventListener('animationend', done);
        clearInterval(walkT); bd.classList.remove('walking'); bd.classList.add('home'); home = true;
        bImg.src = pose('oturan'); bsay(pendingSay || 'Hi! I live in the corner here 😺');
      });
    }
    var pendingSay = '';
    bd.querySelector('.b-cat').addEventListener('click', function () {
      if (!home) return;
      var n = petCount(1); bImg.src = pose('mirlayan'); lastSaid = '';
      bsay(n % 10 === 0 ? n + ' pets! 💜' : 'Purrrr… 💜', 1800);
      burst(bd, 58, 10, ['💜', '💗'], 3);
      setTimeout(function () { bImg.src = pose('oturan'); }, 1400);
      if (n === 1 || n % 5 === 0) g('event', 'pet_cat', { pets: n, where: 'corner' });
    });
    bd.querySelector('.b-x').addEventListener('click', function () { bd.hidden = true; sess('catmin_buddy_off', '1'); g('event', 'buddy_hide'); });
    /* blink at home */
    setInterval(function () { if (home && /oturan/.test(bImg.src) && !document.hidden) { bImg.src = pose('goz-kirpma'); setTimeout(function () { if (/goz-kirpma/.test(bImg.src)) bImg.src = pose('oturan'); }, 170); } }, 4200);
    /* arrive once the hero is out of view (or right away on pages without a hero) */
    var heroEl = document.querySelector('.hero');
    if (heroEl && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { if (!es[0].isIntersecting) arrive(); }, { threshold: 0.15 }).observe(heroEl);
    } else setTimeout(arrive, 2500);
    /* section-aware lines */
    var says = document.querySelectorAll('[data-say]');
    if (says.length && 'IntersectionObserver' in window) {
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var t = e.target.getAttribute('data-say');
          if (home) bsay(t); else pendingSay = t;
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      says.forEach(function (s) { sio.observe(s); });
    } else if (!heroEl) {
      pendingSay = 'Like this post? I can remind you to rest your eyes 😺';
    }
  }

  /* ---------- scroll reveals ---------- */
  var els = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el, i) { el.style.setProperty('--d', ((i % 4) * 80) + 'ms'); io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });
})();
