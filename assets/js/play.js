/* Catmin site: playful layer — hero cat (pet, blink, nap), coat picker, 20-second eye break,
   walking cat, scroll reveals. Plain JS, no libraries. Respects prefers-reduced-motion. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = (document.querySelector('meta[name="catmin-base"]') || {}).content || '';
  var CAT = base + 'assets/cats/';
  var NAMES = { sarman: 'Catmin', tekir: 'Kiki', gri: 'Lulu', siyah: 'Jojo', beyaz: 'Lily', 'uc-renkli': 'Coco', smokin: 'Momo' };
  function g() { if (typeof window.gtag === 'function') window.gtag.apply(null, arguments); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function src(pose, coat) { return CAT + pose + '-' + coat + '.svg'; }
  function preload(coat) { ['goz-kirpma', 'mirlayan', 'uyuyan'].forEach(function (p) { var i = new Image(); i.src = src(p, coat); }); }

  /* floating hearts / sparkles */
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

  /* ---------- hero cat ---------- */
  var stage = document.querySelector('.stage');
  if (stage) {
    var catBtn = stage.querySelector('.hero-cat');
    var img = catBtn && catBtn.querySelector('img');
    var bubble = stage.querySelector('.bubble');
    var bubbleText = bubble && bubble.querySelector('.bubble-text');
    var countEl = stage.querySelector('.pet-count b');
    var coat = store('catmin_coat') || 'sarman';
    if (!NAMES[coat]) coat = 'sarman';
    var mood = 'sit', moodTimer = 0, idleTimer = 0, blinkTimer = 0;
    var pets = parseInt(store('catmin_pets') || '0', 10) || 0;
    if (countEl) countEl.textContent = pets;

    function show(pose) { if (img) img.src = src(pose, coat); }
    function setMood(m, ms) {
      clearTimeout(moodTimer);
      mood = m;
      stage.dataset.mood = m;
      show(m === 'purr' ? 'mirlayan' : m === 'nap' ? 'uyuyan' : 'oturan');
      if (ms) moodTimer = setTimeout(function () { setMood('sit'); }, ms);
    }
    function wake() {
      clearTimeout(idleTimer);
      if (mood === 'nap') { setMood('sit'); say(0); }
      idleTimer = setTimeout(function () { if (mood === 'sit') { setMood('nap'); say(-1); } }, 24000);
    }
    function blink() {
      clearTimeout(blinkTimer);
      blinkTimer = setTimeout(function () {
        if (mood === 'sit' && !document.hidden) { show('goz-kirpma'); setTimeout(function () { if (mood === 'sit') show('oturan'); }, 170); }
        blink();
      }, 2600 + Math.random() * 2600);
    }
    function setCoat(c, fromUser) {
      if (!NAMES[c]) return;
      coat = c;
      store('catmin_coat', c);
      preload(c);
      stage.querySelectorAll('.coat-pick button').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.coat === c ? 'true' : 'false'); });
      var nm = stage.querySelector('.cat-name');
      if (nm) nm.textContent = NAMES[c];
      if (catBtn) catBtn.setAttribute('aria-label', 'Pet ' + NAMES[c]);
      if (fromUser) { setMood('purr', 1400); say('Hi, I’m ' + NAMES[c] + '!'); g('event', 'coat_pick', { coat: c }); }
      else setMood(mood === 'nap' ? 'nap' : 'sit');
    }

    /* speech bubble: what the cat actually does in the extension */
    var lines = [
      ['👀', 'Time to rest your eyes: 20 seconds?'],
      ['📸', 'Screenshot saved. No new tab needed.'],
      ['⏰', 'Meeting in 5 minutes!'],
      ['🧍', 'Sit up straight, shoulders down.'],
      ['🌐', 'Translated this paragraph for you.'],
      ['🔍', 'Magnifier on: tiny text, big again.'],
      ['📝', 'Saved to your notes, with the page link.']
    ];
    var li = 0, sayTimer = 0;
    function say(i) {
      if (!bubble) return;
      clearTimeout(sayTimer);
      var t;
      if (i === -1) t = ['💤', 'Napping… move your mouse to wake me.'];
      else if (typeof i === 'string') t = ['💜', i];
      else { li = (li + 1) % lines.length; t = lines[li]; }
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubbleText.textContent = t[0] + ' ' + t[1];
      bubble.classList.add('pop');
      if (i !== -1) sayTimer = setTimeout(function () { if (mood !== 'nap') say(0); }, 3600);
    }

    if (catBtn) catBtn.addEventListener('click', function (e) {
      var r = stage.getBoundingClientRect(), c = catBtn.getBoundingClientRect();
      pets++;
      store('catmin_pets', String(pets));
      if (countEl) countEl.textContent = pets;
      setMood('purr', 1500);
      say(pets % 10 === 0 ? pets + ' pets! You’re my favourite human.' : 'Purrrr…');
      burst(stage, c.left - r.left + c.width / 2, c.top - r.top + 10, ['💜', '💗', '✨'], 5);
      wake();
      if (pets === 1 || pets % 5 === 0) g('event', 'pet_cat', { pets: pets, coat: coat });
    });
    stage.querySelectorAll('.coat-pick button').forEach(function (b) {
      b.addEventListener('click', function () { setCoat(b.dataset.coat, true); wake(); });
    });
    ['mousemove', 'keydown', 'touchstart', 'scroll'].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });

    /* gentle 3D tilt of the browser window toward the pointer */
    var win = stage.querySelector('.browser');
    if (win && !reduce && matchMedia('(hover:hover)').matches) {
      var raf = 0;
      stage.addEventListener('mousemove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = stage.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          win.style.transform = 'perspective(1100px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)';
        });
      });
      stage.addEventListener('mouseleave', function () { win.style.transform = ''; });
    }

    setCoat(coat, false);
    blink();
    wake();
    setTimeout(function () { say(0); }, reduce ? 0 : 900);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(sayTimer); clearTimeout(blinkTimer); } else { blink(); say(0); } });
  }

  /* ---------- cat cards (meet the 7 cats) ---------- */
  document.querySelectorAll('.cat-cards button[data-coat]').forEach(function (b) {
    var im = b.querySelector('img');
    b.addEventListener('click', function () {
      var c = b.dataset.coat;
      im.src = src('mirlayan', c);
      b.classList.add('happy');
      var r = b.getBoundingClientRect();
      burst(b, r.width / 2, 20, ['💜', '💗'], 3);
      setTimeout(function () { im.src = src('oturan', c); b.classList.remove('happy'); }, 1300);
      if (stage) { var p = stage.querySelector('.coat-pick button[data-coat="' + c + '"]'); if (p) p.click(); }
    });
  });

  /* ---------- 20-second eye break ---------- */
  var eb = document.querySelector('.eyebreak');
  if (eb) {
    var btn = eb.querySelector('.eb-start'), ring = eb.querySelector('.eb-ring circle.bar'), num = eb.querySelector('.eb-num'),
      msg = eb.querySelector('.eb-msg'), ebImg = eb.querySelector('.eb-cat'), timer = 0, left = 20;
    var C = 2 * Math.PI * 52;
    if (ring) { ring.style.strokeDasharray = C; ring.style.strokeDashoffset = 0; }
    function draw() { num.textContent = left; if (ring) ring.style.strokeDashoffset = C * (1 - left / 20); }
    function stop(done) {
      clearInterval(timer); timer = 0;
      eb.classList.remove('running');
      btn.textContent = done ? 'Do it again' : 'Start a 20-second break';
      if (done) {
        ebImg.src = CAT + 'mirlayan-sarman.svg';
        msg.textContent = 'Nice! 20 seconds done. Your eyes say thanks.';
        var r = eb.getBoundingClientRect();
        burst(eb, r.width / 2, 60, ['💜', '✨', '💗'], 7);
        g('event', 'eye_break_demo', { result: 'done' });
      } else { ebImg.src = CAT + 'oturan-sarman.svg'; msg.textContent = 'No worries, try it any time.'; left = 20; draw(); }
    }
    btn.addEventListener('click', function () {
      if (timer) return stop(false);
      left = 20; draw();
      eb.classList.add('running');
      ebImg.src = CAT + 'gerinen-sarman.svg';
      msg.textContent = 'Look at something about 20 feet (6 m) away…';
      btn.textContent = 'Stop';
      g('event', 'eye_break_demo', { result: 'start' });
      timer = setInterval(function () {
        left--; draw();
        if (left === 12) msg.textContent = 'A window, a plant, the far wall. Blink a few times.';
        if (left === 5) msg.textContent = 'Almost there…';
        if (left <= 0) stop(true);
      }, 1000);
    });
  }

  /* ---------- walking cat (fun mode, once per visit) ---------- */
  var walker = document.querySelector('.walker');
  var trigger = document.querySelector('[data-walk-trigger]');
  if (walker && trigger && !reduce && 'IntersectionObserver' in window) {
    var wImg = walker.querySelector('img'), f = 0, step = 0, walked = false;
    var io0 = new IntersectionObserver(function (es) {
      if (walked || !es[0].isIntersecting) return;
      walked = true; io0.disconnect();
      walker.hidden = false;
      walker.classList.add('go');
      step = setInterval(function () { f = 1 - f; wImg.src = CAT + 'yuruyen-' + (f + 1) + '-sarman.svg'; }, 190);
      walker.addEventListener('animationend', function () { clearInterval(step); walker.hidden = true; }, { once: true });
    }, { threshold: 0.4 });
    io0.observe(trigger);
    walker.addEventListener('click', function () {
      walker.classList.add('paused'); clearInterval(step);
      wImg.src = CAT + 'mirlayan-sarman.svg';
      burst(walker, 60, 0, ['💜', '💗'], 3);
      g('event', 'pet_walker');
      setTimeout(function () {
        walker.classList.remove('paused');
        step = setInterval(function () { f = 1 - f; wImg.src = CAT + 'yuruyen-' + (f + 1) + '-sarman.svg'; }, 190);
      }, 1200);
    });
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
