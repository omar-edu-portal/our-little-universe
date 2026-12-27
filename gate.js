/* =========================================================
   Our Little Universe — قفل السنة الجديدة
   الموقع مقفول لحد ١ يناير ٢٠٢٧ الساعة ١٢ بالليل بتوقيت القاهرة.
   وقتها بيفتح لوحده من غير ريفريش.
   ========================================================= */
(function () {
  'use strict';

  var OPEN_AT = new Date('2027-01-01T00:00:00+02:00').getTime();
  // بصمة المفتاح بس — المفتاح نفسه مش مكتوب في أي مكان في الموقع
  var KEY_HASH = '6ad13bad4c175a04a889c5e56090c3ffa1b90ebe933de7999ff682ac14467c24';

  var lock = document.getElementById('lock');
  var tpl = document.getElementById('appTpl');
  var booted = false;

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function setText(id, v) {
    var el = document.getElementById(id);
    if (el) el.textContent = v;
  }

  /* فتح الموقع: بنحط المحتوى في الصفحة وبعدها بنشغّل التطبيق */
  function unlock() {
    if (booted) return;
    booted = true;
    try {
      var node = tpl.content.cloneNode(true);
      document.body.insertBefore(node, lock);
      tpl.innerHTML = '';
    } catch (e) { /* لو حصلت مشكلة، الصفحة تفضل مقفولة */ }
    if (lock && lock.parentNode) lock.parentNode.removeChild(lock);
    document.body.classList.remove('is-locked');
    if (typeof window.__oluBoot === 'function') {
      try { window.__oluBoot(); } catch (e) { /* ignore */ }
    }
  }

  function hash(s) {
    if (!(window.crypto && window.crypto.subtle && window.TextEncoder)) return Promise.resolve('');
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (buf) {
      var out = '', bytes = new Uint8Array(buf);
      for (var i = 0; i < bytes.length; i++) out += ('0' + bytes[i].toString(16)).slice(-2);
      return out;
    });
  }

  function previewKey() {
    var m = /[?&]preview=([^&#]+)/.exec(window.location.search);
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return ''; }
  }

  function tick() {
    var left = OPEN_AT - Date.now();
    if (left <= 0) { unlock(); return; }
    var total = Math.floor(left / 1000);
    setText('lkDays', pad(Math.floor(total / 86400)));
    setText('lkHours', pad(Math.floor((total % 86400) / 3600)));
    setText('lkMins', pad(Math.floor((total % 3600) / 60)));
    setText('lkSecs', pad(total % 60));
    setTimeout(tick, 500);
  }

  /* نجوم خفيفة على شاشة القفل */
  function stars() {
    var cv = document.getElementById('lockStars');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, list = [];

    function resize() {
      w = cv.clientWidth || window.innerWidth;
      h = cv.clientHeight || window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      list = [];
      var n = Math.round((w * h) / 9000);
      for (var i = 0; i < n; i++) {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.25 + 0.3,
          p: Math.random() * Math.PI * 2,
          s: 0.5 + Math.random() * 1.5
        });
      }
    }

    resize();
    window.addEventListener('resize', resize);

    var frame = function (t) {
      if (booted) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#e2e8ff';
      for (var i = 0; i < list.length; i++) {
        var st = list[i];
        ctx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 900 * st.s + st.p));
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      window.requestAnimationFrame(frame);
    };
    window.requestAnimationFrame(frame);
  }

  function startLock() {
    document.body.classList.add('is-locked');
    if (lock) lock.hidden = false;
    stars();
    tick();
  }

  if (Date.now() >= OPEN_AT) { unlock(); return; }

  hash(previewKey()).then(function (h) {
    if (h && h === KEY_HASH) unlock();
    else startLock();
  });
})();
