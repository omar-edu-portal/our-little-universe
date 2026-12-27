/* =========================================================
   Our Little Universe — New Year 2027
   app.js  (vanilla, no dependencies)
   ---------------------------------------------------------
   1. الحالة (في الذاكرة بس — مفيش حفظ بين الزيارات)
   2. سماء النجوم
   3. العدّاد
   4. بداية الرحلة
   5. الهدايا
   6. اللعبة
   7. الظرف والرسالة
   8. المفاجأة
   9. الصوت
   ========================================================= */
window.__oluBoot = function () {
  'use strict';

  /* ---------- 0. أدوات صغيرة ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var TARGET = new Date('2027-01-01T00:00:00+02:00').getTime();
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isPhone = Math.min(window.innerWidth, window.innerHeight) < 700;

  /* ---------- 1. الحالة ---------- */
  var DEFAULT_STATE = {
    started: false,
    boxes: { star: false, story: false, promise: false },
    quiz: { answers: [], result: null, done: false },
    letter: { read: false, signed: false, name: 'سمسومتي' },
    music: false,
    sfx: true,
    finaleSeen: false
  };

  var state = freshState();

  /* كل زيارة بتبدأ من الأول:
     الصناديق مقفولة، اللعبة من أول سؤال، الظرف مقفول، والمفاجأة مقفولة.
     مفيش أي حاجة بتتحفظ في المتصفح، فالتقدّم بيعيش في الذاكرة للزيارة دي بس. */
  function freshState() {
    try { localStorage.removeItem('olu2027.v1'); } catch (e) { /* التخزين مش متاح */ }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function save() {
    /* مفيش حفظ بين الزيارات — بنسيب التقدّم في الذاكرة بس */
  }

  /* ---------- 2. سماء النجوم ---------- */
  (function starfield() {
    var cv = $('#stars');
    if (!cv) return;
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, stars = [], shoot = null, nextShoot = 3000;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function build() {
      var n = Math.max(70, Math.min(isPhone ? 120 : 210, Math.round((w * h) / 8200)));
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.25 + 0.35,
          a: Math.random() * 0.55 + 0.25,
          ph: Math.random() * Math.PI * 2,
          sp: 0.35 + Math.random() * 0.9,
          gold: Math.random() > 0.78,
          drift: 0.012 + Math.random() * 0.03
        });
      }
    }

    var t0 = performance.now();

    function frame(now) {
      var t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.62 + Math.sin(t * s.sp + s.ph) * 0.38;
        s.y -= s.drift;
        if (s.y < -2) { s.y = h + 2; s.x = Math.random() * w; }
        ctx.beginPath();
        ctx.fillStyle = s.gold
          ? 'rgba(231,201,139,' + (s.a * tw).toFixed(3) + ')'
          : 'rgba(226,235,255,' + (s.a * tw).toFixed(3) + ')';
        ctx.arc(s.x, s.y, s.r, 0, 6.2832);
        ctx.fill();
      }

      // شهب
      if (!shoot && now > nextShoot) {
        shoot = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.4, vx: 3.4 + Math.random() * 1.6, vy: 1.7 + Math.random() * 0.9, life: 1 };
      }
      if (shoot) {
        shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.life -= 0.012;
        var g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14);
        g.addColorStop(0, 'rgba(255,246,222,' + Math.max(0, shoot.life) + ')');
        g.addColorStop(1, 'rgba(255,246,222,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(shoot.x, shoot.y);
        ctx.lineTo(shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14);
        ctx.stroke();
        if (shoot.life <= 0 || shoot.x > w + 60 || shoot.y > h + 60) {
          shoot = null;
          nextShoot = now + 5200 + Math.random() * 6000;
        }
      }

      raf = requestAnimationFrame(frame);
    }

    var raf = 0;
    resize();
    window.addEventListener('resize', function () { isPhone = Math.min(window.innerWidth, window.innerHeight) < 700; resize(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) { t0 = performance.now() - 1000; raf = requestAnimationFrame(frame); }
    });
    if (!reduce) raf = requestAnimationFrame(frame);
    else { // رسمة ثابتة واحدة
      ctx.clearRect(0, 0, w, h);
      stars.forEach(function (s) {
        ctx.beginPath();
        ctx.fillStyle = s.gold ? 'rgba(231,201,139,' + s.a + ')' : 'rgba(226,235,255,' + s.a + ')';
        ctx.arc(s.x, s.y, s.r, 0, 6.2832);
        ctx.fill();
      });
    }
  })();

  /* ---------- 3. العدّاد ---------- */
  (function countdown() {
    var el = { d: $('#cdDays'), h: $('#cdHours'), m: $('#cdMins'), s: $('#cdSecs') };
    if (!el.d) return;
    var box = $('#countdown');
    var lede = $('.lede');

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function tick() {
      var diff = TARGET - Date.now();
      if (diff <= 0) {
        el.d.textContent = '00'; el.h.textContent = '00';
        el.m.textContent = '00'; el.s.textContent = '00';
        if (box && !box.dataset.done) {
          box.dataset.done = '1';
          if (lede) lede.textContent = 'السنة بدأت. وكل حاجة جوه مستنياكي.';
        }
        return;
      }
      var sec = Math.floor(diff / 1000);
      el.d.textContent = pad(Math.floor(sec / 86400));
      el.h.textContent = pad(Math.floor(sec % 86400 / 3600));
      el.m.textContent = pad(Math.floor(sec % 3600 / 60));
      el.s.textContent = pad(sec % 60);
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- 9. الصوت ---------- */
  // ربط بين زرار الموسيقى اللي فوق وزراير الأغاني: صوت واحد بس في نفس الوقت
  var pauseHeaderMusic = function () {};
  var stopSongButtons = function () {};

  var Audio2 = (function () {
    var ctxA = null;
    var song = null;
    var START_AT = 0;

    function ac() {
      if (!ctxA) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ctxA = new C();
      }
      if (ctxA.state === 'suspended') ctxA.resume();
      return ctxA;
    }

    function blip(freq, dur, type, gain) {
      if (!state.sfx) return;
      var a = ac(); if (!a) return;
      var o = a.createOscillator();
      var g = a.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.value = 0;
      o.connect(g); g.connect(a.destination);
      var t = a.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain || 0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.3));
      o.start(t); o.stop(t + (dur || 0.3) + 0.02);
    }

    return {
      chime: function () { blip(880, 0.5, 'sine', 0.045); setTimeout(function () { blip(1320, 0.6, 'sine', 0.03); }, 90); },
      sparkle: function () { blip(1568, 0.22, 'triangle', 0.03); setTimeout(function () { blip(2093, 0.25, 'triangle', 0.02); }, 70); },
      whoosh: function () { blip(220, 0.6, 'sine', 0.05); setTimeout(function () { blip(330, 0.5, 'sine', 0.035); }, 120); },
      pop: function () { blip(520, 0.14, 'square', 0.025); },
      get song() { return song; },
      initSong: function () {
        if (song) return song;
        song = new window.Audio('song.mp3');
        song.preload = 'auto';
        song.loop = false;
        song.addEventListener('timeupdate', function () {
          if (song.duration && song.currentTime > song.duration - 0.6) {
            try { song.currentTime = START_AT; } catch (e) {}
          }
        });
        song.addEventListener('ended', function () {
          try { song.currentTime = START_AT; song.play(); } catch (e) {}
        });
        return song;
      },
      playSong: function () {
        var s = this.initSong();
        try {
          if (!s.duration || s.currentTime < START_AT || s.currentTime > (s.duration || 999) - 2) s.currentTime = START_AT;
        } catch (e) {}
        var p = s.play();
        if (p && p.catch) p.catch(function () {});
        return s;
      },
      pauseSong: function () { if (song) song.pause(); }
    };
  })();

  var ICON_BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 4 1.6 5.6 1.6 5.6H4.4S6 13 6 9Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>';
  var ICON_BELL_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 9.3-5"/><path d="M18 9.5c0 3.6 1.4 5.1 1.4 5.1H9"/><path d="M10 19a2 2 0 0 0 4 0"/><path d="M3 3l18 18"/></svg>';

  /* ---------- زر الموسيقى + المؤثرات ---------- */
  (function audioUI() {
    var btn = $('#musicBtn'), label = $('#musicLabel'), sfxBtn = $('#sfxBtn'), sfxIco = $('#sfxIco');
    if (!btn) return;
    btn.title = 'إحساسي معاك — رامي صبري';

    function paintMusic() {
      btn.classList.toggle('is-on', state.music);
      btn.setAttribute('aria-pressed', state.music ? 'true' : 'false');
      label.textContent = state.music ? 'وقفي الأغنية' : 'شغّلي الأغنية';
    }

    function paintSfx() {
      sfxBtn.setAttribute('aria-pressed', state.sfx ? 'true' : 'false');
      sfxBtn.classList.toggle('is-on', state.sfx);
      sfxIco.innerHTML = state.sfx ? ICON_BELL : ICON_BELL_OFF;
    }

    btn.addEventListener('click', function () {
      if (state.music) {
        Audio2.pauseSong();
        state.music = false;
      } else {
        stopSongButtons();
        Audio2.playSong();
        state.music = true;
        Audio2.sparkle();
      }
      save(); paintMusic();
    });

    sfxBtn.addEventListener('click', function () {
      state.sfx = !state.sfx;
      save(); paintSfx();
      if (state.sfx) Audio2.pop();
    });

    // الموسيقى ما بتشتغلش لوحدها أبداً: لو كانت شغالة قبل كده، الزرار يبدأ من "شغّلي"
    if (state.music) { state.music = false; save(); }

    // زراير الأغاني بتقف لما الموسيقى اللي فوق تشتغل
    pauseHeaderMusic = function () {
      if (!state.music) return;
      Audio2.pauseSong();
      state.music = false;
      save();
      paintMusic();
    };

    paintMusic(); paintSfx();
  })();

  /* ---------- 10. الأغاني بزرار ---------- */
  (function songsUI() {
    var list = $('#songList');
    if (!list) return;
    var btns = $$('.song', list);
    var current = null;

    function bar(btn) { return $('.song__bar > i', btn); }

    function paint() {
      btns.forEach(function (b) {
        var on = !!current && current.btn === b;
        b.classList.toggle('is-playing', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var st = $('[data-state]', b);
        if (st) st.textContent = on ? 'وقفي' : 'شغّلي';
      });
    }

    function stop() {
      if (!current) return;
      var a = current.audio;
      try { a.pause(); } catch (e) {}
      var start = Number(current.btn.getAttribute('data-start')) || 0;
      try { a.currentTime = start; } catch (e) {}
      var f = bar(current.btn);
      if (f) f.style.width = '0%';
      current = null;
      paint();
    }
    stopSongButtons = stop;

    function seekAndPlay(a, sec) {
      var apply = function () {
        if (Math.abs(a.currentTime - sec) > 1.2) { try { a.currentTime = sec; } catch (e) {} }
      };
      // التشغيل في نفس اللمسة عشان المتصفح يسمح بالصوت
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
      if (a.readyState >= 1) apply();
      else a.addEventListener('loadedmetadata', apply, { once: true });
      // وبعض المتصفحات بتبدأ من أول الأغنية بعد ما تحمّل، فبنظبط الثانية تاني
      a.addEventListener('playing', function once() {
        a.removeEventListener('playing', once);
        apply();
      });
    }

    btns.forEach(function (btn) {
      var audio = null;

      btn.addEventListener('click', function () {
        if (current && current.btn === btn) { stop(); return; }
        stop();
        pauseHeaderMusic();

        var sec = Number(btn.getAttribute('data-start')) || 0;

        if (!audio) {
          audio = new window.Audio(btn.getAttribute('data-song'));
          audio.preload = 'none';
          audio.style.display = 'none';
          document.body.appendChild(audio);
          audio.addEventListener('timeupdate', function () {
            if (!current || current.audio !== audio) return;
            var f = bar(btn);
            if (f && audio.duration) f.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + '%';
          });
          audio.addEventListener('ended', function () {
            if (current && current.audio === audio) stop();
          });
          audio.addEventListener('error', function () {
            var st = $('[data-state]', btn);
            if (st) st.textContent = 'مش شغالة';
          });
        }

        current = { btn: btn, audio: audio };
        paint();
        seekAndPlay(audio, sec);
        Audio2.sparkle();
      });
    });

    paint();
  })();

  /* ---------- 4. بداية الرحلة ---------- */
  var journey = $('#journey');
  var opening = $('#opening');
  var startBtn = $('#startBtn');

  function firstIncomplete() {
    if (!(state.boxes.star && state.boxes.story && state.boxes.promise)) return '#gifts';
    if (!state.quiz.done) return '#quiz';
    if (!state.letter.read) return '#letter';
    return '#finalTeaser';
  }

  function enterJourney(animate) {
    journey.hidden = false;
    requestAnimationFrame(function () { journey.classList.add('is-live'); });
    state.started = true; save();
    refreshAll();
    startBtn.querySelector('span').textContent = 'كمّلي الرحلة';
    var hint0 = $('#resumeHint');
    if (hint0) hint0.hidden = true;
    if (animate) {
      var go = firstIncomplete();
      setTimeout(function () {
        var t = $(go);
        if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }, 380);
    }
  }

  startBtn.addEventListener('click', function () {
    Audio2.whoosh();
    enterJourney(true);
  });

  // ظهور تدريجي عند التحميل
  $$('.reveal').forEach(function (el) {
    var d = parseInt(el.getAttribute('data-delay') || '0', 10);
    setTimeout(function () { el.classList.add('is-in'); }, 220 + d * 260);
  });

  if (state.started) {
    var hint = $('#resumeHint');
    if (hint) {
      hint.hidden = false;
      var done = Object.keys(state.boxes).filter(function (k) { return state.boxes[k]; }).length;
      hint.textContent = done >= 3 && state.quiz.done && state.letter.read
        ? 'رجعتِ تاني؟ كل حاجة محفوظة، والمفاجأة مستنياكي.'
        : 'رجعتِ تاني؟ كل حاجة محفوظة زي ما سبتيها.';
    }
  }

  /* ---------- جزيئات ذهبية ---------- */
  function goldBurst(x, y, n) {
    if (reduce) return;
    var count = n || (isPhone ? 16 : 26);
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      var size = 3 + Math.random() * 5;
      p.style.cssText = 'position:fixed;z-index:95;pointer-events:none;border-radius:50%;left:' + x + 'px;top:' + y + 'px;width:' + size + 'px;height:' + size + 'px;background:' + (Math.random() > 0.35 ? 'radial-gradient(circle,#fff6da,#e7c98b)' : 'radial-gradient(circle,#e3edff,#8fb6ff)') + ';box-shadow:0 0 12px rgba(231,201,139,.85)';
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2;
      var dist = 40 + Math.random() * 130;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist - 40;
      var dur = 700 + Math.random() * 700;
      p.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.2)', opacity: 0 }
      ], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = (function (el) {
        return function () { el.remove(); };
      })(p);
    }
  }

  /* ---------- 5. الهدايا ---------- */
  var GIFTS = {
    star: {
      kicker: 'هدية ٠١',
      title: 'نجمة باسمك',
      html: function () {
        return '' +
          '<p>من أول يوم عرفتك فيه — ٨ نوفمبر — وأنا حاسس إن يومي بقى فيه نور زيادة.</p>' +
          '<p>مش عارف إيه الحاجة اللي خلتني أرجع أقرا رسايلك تاني، بس أنا عارف إن قلبي بقى بيستنى اسمك يظهر على الشاشة.</p>' +
          '<p>الصندوق ده فيه نجمة. مش نجمة في السما — نجمة إنتِ هتختاريها من غير ما تعرفي.</p>' +
          '<div class="star-stage"><div class="bigstar" id="bigStar">✦</div></div>' +
          '<div style="text-align:center"><button class="cta cta--sm" id="keepStar" type="button">خدي النجمة</button></div>' +
          '<p class="soft" id="starNote" hidden>النجمة بقت معاكي. وأنا هفضل أشاور عليها وأقول: دي حبيبتي.</p>';
      },
      after: function (panel) {
        var b = $('#keepStar', panel), note = $('#starNote', panel);
        b.addEventListener('click', function () {
          var r = b.getBoundingClientRect();
          goldBurst(r.left + r.width / 2, r.top, 34);
          Audio2.chime();
          b.remove();
          note.hidden = false;
          var star = $('#bigStar', panel);
          if (star) star.style.fontSize = '76px';
        });
      }
    },
    story: {
      kicker: 'هدية ٠٢',
      title: 'تلات تواريخ',
      html: function () {
        return '' +
          '<p>أنا مش بحب أقول «بقى بينا كتير»، لأن الحقيقة إن حكايتنا لسه صغيرة… بس صغيرة وحلوة أوي.</p>' +
          '<div class="dates" id="dates">' +
          '<div class="datecard"><b>٨ نوفمبر</b><span>أول يوم عرفتك فيه. اليوم اللي بدأ منه كل حاجة.</span></div>' +
          '<div class="datecard"><b>٩ ديسمبر</b><span>أول مرة قلتلك «بحبك». وكنت مرتبك أكتر من أي امتحان دخلته.</span></div>' +
          '<div class="datecard"><b>١٣ ديسمبر</b><span>أول مرة سمعت صوتك. وقعدت أقول لنفسي: إيه الجمال ده.</span></div>' +
          '</div>' +
          '<p class="soft">تلات تواريخ… ومش عايز غير إني أكمّل معاكي ونجمع غيرهم.</p>';
      },
      after: function (panel) {
        var cards = $$('.datecard', panel);
        cards.forEach(function (c, i) { setTimeout(function () { c.classList.add('is-in'); }, 260 + i * 320); });
      }
    },
    promise: {
      kicker: 'هدية ٠٣',
      title: 'وعد ٢٠٢٧',
      html: function () {
        return '' +
          '<p>مش هقدر أوعدك إن ٢٠٢٧ هتكون سنة من غير تعب — إنتِ عارفة إن الدنيا مش كده.</p>' +
          '<div class="ticket"><ol>' +
          '<li>إنك مش هتعدّي يوم وحش لوحدك. هرنّ، هسأل، وهفضل موجود.</li>' +
          '<li>إني أحاول أعوّض كل يوم وحش كان قبل ما أعرفك.</li>' +
          '<li>وهفضل أقولك «بحبك» لحد ما تقوليلي «خلاص عرفت»… وأنا مش هبطّل.</li>' +
          '</ol></div>' +
          '<div style="text-align:center"><button class="cta cta--sm" id="keepPromise" type="button">هحتفظ بالوعد</button></div>' +
          '<p class="soft" id="promiseNote" hidden>اتحفظ. وأنا هفضل ماسك في التلاتة.</p>';
      },
      after: function (panel) {
        var b = $('#keepPromise', panel), note = $('#promiseNote', panel);
        b.addEventListener('click', function () {
          var r = b.getBoundingClientRect();
          goldBurst(r.left + r.width / 2, r.top, 40);
          Audio2.chime();
          b.remove();
          note.hidden = false;
        });
      }
    }
  };

  var sheet = $('#sheet'), sheetBody = $('#sheetBody'), sheetScrim = $('#sheetScrim'), sheetClose = $('#sheetClose');

  function openSheet(id) {
    var g = GIFTS[id];
    if (!g) return;
    sheetBody.innerHTML = '<p class="k">' + g.kicker + '</p><h3>' + g.title + '</h3>' + g.html();
    sheet.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () { sheet.classList.add('is-open'); });
    if (g.after) g.after(sheetBody);
    sheetClose.focus({ preventScroll: true });
  }

  function closeSheet() {
    sheet.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(function () { sheet.hidden = true; sheetBody.innerHTML = ''; }, 420);
  }

  sheetClose.addEventListener('click', closeSheet);
  sheetScrim.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  });

  $$('.gift').forEach(function (card) {
    var id = card.getAttribute('data-gift');
    var btn = $('.gift__btn', card);
    if (state.boxes[id]) {
      card.classList.add('is-open');
      $('[data-state]', card).textContent = 'مفتوح';
    }
    btn.addEventListener('click', function () {
      var wasOpen = card.classList.contains('is-open');
      card.classList.add('is-open');
      $('[data-state]', card).textContent = 'مفتوح';
      var r = card.getBoundingClientRect();
      goldBurst(r.left + r.width / 2, r.top + r.height / 2, wasOpen ? 10 : 30);
      Audio2.chime();
      if (!state.boxes[id]) { state.boxes[id] = true; save(); }
      refreshAll();
      setTimeout(function () { openSheet(id); }, wasOpen ? 0 : 260);
    });
  });

  function giftsOpened() {
    return ['star', 'story', 'promise'].filter(function (k) { return state.boxes[k]; }).length;
  }

  /* ---------- 6. اللعبة ---------- */
  var QUIZ = [
    {
      q: 'إمتى حسّيتي إن فيه حاجة بينا؟',
      opts: [
        { t: 'من أول كلام', w: 'story' },
        { t: 'لما قلتلك إني بحبك', w: 'home' },
        { t: 'لما سمعت صوتي', w: 'star' },
        { t: 'لسه بحاول أفهم 😅', w: 'story' }
      ],
      note: 'أنا فاكر أول مرة كتبتلك فيها، وقعدت أستنى الرد وأنا ببص في الشاشة كل شوية.'
    },
    {
      q: 'لو سألتك تاني: بتحبي مين أكتر؟',
      opts: [
        { t: 'إنت 🥰', w: 'home', note: 'عرفت. مش هسأل تاني. (هسأل تاني.)' },
        { t: 'الأندومي 🍜', w: 'star', note: 'حاضر، هبقى أشتري الأندومي وأنا جايلك.' },
        { t: 'بسكوت هيرو 🍪', w: 'story', note: 'طيب أنا هجيب بسكوت هيرو وأقعد مكانه.' }
      ],
      note: 'أي إجابة بتاعتك بتبقى أحلى إجابة.'
    },
    {
      q: 'أكتر حاجة بتستنيها في يومك؟',
      opts: [
        { t: 'أول رسالة مني', w: 'home' },
        { t: 'وقت الكلام بالليل', w: 'story' },
        { t: 'كلمة «وحشتيني» من غير مناسبة', w: 'star' }
      ],
      note: 'أنا بقى بستنى إشعار إنك رديتي. وده بيفضل أحلى جزء في اليوم.'
    },
    {
      q: 'لو ٢٠٢٧ فيه زرار واحد بس، هتدوسي على إيه؟',
      opts: [
        { t: 'نتقابل', w: 'star' },
        { t: 'نفضل زي ما إحنا', w: 'home' },
        { t: 'نسافر أي حتة مع بعض', w: 'story' },
        { t: 'نتكلم كل يوم من غير ما نتعب', w: 'home' }
      ],
      note: 'أنا دوست في دماغي على التلاتة. مفيش زرار واحد.'
    },
    {
      q: 'حاجة نفسك أعملهالك السنة الجديدة؟',
      opts: [
        { t: 'أسمع صوتك كل يوم', w: 'star' },
        { t: 'وعد إنك تفضل جنبي', w: 'home' },
        { t: 'مفاجأة… متقوليش', w: 'story' }
      ],
      note: 'اتفقنا. وأنا هبدأ من بكرة.'
    }
  ];

  var RESULTS = {
    star: {
      title: 'إنتي النجمة',
      text: 'فيه حاجات فيكي بتنوّر من غير ما تحاولي: ضحكتك، وطريقتك لما تتحمسي، وإنك بتخلّي اليوم العادي يبان حلو. أنا مش عارف أوصف ده، بس عارف إن أول ما بشوف اسمك بيظهر، الدنيا بتبقى أحسن شوية.'
    },
    home: {
      title: 'إنتي البيت',
      text: 'فيه ناس بتحس معاهم إنك في مكانك، من غير مجهود ومن غير تمثيل. إنتِ من الناس دي. الكلام معاكي بيريّح، والسكوت معاكي كمان بيريّح. وأنا مش عايز حاجة أكبر من إنك تفضلي المكان اللي أرجعله.'
    },
    story: {
      title: 'إنتي الحكاية',
      text: 'فيه حكايات بتبدأ عادي خالص، وبعدين تفضل تكبر لوحدها. حكايتنا بدأت في ٨ نوفمبر، وأنا حاسس إنها لسه في أول صفحة. وكل اللي عايزه إني أكمّل أقراها معاكي، صفحة صفحة.'
    }
  };

  var qIdx = 0;
  var qCard = $('#quizCard');

  function paintQuizProgress() {
    var bar = $('#quizBar');
    var pct = state.quiz.done ? 100 : Math.round((qIdx / QUIZ.length) * 100);
    if (bar) bar.style.width = pct + '%';
  }

  function renderQuestion() {
    if (state.quiz.done) { renderResult(); return; }
    var item = QUIZ[qIdx];
    if (!item) { finishQuiz(); return; }
    $('#quizStep').textContent = 'سؤال ' + (qIdx + 1) + ' من ' + QUIZ.length;
    $('#quizQuestion').textContent = item.q;
    $('#quizNote').hidden = true;
    $('#quizResult').hidden = true;
    var wrap = $('#quizOptions');
    wrap.innerHTML = '';
    item.opts.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.textContent = o.t;
      b.addEventListener('click', function () { pick(o, b); });
      wrap.appendChild(b);
    });
    paintQuizProgress();
  }

  function pick(opt, btn) {
    $$('.opt', $('#quizOptions')).forEach(function (b) { b.disabled = true; b.classList.remove('is-picked'); });
    btn.classList.add('is-picked');
    Audio2.sparkle();

    var note = $('#quizNote');
    var line = opt.note || QUIZ[qIdx].note;
    note.textContent = line;
    note.hidden = false;
    note.style.animation = 'none';
    void note.offsetWidth;
    note.style.animation = '';

    state.quiz.answers.push({ q: qIdx, w: opt.w });
    save();

    setTimeout(function () {
      qIdx++;
      if (qIdx >= QUIZ.length) finishQuiz();
      else renderQuestion();
    }, 1500);
  }

  function finishQuiz() {
    var tally = { star: 0, home: 0, story: 0 };
    state.quiz.answers.forEach(function (a) { if (tally[a.w] !== undefined) tally[a.w]++; });
    var best = 'home', bestN = -1;
    ['star', 'home', 'story'].forEach(function (k) { if (tally[k] > bestN) { bestN = tally[k]; best = k; } });
    state.quiz.result = best;
    state.quiz.done = true;
    save();
    renderResult();
    refreshAll();
    Audio2.chime();
    var r = qCard.getBoundingClientRect();
    goldBurst(r.left + r.width / 2, r.top + 120, 26);
  }

  function renderResult() {
    var res = RESULTS[state.quiz.result] || RESULTS.home;
    $('#quizStep').textContent = 'النتيجة';
    $('#quizQuestion').textContent = '';
    $('#quizOptions').innerHTML = '';
    $('#quizNote').hidden = true;
    $('#quizResultTitle').textContent = res.title;
    $('#quizResultText').textContent = res.text;
    $('#quizResult').hidden = false;
    paintQuizProgress();
  }

  $('#quizToLetter').addEventListener('click', function () {
    var l = $('#letter');
    if (l) l.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- 7. الظرف والرسالة ---------- */
  var LETTER = [
    'سمسومتي،',
    '',
    'كل سنة وإنتِ معايا.',
    '',
    'عارف إننا لسه في أول الحكاية — بس أنا حاسس إن السنة اللي فاتت كلها كانت بتحضّرني للحظة اللي عرفتك فيها.',
    '',
    'إنتِ جيتي في وقت أنا مكنتش مستني فيه حاجة حلوة، وخدتي الدنيا كلها وغيّرتيها.',
    '',
    'بحب فيكي حاجات كتير: طريقتك في الكلام، ضحكتك اللي بتوصل قبلك، وإنك حتى لما بتزعقي بتبقى حلوة.',
    '',
    'وعارف إن حياتك فيها حاجات تعبانة مش مني. أنا مش جاي أحلّها كلها، بس جاي أقولك إني جنبك فيها، وإن ٢٠٢٧ مش هتكون زي اللي قبلها.',
    '',
    'وعدي ليكي: هفضل أختارك. كل يوم. حتى في الأيام اللي مش هكون فيها أحسن نسخة من نفسي.',
    '',
    'كل سنة وإنتِ معايا… وكل سنة وأنا بحبك أكتر.'
  ].join('\n');

  var env = $('#envelope');
  var letterPanel = $('#letterPanel');
  var letterBody = $('#letterBody');
  var letterTools = $('#letterTools');
  var signBox = $('#signBox');
  var letterMeta = $('#letterMeta');
  var letterSign = $('#letterSign');
  var typing = null;

  function typeLetter(done) {
    var i = 0;
    var full = LETTER;
    letterBody.textContent = '';
    letterBody.classList.add('is-typing');
    var step = reduce ? 6 : (isPhone ? 2 : 3);

    function run() {
      i += step;
      if (i >= full.length) {
        letterBody.textContent = full;
        letterBody.classList.remove('is-typing');
        typing = null;
        if (done) done();
        return;
      }
      letterBody.textContent = full.slice(0, i);
      typing = setTimeout(run, 16);
    }
    typing = setTimeout(run, 120);
  }

  function letterFinished() {
    letterTools.hidden = true;
    letterSign.hidden = false;
    signBox.hidden = false;
    state.letter.read = true;
    save();
    refreshAll();
  }

  function showLetter(fromState) {
    letterPanel.hidden = false;
    document.querySelector('.envelope-wrap').classList.add('is-done');
    if (fromState) {
      letterBody.textContent = LETTER;
      letterBody.classList.remove('is-typing');
      letterTools.hidden = true;
      letterSign.hidden = false;
      signBox.hidden = false;
    } else {
      typeLetter(letterFinished);
    }
  }

  env.addEventListener('click', function () {
    if (env.classList.contains('is-open')) {
      letterPanel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    env.classList.add('is-open');
    $('#envHint').textContent = 'بتتفتح…';
    Audio2.whoosh();
    var r = env.getBoundingClientRect();
    goldBurst(r.left + r.width / 2, r.top + 30, 22);
    setTimeout(function () {
      showLetter(false);
      letterPanel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      $('#envHint').textContent = 'الرسالة اتفتحت';
    }, 820);
  });

  $('#skipTyping').addEventListener('click', function () {
    if (typing) { clearTimeout(typing); typing = null; }
    letterBody.textContent = LETTER;
    letterBody.classList.remove('is-typing');
    letterFinished();
  });

  function paintName() {
    var n = state.letter.name || 'سمسومتي';
    letterMeta.textContent = 'إلى: ' + n;
  }

  $('#signBtn').addEventListener('click', function () {
    var v = ($('#nameInput').value || '').trim().slice(0, 24);
    if (!v) {
      $('#nameInput').focus();
      return;
    }
    state.letter.name = v;
    state.letter.signed = true;
    save();
    paintName();
    letterSign.hidden = false;
    var note = $('#signNote');
    note.hidden = false;
    note.textContent = 'الرسالة بقت باسمك يا ' + v + '، ومحفوظة هنا.';
    Audio2.chime();
    var r = $('#signBtn').getBoundingClientRect();
    goldBurst(r.left + r.width / 2, r.top, 28);
  });

  if (state.letter.read) {
    env.classList.add('is-open');
    $('#envHint').textContent = 'الرسالة اتفتحت قبل كده';
    showLetter(true);
    if (state.letter.signed) {
      $('#nameInput').value = state.letter.name;
      var note2 = $('#signNote');
      note2.hidden = false;
      note2.textContent = 'محفوظة باسم ' + state.letter.name + '.';
    }
  }
  paintName();

  /* ---------- 8. المفاجأة ---------- */
  var finale = $('#finale');
  var fwCanvas = $('#fw');
  var fwRaf = 0;
  var fwParts = [];

  function fwResize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    fwCanvas.width = Math.floor(window.innerWidth * dpr);
    fwCanvas.height = Math.floor(window.innerHeight * dpr);
    fwCanvas.style.width = window.innerWidth + 'px';
    fwCanvas.style.height = window.innerHeight + 'px';
    var ctx = fwCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function burst(x, y) {
    var colors = ['#fff6da', '#e7c98b', '#b98f3e', '#8fb6ff', '#f0a9b6', '#ffffff'];
    var n = isPhone ? 34 : 56;
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.2;
      var sp = 1.6 + Math.random() * 3.4;
      fwParts.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        color: colors[(Math.random() * colors.length) | 0],
        size: 1 + Math.random() * 2
      });
    }
  }

  function startFireworks() {
    var ctx = fwResize();
    var w = window.innerWidth, h = window.innerHeight;
    var next = 0;
    var t0 = performance.now();

    function loop(now) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(4,5,13,0.22)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      if (now > next) {
        burst(w * (0.18 + Math.random() * 0.64), h * (0.12 + Math.random() * 0.42));
        next = now + 620 + Math.random() * 700;
      }

      for (var i = fwParts.length - 1; i >= 0; i--) {
        var p = fwParts[i];
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.028;
        p.vx *= 0.992; p.vy *= 0.992;
        p.life -= p.decay;
        if (p.life <= 0) { fwParts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      fwRaf = requestAnimationFrame(loop);
    }
    cancelAnimationFrame(fwRaf);
    fwParts = [];
    fwRaf = requestAnimationFrame(loop);
  }

  function openFinale() {
    finale.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () { finale.classList.add('is-open'); });
    state.finaleSeen = true;
    save();
    if (!reduce) startFireworks();
    Audio2.chime();
    setTimeout(function () { goldBurst(window.innerWidth / 2, window.innerHeight * 0.32, 30); }, 900);
    setTimeout(function () { goldBurst(window.innerWidth * 0.3, window.innerHeight * 0.45, 24); }, 1500);
    setTimeout(function () { goldBurst(window.innerWidth * 0.7, window.innerHeight * 0.45, 24); }, 2100);
  }

  function closeFinale() {
    finale.classList.remove('is-open');
    cancelAnimationFrame(fwRaf);
    document.body.classList.remove('is-locked');
    setTimeout(function () { finale.hidden = true; }, 600);
  }

  $('#finaleBtn').addEventListener('click', openFinale);
  $('#finaleClose').addEventListener('click', closeFinale);

  /* ---------- تحديث الواجهة ---------- */
  function allDone() {
    return giftsOpened() === 3 && state.quiz.done && state.letter.read;
  }

  function refreshAll() {
    var n = giftsOpened();
    var gf = $('#giftsFoot');
    if (gf) {
      gf.innerHTML = n === 3
        ? 'فتحتي التلاتة. يا رب يعجبوكي 🤍'
        : 'فتحتي <b>' + n + '</b> من ٣';
    }

    $$('#teaserList li').forEach(function (li) {
      var need = li.getAttribute('data-need');
      var ok = need === 'gifts' ? n === 3 : need === 'quiz' ? state.quiz.done : state.letter.read;
      li.classList.toggle('is-done', ok);
      var tick = $('.tick', li);
      if (tick) tick.textContent = ok ? '✓' : '○';
    });

    var btn = $('#finaleBtn');
    var txt = $('#teaserText');
    var ready = allDone();
    btn.disabled = !ready;
    if (ready) {
      btn.textContent = 'المفاجأة';
      txt.textContent = 'كل حاجة جاهزة. دوسي على الزرار.';
    } else {
      btn.textContent = 'المفاجأة';
      txt.textContent = 'كمّلي التلاتة الأول: الهدايا، اللعبة، والرسالة.';
    }

    if (state.quiz.done) renderResult();
  }

  /* تشغيل أولي */
  renderQuestion();
  refreshAll();
  if (state.started) { /* المستخدم رجع: الرحلة تتفتح لما يدوس Start */ }

  /* كشف الأقسام مع السكرول */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) en.target.classList.add('is-seen');
      });
    }, { threshold: 0.14 });
    $$('.chapter, .teaser').forEach(function (s) { io.observe(s); });
  }

};
