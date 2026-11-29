/* Kaptai Eco Valley — site behaviour (no dependencies) */
(function () {
  'use strict';
  var CFG = window.KEV_CONFIG || {};
  var root = document.documentElement;
  var BASE = root.getAttribute('data-base') || '';
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bi(bn, en) { return '<span class="bn" lang="bn">' + esc(bn) + '</span><span class="en" lang="en">' + esc(en || bn) + '</span>'; }
  function ico(n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function lang() { return root.lang === 'en' ? 'en' : 'bn'; }
  var BNUM = '০১২৩৪৫৬৭৮৯';

  /* ---------- language ---------- */
  function setLang(l, save) {
    root.lang = l;
    if (save) { try { localStorage.setItem('kev-lang', l); } catch (e) {} }
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === l)); });
    refreshWa();
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-l'), true); }); });

  /* ---------- contact info from config ---------- */
  function hrefOrHide(sel, val, fn) {
    $$(sel).forEach(function (a) { if (val) { a.href = fn ? fn(val) : val; a.hidden = false; } else { a.hidden = true; } });
  }
  hrefOrHide('a[data-tel]', CFG.phone, function (v) { return 'tel:' + v; });
  hrefOrHide('a[data-mail]', CFG.email, function (v) { return 'mailto:' + v; });
  hrefOrHide('a[data-fb]', CFG.facebook);
  hrefOrHide('a[data-yt]', CFG.youtubeChannel);
  hrefOrHide('a[data-form]', CFG.bookingForm);
  hrefOrHide('a[data-map]', CFG.mapsUrl);
  $$('[data-phone]').forEach(function (e) { e.textContent = CFG.phoneDisplay || ''; });
  $$('[data-email]').forEach(function (e) { e.textContent = CFG.email || ''; });
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  function refreshWa() {
    $$('a[data-wa]').forEach(function (a) {
      var m = a.getAttribute('data-wa-' + lang()) || a.getAttribute('data-wa-bn') || '';
      a.href = 'https://wa.me/' + (CFG.whatsapp || '') + (m ? '?text=' + encodeURIComponent(m) : '');
    });
  }
  refreshWa();
  setLang(lang(), false);

  /* ---------- phone line open / closed badge (Asia/Dhaka) ---------- */
  function dhakaHour() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var h = 0, m = 0;
      parts.forEach(function (p) { if (p.type === 'hour') h = +p.value % 24; if (p.type === 'minute') m = +p.value; });
      return h + m / 60;
    } catch (e) { var d = new Date(); return ((d.getUTCHours() + 6) % 24) + d.getUTCMinutes() / 60; }
  }
  function updateStatus() {
    var H = CFG.hours || { open: 10, close: 22, openBn: 'সকাল ১০টা', openEn: '10 AM', closeBn: 'রাত ১০টা', closeEn: '10 PM' };
    var h = dhakaHour(), open = h >= H.open && h < H.close;
    $$('[data-status]').forEach(function (el) {
      el.classList.toggle('open', open);
      el.innerHTML = open
        ? bi('ফোন লাইন এখন খোলা — ' + H.closeBn + ' পর্যন্ত', 'Phone line open now — until ' + H.closeEn)
        : bi('ফোন লাইন এখন বন্ধ — ' + H.openBn + 'য় খুলবে। হোয়াটসঅ্যাপে মেসেজ রাখুন', 'Phone line closed — opens at ' + H.openEn + '. Leave a WhatsApp message');
    });
  }
  updateStatus(); setInterval(updateStatus, 60000);

  /* ---------- header drawer ---------- */
  var drawer = $('.drawer'), menuBtn = $('.menu-btn');
  function drawerSet(o) { if (!drawer) return; drawer.classList.toggle('open', o); document.body.style.overflow = o ? 'hidden' : ''; if (menuBtn) menuBtn.setAttribute('aria-expanded', String(o)); }
  if (menuBtn) menuBtn.addEventListener('click', function () { drawerSet(true); });
  if (drawer) { $$('.x, a', drawer).forEach(function (e) { e.addEventListener('click', function () { drawerSet(false); }); }); }

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (e) { io.observe(e); });
  } else { revealEls.forEach(function (e) { e.classList.add('in'); }); }

  /* ---------- filter chips ---------- */
  $$('[data-fgroup]').forEach(function (wrap) {
    var g = wrap.getAttribute('data-fgroup');
    var chips = $$('.chip', wrap);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        var f = c.getAttribute('data-f');
        $$('[data-fitem="' + g + '"]').forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-cat') === f); });
      });
    });
  });

  /* ---------- rails ---------- */
  $$('[data-rail]').forEach(function (w) {
    var rail = $('.rail', w), prev = $('[data-prev]', w), next = $('[data-next]', w);
    if (!rail) return;
    function upd() { if (prev) prev.disabled = rail.scrollLeft < 8; if (next) next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8; }
    function go(d) { rail.scrollBy({ left: d * Math.max(rail.clientWidth * .85, 260), behavior: reduceMotion ? 'auto' : 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    rail.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(1); } if (e.key === 'ArrowLeft') { go(-1); } });
  });

  /* ---------- YouTube helpers ---------- */
  function ytId(u) {
    if (!u) return ''; u = String(u).trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u;
    var m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  function thumb(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }
  function tTitle(o) { return o.title_bn || o.title_en ? '<span class="v-title">' + bi(o.title_bn || o.title_en, o.title_en || o.title_bn) + '</span>' : ''; }

  /* hero video */
  (function () {
    var id = ytId(CFG.heroVideo), media = $('.hero-media');
    var watch = $('[data-hero-watch]');
    if (!id) { if (watch) watch.hidden = true; return; }
    if (watch) { watch.hidden = false; watch.setAttribute('data-yt', id); }
    if (!media || reduceMotion) return;
    var f = document.createElement('iframe');
    f.className = 'hero-yt'; f.setAttribute('title', 'Kaptai Eco Valley video'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.setAttribute('allow', 'autoplay; encrypted-media'); f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + id + '&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=0';
    f.addEventListener('load', function () { setTimeout(function () { f.classList.add('on'); }, 1400); });
    media.appendChild(f);
  })();

  /* reels */
  (function () {
    var rail = $('#reels-rail'); if (!rail) return;
    var list = (CFG.reels || []).filter(function (r) { return ytId(r.url); });
    if (!list.length) {
      var h = ''; for (var k = 0; k < 4; k++) h += '<div class="soon reel-s">' + ico('play') + '<span>' + bi('রিল শীঘ্রই আসছে', 'Reels coming soon') + '</span></div>';
      rail.innerHTML = h; return;
    }
    rail.innerHTML = list.map(function (r) {
      var id = ytId(r.url);
      return '<div><button class="reel" data-lb-group="reels" data-yt="' + id + '" data-portrait="1" aria-label="Play reel"><img loading="lazy" decoding="async" alt="" src="' + thumb(id) + '"><span class="playbtn">' + ico('play') + '</span>' + tTitle(r) + '</button></div>';
    }).join('');
  })();

  /* videos */
  (function () {
    var grid = $('#video-grid'); if (!grid) return;
    var list = (CFG.videos || []).filter(function (r) { return ytId(r.url); });
    if (!list.length) {
      var h = ''; for (var k = 0; k < 3; k++) h += '<div class="soon">' + ico('play') + '<span>' + bi('ভিডিও শীঘ্রই আসছে', 'Videos coming soon') + '</span></div>';
      grid.innerHTML = h; return;
    }
    grid.innerHTML = list.map(function (r) {
      var id = ytId(r.url);
      return '<button class="vid" data-lb-group="videos" data-yt="' + id + '" aria-label="Play video"><img loading="lazy" decoding="async" alt="" src="' + thumb(id) + '"><span class="playbtn">' + ico('play') + '</span>' + tTitle(r) + '</button>';
    }).join('');
  })();

  /* team */
  (function () {
    var box = $('#team-grid'); if (!box) return;
    var list = CFG.team || [];
    if (!list.length) {
      var ph = ''; for (var k = 0; k < 4; k++) ph += '<div class="person ph-empty"><div class="pic">' + ico('user') + '</div><h3>' + bi('নাম', 'Name') + '</h3><p>' + bi('পদবি', 'Designation') + '</p></div>';
      box.innerHTML = ph; return;
    }
    box.innerHTML = list.map(function (p) {
      var pic = p.photo ? '<img loading="lazy" decoding="async" alt="' + esc(p.name_en || p.name_bn) + '" src="' + BASE + esc(p.photo) + '">' : ico('user');
      return '<div class="person"><div class="pic">' + pic + '</div><h3>' + bi(p.name_bn || p.name_en, p.name_en || p.name_bn) + '</h3><p>' + bi(p.role_bn || p.role_en, p.role_en || p.role_bn) + '</p></div>';
    }).join('');
  })();

  /* licenses & documents */
  (function () {
    var box = $('#docs-grid'); if (!box) return;
    var list = CFG.licenses || [];
    if (!list.length) {
      var ph = [['ট্রেড লাইসেন্স', 'Trade License'], ['অন্যান্য ডকুমেন্ট', 'Other document'], ['অন্যান্য ডকুমেন্ট', 'Other document']].map(function (t) {
        return '<div class="doc empty"><div class="thumb">' + ico('doc') + '</div><div class="tx"><h3>' + bi(t[0], t[1]) + '</h3><p>' + bi('শীঘ্রই আপলোড করা হবে', 'To be uploaded soon') + '</p></div></div>';
      }).join('');
      box.innerHTML = ph; return;
    }
    box.innerHTML = list.map(function (d) {
      var isPdf = /\.pdf($|\?)/i.test(d.file || '');
      var title = bi(d.title_bn || d.title_en, d.title_en || d.title_bn);
      var sub = (d.number ? '<p>' + esc(d.number) + '</p>' : '') + ((d.note_bn || d.note_en) ? '<p>' + bi(d.note_bn || d.note_en, d.note_en || d.note_bn) + '</p>' : '');
      var th = (!isPdf && d.file) ? '<img loading="lazy" decoding="async" alt="" src="' + BASE + esc(d.file) + '">' : ico('doc');
      var inner = '<div class="thumb">' + th + '</div><div class="tx"><h3>' + title + '</h3>' + sub + '</div>';
      if (!d.file) return '<div class="doc empty">' + inner + '</div>';
      if (isPdf) return '<a class="doc" href="' + BASE + esc(d.file) + '" target="_blank" rel="noopener">' + inner + '</a>';
      return '<button class="doc" data-lb-group="docs" data-src="' + BASE + esc(d.file) + '" data-cap-bn="' + esc(d.title_bn || d.title_en) + '" data-cap-en="' + esc(d.title_en || d.title_bn) + '">' + inner + '</button>';
    }).join('');
  })();

  /* ---------- FAQ ---------- */
  (function () {
    var list = $('#faq-list'); if (!list) return;
    var items = $$('.faq-item', list), q = $('#faq-q'), chips = $$('#faq-cats .chip'), empty = $('#faq-empty');
    var cat = 'all';
    function apply() {
      var s = (q.value || '').trim().toLowerCase(), shown = 0;
      items.forEach(function (it) {
        var ok = (cat === 'all' || it.getAttribute('data-cat') === cat) && (!s || it.textContent.toLowerCase().indexOf(s) > -1);
        it.hidden = !ok; if (ok) shown++;
      });
      empty.classList.toggle('show', shown === 0);
    }
    q.addEventListener('input', apply);
    chips.forEach(function (c) { c.addEventListener('click', function () { chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); }); cat = c.getAttribute('data-f'); apply(); }); });
    function fromHash() { var h = location.hash; if (h && h.indexOf('#faq-') === 0) { var t = document.getElementById(h.slice(1)); if (t && t.tagName === 'DETAILS') { t.open = true; } } }
    fromHash(); window.addEventListener('hashchange', fromHash);
  })();

  /* ---------- copy buttons ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.copy'); if (!b) return;
    var txt = b.getAttribute('data-copy'), old = b.innerHTML;
    function done() { b.innerHTML = ico('check') + bi('কপি হয়েছে', 'Copied'); setTimeout(function () { b.innerHTML = old; }, 1600); }
    function fallback() { var t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (er) {} document.body.removeChild(t); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done, fallback); } else { fallback(); }
  });

  /* ---------- lightbox ---------- */
  var lb, stage, content, cap, count, openA, zoomBtn, st = { items: [], i: 0, last: null };
  function buildLB() {
    if (lb) return;
    lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Viewer');
    lb.innerHTML = '<div class="lb-bar"><span class="lb-count"></span><span class="lb-cap"></span>' +
      '<button class="lb-btn lb-zoom" aria-label="Zoom">' + ico('zoom') + '</button>' +
      '<a class="lb-btn lb-open" target="_blank" rel="noopener" aria-label="Open original">' + ico('ext') + '</a>' +
      '<button class="lb-btn lb-close" aria-label="Close">' + ico('x') + '</button></div>' +
      '<div class="lb-stage"><button class="lb-nav lb-prev" aria-label="Previous">' + ico('chev-l') + '</button><div class="lb-content"></div><button class="lb-nav lb-next" aria-label="Next">' + ico('chev-r') + '</button></div>';
    document.body.appendChild(lb);
    stage = $('.lb-stage', lb); content = $('.lb-content', lb); cap = $('.lb-cap', lb); count = $('.lb-count', lb); openA = $('.lb-open', lb); zoomBtn = $('.lb-zoom', lb);
    $('.lb-close', lb).addEventListener('click', closeLB);
    $('.lb-prev', lb).addEventListener('click', function () { step(-1); });
    $('.lb-next', lb).addEventListener('click', function () { step(1); });
    zoomBtn.addEventListener('click', function () { toggleZoom(); });
    var x0 = null;
    stage.addEventListener('pointerdown', function (e) { if (!lb.classList.contains('zoom')) x0 = e.clientX; });
    stage.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1); });
    stage.addEventListener('click', function (e) { if (e.target === stage || e.target === content) { if (lb.classList.contains('zoom')) toggleZoom(); else closeLB(); } });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLB();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') {
        var f = $$('button,a[href]', lb).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return; var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }
  function toggleZoom(ev) {
    var img = $('img', content); if (!img) return;
    var on = !lb.classList.contains('zoom');
    var ry = .5, rx = .5;
    if (ev && ev.offsetX != null) { ry = ev.offsetY / img.clientHeight; rx = ev.offsetX / img.clientWidth; }
    lb.classList.toggle('zoom', on);
    if (on) { stage.scrollLeft = rx * img.clientWidth - stage.clientWidth / 2; stage.scrollTop = Math.max(0, ry * img.clientHeight - stage.clientHeight / 2); } else { stage.scrollTop = 0; stage.scrollLeft = 0; }
  }
  function show() {
    var n = st.items.length, it = st.items[st.i];
    lb.classList.remove('zoom'); content.innerHTML = '';
    if (it.yt) {
      var f = document.createElement('iframe');
      f.className = 'lb-frame' + (it.portrait ? ' portrait' : '');
      f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen'); f.setAttribute('allowfullscreen', ''); f.setAttribute('title', 'YouTube video');
      f.src = 'https://www.youtube-nocookie.com/embed/' + it.yt + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      content.appendChild(f); zoomBtn.hidden = true; openA.href = 'https://www.youtube.com/watch?v=' + it.yt;
    } else {
      var img = new Image(); img.alt = it.cap || ''; img.decoding = 'async'; img.src = it.src;
      img.addEventListener('click', function (e) { e.stopPropagation(); toggleZoom(e); });
      content.appendChild(img); zoomBtn.hidden = false; openA.href = it.full || it.src;
    }
    cap.textContent = it.cap || ''; count.textContent = n > 1 ? (st.i + 1) + ' / ' + n : '';
    $('.lb-prev', lb).hidden = $('.lb-next', lb).hidden = n < 2;
    // preload neighbours
    [st.i + 1, st.i - 1].forEach(function (j) { var o = st.items[(j + n) % n]; if (o && !o.yt) { var p = new Image(); p.src = o.src; } });
  }
  function step(d) { var n = st.items.length; st.i = (st.i + d + n) % n; show(); }
  function openLB(items, i) {
    buildLB(); st.items = items; st.i = i; st.last = document.activeElement;
    lb.classList.add('open'); document.body.style.overflow = 'hidden'; show(); $('.lb-close', lb).focus();
  }
  function closeLB() { if (!lb) return; lb.classList.remove('open', 'zoom'); content.innerHTML = ''; document.body.style.overflow = ''; if (st.last && st.last.focus) st.last.focus(); }
  function itemOf(el) {
    var yt = el.getAttribute('data-yt');
    var cap = el.getAttribute('data-cap-' + lang()) || el.getAttribute('data-cap-bn') || '';
    if (yt) return { yt: yt, portrait: el.getAttribute('data-portrait') === '1', cap: cap };
    return { src: el.getAttribute('data-src'), full: el.getAttribute('data-full') || el.getAttribute('data-src'), cap: cap };
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-lb-group],[data-hero-watch]'); if (!t) return;
    if (t.hasAttribute('data-hero-watch')) { var id = t.getAttribute('data-yt'); if (id) { e.preventDefault(); openLB([{ yt: id, cap: '' }], 0); } return; }
    e.preventDefault();
    var g = t.getAttribute('data-lb-group');
    var group = $$('[data-lb-group="' + g + '"]').filter(function (n) { return !n.closest('[hidden]'); });
    openLB(group.map(itemOf), Math.max(0, group.indexOf(t)));
  });
})();
