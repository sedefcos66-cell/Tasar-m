/* Defterim – günlük çalışma defteri
 * Veriler bu cihazda, tarayıcının localStorage alanında saklanır.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Sabitler
  // ---------------------------------------------------------------------------
  var STORAGE_KEY = 'calisma-defteri';
  var DATA_VERSION = 1;

  var ICONS = {
    english: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M9 10h6M9 14h4"/></svg>',
    work: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7.6" r=".9"/></svg>',
    jobs: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/></svg>',
    logo: '<svg viewBox="0 0 24 24"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M2 4.5h6a4 4 0 0 1 4 4V21a3 3 0 0 0-3-3H2Z"/><path d="M22 4.5h-6a4 4 0 0 0-4 4V21a3 3 0 0 1 3-3h7Z"/></svg>'
  };
  var CHECK_SVG = '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.5c0 5.4-7.5 10-7.5 10Z"/></svg>';
  var BOW_SVG = '<svg class="deco bow" viewBox="0 0 120 84" aria-hidden="true"><path class="r1" d="M60 36C42 8 6 6 10 32c3 20 34 16 50 8Z"/><path class="r1" d="M60 36C78 8 114 6 110 32c-3 20-34 16-50 8Z"/><path class="r2" d="M55 42 37 82l11-4 10-34Z"/><path class="r2" d="M65 42l18 40-11-4-10-34Z"/><ellipse class="r2" cx="60" cy="39" rx="9" ry="10"/><path class="hl" d="M57 34C44 17 22 14 20 27c11-7 25-1 37 7Z"/><path class="hl" d="M63 34c13-17 35-20 37-7-11-7-25-1-37 7Z"/></svg>';
  var CHERRY_SVG = '<svg class="deco cherry" viewBox="0 0 80 84" aria-hidden="true"><path d="M42 6C38 24 30 36 22 50M42 6c3 18 9 32 15 46" stroke="#B98A74" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M42 7c9-7 22-5 27 2-9 5-20 5-27-2Z" fill="#A8D5B8"/><circle cx="22" cy="62" r="16" fill="#F49AB3"/><circle cx="57" cy="64" r="16" fill="#EC86A3"/><circle cx="16" cy="56" r="4.5" fill="#fff" opacity=".5"/><circle cx="51" cy="58" r="4.5" fill="#fff" opacity=".5"/></svg>';
  var FACES = {
    hard: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13"/><circle cx="11.5" cy="13" r="1.4" class="f"/><circle cx="20.5" cy="13" r="1.4" class="f"/><path d="M10.5 22.5c3-3.2 8-3.2 11 0"/></svg>',
    normal: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13"/><circle cx="11.5" cy="13" r="1.4" class="f"/><circle cx="20.5" cy="13" r="1.4" class="f"/><path d="M11 20.5h10"/></svg>',
    good: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13"/><path d="M9.5 13.5c1-1.6 3-1.6 4 0M18.5 13.5c1-1.6 3-1.6 4 0"/><path d="M10 19c3 4.5 9 4.5 12 0"/></svg>'
  };
  var MOTTO = '<p class="motto">Sen yaparsın <span aria-hidden="true">♡</span></p>';
  var CAT = '<div class="cat-peek" aria-hidden="true"><svg class="cat" viewBox="0 0 200 104"><path class="cat-head" d="M18 104C16 70 22 44 34 14l30 30c22-8 50-8 72 0l30-30c12 30 18 56 16 90Z"/><path class="cat-ear" d="M38 30l18 18-14 4ZM162 30l-18 18 14 4Z"/><g class="cat-eyes"><g class="cat-eye"><circle cx="70" cy="78" r="17" class="ring"/><circle cx="70" cy="78" r="13" class="iris"/><g class="pupil"><circle cx="65" cy="73" r="4.2" class="hl"/><circle cx="74" cy="83" r="1.8" class="hl"/></g></g><g class="cat-eye"><circle cx="130" cy="78" r="17" class="ring"/><circle cx="130" cy="78" r="13" class="iris"/><g class="pupil"><circle cx="125" cy="73" r="4.2" class="hl"/><circle cx="134" cy="83" r="1.8" class="hl"/></g></g></g></svg></div>';

  var OLD_LOGO_DEFAULTS = ['Bir ders/video izledim', 'Bir logo denemesi yaptım', 'İlham için logo inceledim', 'Portfolyoma ekledim'];
  var META_DEFAULTS = ['Logo dersi/videosu izledim', 'Meta reklam dersi/videosu izledim', 'Reklam Yöneticisi\'nde pratik yaptım', 'Hedef kitle çalıştım', 'Reklam Kütüphanesi\'nde örnek inceledim', 'Reklam metni/görseli hazırladım'];
  // Sürüm 3 (Aralık 2026): iş hayatına göre yeni düzen. Listeler hafta içi / cumartesi / pazar ayrı.
  // İş başvurusu ve Meta reklamcılık bölümleri emekli: eski kayıtları silinmez, işaret olan günlerde görünür.
  var OLD_ENGLISH_DEFAULTS = ['Dinleme (video/podcast)', 'Shadowing', 'Kalıp defteri', 'Claude ile rol çalışması', 'Praktika', '1 dk ses kaydı'];
  var OLD_BOOK_DEFAULTS = ['Kitap okudum'];
  var SECTIONS = [
    { id: 'english', name: 'İngilizce', color: 'var(--c-english)',
      defaults: ['Praktika dersi', 'Yolda dinleme (podcast)', '1 dk ses kaydı', 'Kalıp defterine 1 cümle'],
      sat: ['Praktika dersi', 'Dinleme (video/podcast)', 'Shadowing', 'Kalıp defteri', '1 dk ses kaydı'],
      sun: ['Praktika dersi', 'İngilizce dizi/film (altyazılı)', 'Shadowing', 'Claude ile rol çalışması', 'Kalıp defterini tekrar', '1 dk ses kaydı'] },
    { id: 'work', name: 'Wilo Frekans', color: 'var(--c-work)',
      defaults: ['Günün reels\'i', 'Gönderi/hikâye paylaştım', 'Yorum ve mesajlara cevap', 'Web sitesi güncelleme', 'İçerik planı', 'İstatistiklere baktım'],
      sat: ['Günün reels\'i', 'Yorum ve mesajlara cevap', 'Haftalık içerik planı'],
      sun: [] },
    { id: 'book', name: 'Kitap okuma', color: 'var(--c-book)',
      defaults: ['10 sayfa okudum'], sat: ['Kitap okudum'], sun: ['Uzun bir okuma yaptım'] },
    { id: 'jobs', name: 'İş başvurusu', color: 'var(--c-jobs)', retired: true,
      defaults: ['İlanlara baktım', 'Başvuru yaptım', "CV'mi güncelledim", 'Ön yazı yazdım', 'Mülakat provası yaptım'], sat: [], sun: [] },
    { id: 'logo', name: 'Meta reklamcılık', color: 'var(--c-logo)', retired: true,
      defaults: META_DEFAULTS, sat: [], sun: [] }
  ];
  var KINDS = [['defaults', 'Hafta içi'], ['sat', 'Cumartesi'], ['sun', 'Pazar']];
  function kindOf(k) { var w = dow(k); return w === 6 ? 'sun' : w === 5 ? 'sat' : 'defaults'; }
  var SECTION_BY_ID = {};
  SECTIONS.forEach(function (s) { SECTION_BY_ID[s.id] = s; });

  var DAY_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  var MOODS = [
    { id: 'hard', label: 'Zor gün', emoji: '🌧️' },
    { id: 'normal', label: 'Normal', emoji: '⛅' },
    { id: 'good', label: 'İyi gün', emoji: '☀️' }
  ];

  var fmtLong = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  var fmtDayMonth = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });
  var fmtWeekday = new Intl.DateTimeFormat('tr-TR', { weekday: 'long' });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------------------------------------------------------------------------
  // Tarih yardımcıları (hepsi yerel saatle, YYYY-AA-GG anahtarlarıyla)
  // ---------------------------------------------------------------------------
  function pad(n) { return String(n).padStart(2, '0'); }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(k) { var p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(k, n) { var d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); }
  function todayKey() { return keyOf(new Date()); }
  function dow(k) { return (parseKey(k).getDay() + 6) % 7; } // 0 = Pazartesi
  function weekStart(k) { return addDays(k, -dow(k)); }
  function cap(s) { return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1); }
  function weekRangeLabel(mon) {
    var a = parseKey(mon), b = parseKey(addDays(mon, 6));
    if (a.getMonth() === b.getMonth()) return a.getDate() + '–' + fmtLong.format(b);
    if (a.getFullYear() === b.getFullYear()) return fmtDayMonth.format(a) + ' – ' + fmtLong.format(b);
    return fmtLong.format(a) + ' – ' + fmtLong.format(b);
  }

  // ---------------------------------------------------------------------------
  // Veri: yükleme, taşıma (migration), kaydetme
  // ---------------------------------------------------------------------------
  function uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }

  function freshState() {
    var sections = {};
    SECTIONS.forEach(function (s) { sections[s.id] = { hidden: !!s.retired, defaults: s.defaults.slice(), sat: s.sat.slice(), sun: s.sun.slice() }; });
    return {
      version: DATA_VERSION,
      settings: { theme: 'light', snow: true, metaAds: true, workLayout: true, lightLook: true, sections: sections, reminder: { enabled: false, inviteDismissed: false, morning: true, quote: true } },
      days: {}
    };
  }

  function emptyDay() {
    return { sections: {}, patterns: '', applications: '', bookTitle: '', bookPage: '', mood: '', note: '' };
  }

  // Eski ya da eksik kayıtları güncel yapıya getirir. Hiçbir veriyi silmez.
  // İleride veri yapısı değişirse buraya "if (data.version < 2) {...}" adımı eklenir.
  var migratedNow = false; // bu açılışta yeni düzene geçildiyse kaydedilir
  function migrate(data) {
    if (!data || typeof data !== 'object') return freshState();
    var base = freshState();
    var out = {
      version: DATA_VERSION,
      settings: Object.assign({}, base.settings, data.settings || {}),
      days: (data.days && typeof data.days === 'object') ? data.days : {}
    };
    var secs = Object.assign({}, (data.settings && data.settings.sections) || {});
    SECTIONS.forEach(function (s) {
      var cur = secs[s.id] || {};
      var strs = function (v, d) { return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : d.slice(); };
      secs[s.id] = {
        hidden: !!cur.hidden,
        defaults: strs(cur.defaults, s.defaults),
        sat: strs(cur.sat, s.sat),
        sun: strs(cur.sun, s.sun)
      };
    });
    // Sürüm 2: "Logo öğrenme" bölümü "Meta reklamcılık" oldu (kayıt anahtarı yine 'logo').
    // Eski varsayılan logo maddeleri yeni listeyle değişir; senin eklediğin maddeler korunur.
    if (!(data.settings && data.settings.metaAds)) {
      var custom = (secs.logo.defaults || []).filter(function (x) { return OLD_LOGO_DEFAULTS.indexOf(x) < 0; });
      secs.logo.defaults = META_DEFAULTS.slice().concat(custom.filter(function (x) { return META_DEFAULTS.indexOf(x) < 0; }));
      secs.logo.hidden = false;
      out.settings.metaAds = true;
    }
    // Sürüm 3: yeni çalışma düzeni. Eski varsayılanlar yenileriyle değişir, senin eklediğin maddeler korunur.
    var upgradeDays = false;
    if (!(data.settings && data.settings.workLayout)) {
      var keepCustom = function (list, olds, news) { return news.concat((list || []).filter(function (x) { return olds.indexOf(x) < 0 && news.indexOf(x) < 0; })); };
      secs.english.defaults = keepCustom(secs.english.defaults, OLD_ENGLISH_DEFAULTS, SECTION_BY_ID.english.defaults);
      secs.book.defaults = keepCustom(secs.book.defaults, OLD_BOOK_DEFAULTS, SECTION_BY_ID.book.defaults);
      ['english', 'work', 'book'].forEach(function (id) {
        secs[id].hidden = false;
        secs[id].sat = SECTION_BY_ID[id].sat.slice(); secs[id].sun = SECTION_BY_ID[id].sun.slice();
      });
      secs.jobs.hidden = true; secs.logo.hidden = true;
      out.settings.workLayout = true;
      upgradeDays = true; migratedNow = true;
    }
    out.settings.sections = secs;
    out.settings.reminder = Object.assign({}, base.settings.reminder, (data.settings && data.settings.reminder) || {});
    if (['auto', 'light', 'dark'].indexOf(out.settings.theme) < 0) out.settings.theme = 'auto';
    // Sürüm 4: açık pastel görünüm. Telefon koyu moddayken de defter açık açılsın (Ayarlar'dan yine koyu seçilebilir).
    if (!(data.settings && data.settings.lightLook)) {
      if (out.settings.theme === 'auto') out.settings.theme = 'light';
      out.settings.lightLook = true; migratedNow = true;
    }

    Object.keys(out.days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !out.days[k] || typeof out.days[k] !== 'object') { delete out.days[k]; return; }
      out.days[k] = normalizeDay(out.days[k]);
      // Bugün ve sonrası: hiç işaret konmamış sayfalar yeni listelerle açılır (not, ruh hali vb. kalır).
      if (upgradeDays && k >= todayKey() && !Object.keys(out.days[k].sections).some(function (sid) {
        return out.days[k].sections[sid].items.some(function (it) { return it.done; });
      })) {
        SECTIONS.forEach(function (s) {
          if (s.retired) { delete out.days[k].sections[s.id]; return; }
          out.days[k].sections[s.id] = { items: (secs[s.id][kindOf(k)] || []).map(function (t) { return { id: uid(), text: t, done: false }; }) };
        });
      }
    });
    return out;
  }

  function normalizeDay(d) {
    var day = Object.assign(emptyDay(), d);
    day.sections = Object.assign({}, d.sections || {});
    Object.keys(day.sections).forEach(function (sid) {
      var sec = day.sections[sid] || {};
      var items = Array.isArray(sec.items) ? sec.items : [];
      day.sections[sid] = {
        items: items.filter(function (it) { return it && typeof it.text === 'string'; }).map(function (it) {
          return { id: it.id || uid(), text: it.text, done: !!it.done };
        })
      };
    });
    // Hiç dokunulmamış eski logo listesi (hepsi boş ve aynı maddeler) yeni listeyle değişir.
    var lg = day.sections.logo;
    if (lg && lg.items.length && lg.items.every(function (it) { return !it.done && OLD_LOGO_DEFAULTS.indexOf(it.text) >= 0; }) &&
        lg.items.length === OLD_LOGO_DEFAULTS.length) {
      lg.items = META_DEFAULTS.map(function (t) { return { id: uid(), text: t, done: false }; });
    }
    ['patterns', 'applications', 'bookTitle', 'bookPage', 'mood', 'note'].forEach(function (f) {
      if (day[f] == null) day[f] = '';
      day[f] = String(day[f]);
    });
    return day;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshState();
      return migrate(JSON.parse(raw));
    } catch (e) {
      console.warn('Kayıt okunamadı, yedek alınıyor', e);
      try { localStorage.setItem(STORAGE_KEY + '-bozuk-' + Date.now(), localStorage.getItem(STORAGE_KEY)); } catch (e2) {}
      return freshState();
    }
  }

  var state = loadState();
  var saveTimer = null;
  var savedTimer = null;

  function writeNow() {
    clearTimeout(saveTimer); saveTimer = null;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      var el = document.getElementById('saved');
      el.classList.add('show');
      clearTimeout(savedTimer);
      savedTimer = setTimeout(function () { el.classList.remove('show'); }, 1200);
    } catch (e) {
      toast('Kaydedilemedi. Depolama dolu olabilir; yedeğini indirmeni öneririm.');
    }
  }
  function save() { clearTimeout(saveTimer); saveTimer = setTimeout(writeNow, 300); }
  window.addEventListener('pagehide', function () { if (saveTimer) writeNow(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && saveTimer) writeNow(); });
  if (migratedNow) { migratedNow = false; save(); }

  // Gün kayıtları: dokunulmamış günler kaydedilmez, varsayılan listelerle gösterilir.
  var virtualDays = {};
  function buildDayFromDefaults(k) {
    var day = emptyDay(), kind = kindOf(k);
    SECTIONS.forEach(function (s) {
      if (s.retired) return;
      day.sections[s.id] = { items: (state.settings.sections[s.id][kind] || []).map(function (t) { return { id: uid(), text: t, done: false }; }) };
    });
    return day;
  }
  function peekDay(k) {
    if (state.days[k]) return state.days[k];
    if (!virtualDays[k]) virtualDays[k] = buildDayFromDefaults(k);
    return virtualDays[k];
  }
  function touchDay(k) {
    if (!state.days[k]) { state.days[k] = peekDay(k); delete virtualDays[k]; }
    var d = state.days[k];
    SECTIONS.forEach(function (s) { if (!s.retired && !d.sections[s.id]) d.sections[s.id] = { items: [] }; });
    return d;
  }
  function sectionItems(day, sid) { return (day.sections[sid] && day.sections[sid].items) || []; }
  function visibleSections() { return SECTIONS.filter(function (s) { return !s.retired && !state.settings.sections[s.id].hidden; }); }
  // Emekli ya da gizli bir bölümde o gün işaret varsa, geçmiş kaybolmasın diye o bölüm de gösterilir.
  function hasDone(k, sid) { var d = state.days[k]; return !!(d && d.sections[sid] && d.sections[sid].items.some(function (it) { return it.done; })); }
  function sectionsForDay(k) { return SECTIONS.filter(function (s) { return visibleSections().indexOf(s) >= 0 || hasDone(k, s.id); }); }
  function sectionsForDays(keys) { return SECTIONS.filter(function (s) { return visibleSections().indexOf(s) >= 0 || keys.some(function (k) { return hasDone(k, s.id); }); }); }

  function doneCount(k, sid) {
    var d = state.days[k];
    if (!d) return 0;
    var secs = sid ? [sid] : sectionsForDay(k).map(function (s) { return s.id; });
    return secs.reduce(function (n, id) { return n + sectionItems(d, id).filter(function (i) { return i.done; }).length; }, 0);
  }

  function streak() {
    var k = todayKey();
    if (doneCount(k) === 0) k = addDays(k, -1); // bugün henüz bir şey yoksa seri bozulmuş sayılmaz
    var n = 0;
    while (doneCount(k) > 0 && n < 5000) { n++; k = addDays(k, -1); }
    return n;
  }

  // ---------------------------------------------------------------------------
  // Tema
  // ---------------------------------------------------------------------------
  function applyTheme() {
    var t = state.settings.theme;
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
    else delete document.documentElement.dataset.theme;
    var dark = t === 'dark' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.setAttribute('content', dark ? '#3A2D36' : '#FFF6F9');
      m.removeAttribute('media');
    });
  }

  // ---------------------------------------------------------------------------
  // Küçük yardımcılar
  // ---------------------------------------------------------------------------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function lines(s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }

  var toastTimer = null;
  function toast(msg, opts) {
    opts = opts || {};
    var el = document.getElementById('toast');
    el.className = 'toast' + (opts.sun ? ' sun' : '');
    el.innerHTML = '<span>' + esc(msg) + '</span>';
    if (opts.action) {
      var b = document.createElement('button');
      b.textContent = opts.action.label;
      b.addEventListener('click', function () { el.hidden = true; opts.action.run(); });
      el.appendChild(b);
    }
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, opts.ms || 3200);
  }

  function confirmBox(text, okLabel) {
    return new Promise(function (resolve) {
      var dlg = document.getElementById('confirm');
      document.getElementById('confirmText').textContent = text;
      document.getElementById('confirmOk').textContent = okLabel || 'Tamam';
      dlg.returnValue = '';
      dlg.addEventListener('close', function onClose() {
        dlg.removeEventListener('close', onClose);
        resolve(dlg.returnValue === 'ok');
      });
      dlg.showModal();
    });
  }

  function autoGrow(el) { el.style.height = 'auto'; el.style.height = (el.scrollHeight + 2) + 'px'; }

  // ---------------------------------------------------------------------------
  // Sayfa sırası: günler + her pazardan sonra haftalık özet
  // ---------------------------------------------------------------------------
  var current = { type: 'day', key: todayKey() };
  var editing = {}; // "gün:bölüm" -> true

  function nextPage(p) {
    if (p.type === 'day') return dow(p.key) === 6 ? { type: 'week', key: weekStart(p.key) } : { type: 'day', key: addDays(p.key, 1) };
    return { type: 'day', key: addDays(p.key, 7) };
  }
  function prevPage(p) {
    if (p.type === 'day') return dow(p.key) === 0 ? { type: 'week', key: addDays(p.key, -7) } : { type: 'day', key: addDays(p.key, -1) };
    return { type: 'day', key: addDays(p.key, 6) };
  }
  function isTodayPage(p) { return p.type === 'day' && p.key === todayKey(); }

  // ---------------------------------------------------------------------------
  // Günlük sayfa
  // ---------------------------------------------------------------------------
  // Her yeni gün için düşünürlerden bir söz (tarihe göre sırayla döner)
  var THINKERS = [
    ['Yaşamak için acele et ve her günü ayrı bir hayat say.', 'Seneca'],
    ['Zorluklar, insanın kim olduğunu gösterir.', 'Epiktetos'],
    ['Bin millik yolculuk tek bir adımla başlar.', 'Lao Tzu'],
    ['Ne kadar yavaş gittiğin önemli değil, yeter ki durma.', 'Konfüçyüs'],
    ['Biz neyi tekrar tekrar yapıyorsak oyuz. Mükemmellik bir eylem değil, alışkanlıktır.', 'Will Durant (Aristoteles\'ten)'],
    ['Hayatının mutluluğu, düşüncelerinin niteliğine bağlıdır.', 'Marcus Aurelius'],
    ['Dün akıllıydım, dünyayı değiştirmek istedim. Bugün bilgeyim, kendimi değiştiriyorum.', 'Mevlana'],
    ['Bilmek yetmez, uygulamak gerekir. İstemek yetmez, yapmak gerekir.', 'Goethe'],
    ['Şans, hazırlığın fırsatla buluştuğu yerdir.', 'Seneca'],
    ['Kendini bil.', 'Sokrates'],
    ['Sorgulanmamış bir hayat yaşanmaya değmez.', 'Sokrates'],
    ['Her şey değişir, hiçbir şey olduğu gibi kalmaz.', 'Herakleitos'],
    ['Aynı nehirde iki kez yıkanılmaz.', 'Herakleitos'],
    ['Eğitimin kökleri acı, meyveleri tatlıdır.', 'Aristoteles'],
    ['Başlamak, işin yarısıdır.', 'Aristoteles'],
    ['Engel olan şey, yolun kendisi olur.', 'Marcus Aurelius'],
    ['Sabah kalktığında, yaşamanın ne değerli bir ayrıcalık olduğunu düşün.', 'Marcus Aurelius'],
    ['İyi bir insanın nasıl olması gerektiğini tartışmayı bırak; öyle ol.', 'Marcus Aurelius'],
    ['Bize zor gelen şeyler, cesaret edemediğimiz için zordur.', 'Seneca'],
    ['Öğretirken öğreniriz.', 'Seneca'],
    ['Nereye gideceğini bilmeyene hiçbir rüzgâr yardım etmez.', 'Seneca'],
    ['Ne olursan ol, yine gel.', 'Mevlana'],
    ['Yaran, ışığın sana girdiği yerdir.', 'Mevlana'],
    ['Sabır acıdır, meyvesi tatlıdır.', 'Rousseau\'ya atfedilir'],
    ['Hayatta en hakiki mürşit ilimdir.', 'Mustafa Kemal Atatürk'],
    ['Bir dil, bir insan; iki dil, iki insan.', 'Türk atasözü'],
    ['Dilimin sınırları, dünyamın sınırlarıdır.', 'Ludwig Wittgenstein'],
    ['Okumak, zihin için ne ise egzersiz de beden için odur.', 'Joseph Addison'],
    ['İyi kitaplar okumak, geçmiş yüzyılların en iyi insanlarıyla sohbet etmek gibidir.', 'Descartes'],
    ['Düşünüyorum, öyleyse varım.', 'Descartes'],
    ['Bir şeyi yapmanın en iyi yolu, onu yapmaya başlamaktır.', 'Walt Disney'],
    ['Hayal gücü bilgiden daha önemlidir.', 'Albert Einstein'],
    ['Hayat bisiklete binmek gibidir; dengeni korumak için hareket etmen gerekir.', 'Albert Einstein'],
    ['Merakını hiç kaybetme.', 'Albert Einstein'],
    ['Basitlik, en üst düzey inceliktir.', 'Leonardo da Vinci'],
    ['Öğrenmek zihni asla yormaz.', 'Leonardo da Vinci'],
    ['Bir insanın yapabileceğine inanması, yapabilmesinin yarısıdır.', 'Theodore Roosevelt'],
    ['Elindekiyle, bulunduğun yerde, yapabileceğini yap.', 'Theodore Roosevelt'],
    ['Başarı, her gün tekrarlanan küçük çabaların toplamıdır.', 'Robert Collier'],
    ['Gelecek, bugün ne yaptığına bağlıdır.', 'Mahatma Gandhi'],
    ['Yarın ölecekmiş gibi yaşa, sonsuza dek yaşayacakmış gibi öğren.', 'Mahatma Gandhi'],
    ['Mutluluk; düşündüğün, söylediğin ve yaptığın şey uyum içinde olduğunda gelir.', 'Mahatma Gandhi'],
    ['Karanlığa küfredeceğine bir mum yak.', 'Konfüçyüs'],
    ['Sevdiğin işi seç, hayatında bir gün bile çalışmış olmazsın.', 'Konfüçyüs'],
    ['Öğrenip düşünmemek boşunadır; düşünüp öğrenmemek tehlikelidir.', 'Konfüçyüs'],
    ['Doğa acele etmez, yine de her şey zamanında olur.', 'Lao Tzu'],
    ['Başkalarını bilen bilgedir; kendini bilen aydınlanmıştır.', 'Lao Tzu'],
    ['Bugün yapabileceğini yarına bırakma.', 'Benjamin Franklin'],
    ['Bilgiye yapılan yatırım en iyi faizi getirir.', 'Benjamin Franklin'],
    ['Bana anlatırsan unuturum, öğretirsen hatırlarım, işin içine katarsan öğrenirim.', 'Benjamin Franklin\'e atfedilir'],
    ['Yapabileceğin her şeyi yaparsan, kendini şaşırtırsın.', 'Thomas Edison'],
    ['Başarısız olmadım; işe yaramayan on bin yol buldum.', 'Thomas Edison'],
    ['Kendine güven, ne yapacağını bileceksin.', 'Goethe'],
    ['Cesaretin içinde deha, güç ve büyü vardır.', 'Goethe'],
    ['Her gün en azından küçük bir şarkı dinlemeli, güzel bir şiir okumalı.', 'Goethe'],
    ['Seni öldürmeyen şey güçlendirir.', 'Friedrich Nietzsche'],
    ['Yaşamak için bir nedeni olan, her nasıla katlanabilir.', 'Friedrich Nietzsche'],
    ['İnsan, kendini yarattığı şeydir.', 'Jean-Paul Sartre'],
    ['Kışın ortasında, içimde yenilmez bir yaz olduğunu keşfettim.', 'Albert Camus'],
    ['Mutluluk, kendine yetenlerindir.', 'Aristoteles'],
    ['Cesaret, korkunun yokluğu değil; ona rağmen ilerlemektir.', 'Nelson Mandela'],
    ['Bir şey bitene kadar her zaman imkânsız görünür.', 'Nelson Mandela'],
    ['Eğitim, dünyayı değiştirmek için kullanabileceğin en güçlü silahtır.', 'Nelson Mandela'],
    ['Hayatta en önemli şey, ne olduğunu bilmektir.', 'Montaigne'],
    ['Ruhun en büyük erdemi, kendini tanımasıdır.', 'Montaigne'],
    ['Yavaş ilerleyen ama doğru yolda olan, acele edip sapandan daha önde gider.', 'Descartes'],
    ['Kalbin, aklın bilmediği nedenleri vardır.', 'Blaise Pascal'],
    ['Bilgi güçtür.', 'Francis Bacon'],
    ['Bazı kitaplar tadılmak, bazıları yutulmak, birkaçı da çiğnenip sindirilmek içindir.', 'Francis Bacon'],
    ['Okuma insanı dolgun, konuşma hazırcevap, yazma titiz yapar.', 'Francis Bacon'],
    ['Zamanın yok değil; önceliklerin var.', 'Seneca\'dan uyarlama'],
    ['Hayat kısa değil, biz onu kısaltıyoruz.', 'Seneca'],
    ['Bir şeyi bugün yapmak, yarın yapmaktan her zaman kolaydır.', 'Seneca\'dan uyarlama'],
    ['Özgürlük, kendi kendine hükmedebilmektir.', 'Epiktetos'],
    ['Önemli olan başına gelenler değil, onlara verdiğin tepkidir.', 'Epiktetos'],
    ['Bir şeyi iyi yapmak istiyorsan, önce kötü yapmaya razı ol.', 'Epiktetos\'tan uyarlama'],
    ['Ne olursa olsun, kendine söz verdiğin işi bırakma.', 'Epiktetos'],
    ['Her gün biraz, her gün yeniden.', 'Montaigne\'den uyarlama'],
    ['Güzel bir sabah, güzel bir günün yarısıdır.', 'Türk atasözü'],
    ['Damlaya damlaya göl olur.', 'Türk atasözü'],
    ['Sabreden derviş muradına ermiş.', 'Türk atasözü'],
    ['İlim ilim bilmektir, ilim kendin bilmektir.', 'Yunus Emre'],
    ['Gelin tanış olalım, işi kolay kılalım.', 'Yunus Emre'],
    ['Söz ola kese savaşı, söz ola kestire başı.', 'Yunus Emre'],
    ['Her gün bir yerden göçmek ne iyi; her gün bir yere konmak ne güzel.', 'Mevlana'],
    ['Dünle beraber gitti cancağızım, ne kadar söz varsa düne ait. Şimdi yeni şeyler söylemek lazım.', 'Mevlana'],
    ['Kendini sev; çünkü bu yolculukta en uzun yol arkadaşın sensin.', 'Oscar Wilde\'dan uyarlama'],
    ['Kendin ol; diğer herkes zaten alınmış.', 'Oscar Wilde'],
    ['Deneyim, hatalarımıza verdiğimiz addır.', 'Oscar Wilde'],
    ['Küçük işleri büyük bir sevgiyle yapabiliriz.', 'Rahibe Teresa'],
    ['Dünyada görmek istediğin değişimin kendisi ol.', 'Mahatma Gandhi\'ye atfedilir'],
    ['Bir kitap, cebinde taşıdığın bir bahçedir.', 'Çin atasözü'],
    ['Ağaç dikmek için en iyi zaman yirmi yıl önceydi; ikinci en iyi zaman şimdi.', 'Çin atasözü'],
    ['Öğrenmenin yaşı yoktur.', 'Seneca\'dan uyarlama'],
    ['Ne düşünürsen o olursun.', 'Buda'],
    ['Geçmişte yaşama, geleceği hayal etme; zihnini bu ana odakla.', 'Buda'],
    ['Disiplin, hedeflerle başarı arasındaki köprüdür.', 'Jim Rohn'],
    ['Motivasyon başlatır, alışkanlık devam ettirir.', 'Jim Ryun'],
    ['Kusursuzluk değil, ilerleme.', 'Anonim'],
    ['Yavaş da olsa ilerliyorsan, kazanıyorsun.', 'Anonim'],
    ['Düşen kalkar; asıl önemli olan yeniden denemektir.', 'Konfüçyüs\'ten uyarlama'],
    ['En büyük zafer hiç düşmemek değil, her düştüğünde kalkmaktır.', 'Konfüçyüs'],
    ['İnsanın kendini yenmesi, zaferlerin en büyüğüdür.', 'Platon'],
    ['Her şeyin başlangıcı, işin en önemli kısmıdır.', 'Platon'],
    ['Düşünmek, ruhun kendi kendisiyle konuşmasıdır.', 'Platon'],
    ['Her gün, hayatın en güzel günü olabilir.', 'Ralph Waldo Emerson'],
    ['Her yapıtın ilk hali, bir düşünceydi.', 'Ralph Waldo Emerson\'dan uyarlama'],
    ['Yapmaktan korktuğun şeyi yap.', 'Ralph Waldo Emerson'],
    ['Hayallerine doğru güvenle ilerle.', 'Henry David Thoreau'],
    ['Zenginlik, hayatı tam olarak yaşayabilmektir.', 'Henry David Thoreau'],
    ['Hayat cesur olanlara cömerttir.', 'Vergilius\'tan uyarlama'],
    ['Talih cesurlardan yanadır.', 'Vergilius'],
    ['Su damlası taşı gücüyle değil, sürekliliğiyle deler.', 'Ovidius'],
    ['Sabret ve dayan; bu acı bir gün sana yarar.', 'Ovidius'],
    ['Gülümse; o bir şeyin başlangıcıdır.', 'Anonim'],
    ['Bugün, dün hayal ettiğin yarındır.', 'Anonim'],
    ['Bir gün değil, birinci gün.', 'Anonim'],
    ['Merak, öğrenmenin fitilidir.', 'William Arthur Ward'],
    ['Kötümser her fırsatta bir zorluk, iyimser her zorlukta bir fırsat görür.', 'Winston Churchill'],
    ['Başarı son değildir, başarısızlık ölümcül değildir; önemli olan devam etme cesaretidir.', 'Winston Churchill\'e atfedilir']
  ];
  function dayNumber(k) { var d = parseKey(k); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function quoteFor(k) { var n = dayNumber(k); return THINKERS[((n * 37) % THINKERS.length + THINKERS.length) % THINKERS.length]; }
  function quoteHtml(k) {
    var q = quoteFor(k);
    return '<figure class="quote"><span class="quote-mark" aria-hidden="true">“</span><blockquote>' + esc(q[0]) + '</blockquote>' +
      '<figcaption>— ' + esc(q[1]) + '</figcaption></figure>';
  }

  function renderItem(k, sid, it, isEditing) {
    if (isEditing) {
      return '<li class="item" data-id="' + it.id + '">' +
        '<input class="item-edit" value="' + esc(it.text) + '" aria-label="Madde adı" data-act="rename" maxlength="120">' +
        '<button class="icon-btn del-btn" data-act="delete" aria-label="' + esc(it.text) + ' maddesini sil">' +
        '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button>' +
        '</li>';
    }
    return '<li class="item' + (it.done ? ' done' : '') + '" data-id="' + it.id + '">' +
      '<button class="item-btn" role="checkbox" aria-checked="' + it.done + '" data-act="toggle">' +
      '<span class="box">' + CHECK_SVG + '</span><span class="item-text">' + esc(it.text) + '</span></button></li>';
  }

  function renderSection(k, day, s) {
    var items = sectionItems(day, s.id);
    var isEditing = !!editing[k + ':' + s.id];
    var done = items.filter(function (i) { return i.done; }).length;
    var html = '<section class="card sec" data-sec="' + s.id + '" style="--sec:' + s.color + '">' +
      '<header class="sec-head"><span class="tab"><span class="sec-icon">' + ICONS[s.id] + '</span><h2>' + s.name + '</h2><span class="heart" aria-hidden="true">♡</span></span>' +
      '<span class="sec-count" aria-label="' + done + ' madde işaretli">' + (done ? done + ' ♥' : '') + '</span>' +
      '<button class="edit-toggle" data-act="edit" aria-pressed="' + isEditing + '">' + (isEditing ? 'Bitti' : 'Düzenle') + '</button></header>' +
      '<ul class="items">' + items.map(function (it) { return renderItem(k, s.id, it, isEditing); }).join('') + '</ul>';
    if (!items.length && !isEditing) html += s.id === 'work' && dow(k) === 6
      ? '<p class="empty-note rest">Bugün izin günü 🌿 Dinlen, keyif yap.</p>'
      : '<p class="empty-note">Liste boş. “Düzenle” ile madde ekleyebilirsin.</p>';
    if (isEditing) {
      html += '<form class="add-item" data-act="add"><input name="t" placeholder="Yeni madde ekle…" aria-label="Yeni madde" maxlength="120" enterkeyhint="done">' +
        '<button aria-label="Maddeyi ekle">+</button></form>';
    }
    if (s.id === 'english') {
      html += '<label class="field"><span>Öğrendiğim kalıplar</span>' +
        '<textarea data-field="patterns" rows="2" placeholder="Her satıra bir cümle… (örn. I\'m looking forward to it.)" lang="en">' + esc(day.patterns) + '</textarea></label>';
    }
    if (s.id === 'jobs') {
      html += '<label class="field"><span>Başvurduğum yerler</span>' +
        '<textarea data-field="applications" rows="2" placeholder="Her satıra bir şirket veya pozisyon…">' + esc(day.applications) + '</textarea></label>';
    }
    if (s.id === 'book') {
      var last = lastBook(k);
      html += '<div class="field-row">' +
        '<label class="field"><span>Kitabın adı</span><input data-field="bookTitle" value="' + esc(day.bookTitle) + '" placeholder="' + esc(last.title || 'İsteğe bağlı') + '"></label>' +
        '<label class="field"><span>Kaçıncı sayfadayım</span><input data-field="bookPage" value="' + esc(day.bookPage) + '" inputmode="numeric" placeholder="' + esc(last.page || '–') + '"></label>' +
        '</div>';
    }
    return html + '</section>';
  }

  // Bu günden önce en son girilen kitap bilgisi (ipucu olarak gösterilir)
  function lastBook(k) {
    var keys = Object.keys(state.days).filter(function (x) { return x < k; }).sort().reverse();
    var out = { title: '', page: '' };
    for (var i = 0; i < keys.length && (!out.title || !out.page); i++) {
      var d = state.days[keys[i]];
      if (!out.title && d.bookTitle) out.title = d.bookTitle;
      if (!out.page && d.bookPage) out.page = d.bookPage;
    }
    return out;
  }

  // Bildirim daveti artık ana ekranda (günün düşünürü); eski defter sayfasında gösterilmez.
  function inviteHtml() { return ''; }


  function renderDay(k) {
    var day = peekDay(k);
    var d = parseKey(k);
    var isToday = k === todayKey();
    var html = '<article class="page day-page" data-type="day" data-key="' + k + '">' +
      BOW_SVG + '<header class="page-head"><h1 class="page-title">' + cap(fmtWeekday.format(d)) + '</h1>' +
      '<span class="page-sub">' + fmtLong.format(d) + '</span>' + (isToday ? '<span class="badge">Bugün</span>' : '') + '</header>' + quoteHtml(k);
    if (isToday) html += inviteHtml();
    var vis = sectionsForDay(k);
    html += '<div class="sections">' + vis.map(function (s) { return renderSection(k, day, s); }).join('') + '</div>';
    if (!vis.length) html += '<p class="empty-note">Tüm bölümler gizli. Ayarlar\'dan açabilirsin.</p>';
    html += '<section class="day-footer">' +
      '<div class="card" style="--sec: var(--accent)"><h2 class="footer-title"><span class="tab">Bugün nasıldı? <span class="heart" aria-hidden="true">♡</span></span></h2>' +
      '<div class="moods" role="radiogroup" aria-label="Bugün nasıldı?">' +
      MOODS.map(function (m) {
        return '<button class="mood" role="radio" data-act="mood" data-mood="' + m.id + '" aria-checked="' + (day.mood === m.id) + '">' +
          '<span class="face" aria-hidden="true">' + FACES[m.id] + '</span>' + m.label + '</button>';
      }).join('') + '</div>' +
      (day.mood === 'hard' ? gentleNote(k) : '') + '</div>' +
      '<label class="card note" style="--sec: var(--accent)"><h2 class="footer-title"><span class="tab">Not <span class="heart" aria-hidden="true">♡</span></span></h2>' +
      '<textarea data-field="note" rows="3" placeholder="Aklından geçenler, küçük bir sevinç, yarına not…">' + esc(day.note) + '</textarea></label>' +
      '</section>' + CHERRY_SVG + MOTTO + '' + CAT + '<span class="dogear" aria-hidden="true"></span></article>';
    return html;
  }

  var GENTLE = [
    'Bugün tek bir madde bile yeter. Kendine nazik ol. 🌱',
    'Zor günler de defterin bir parçası. Biraz dinlenmek de ilerlemektir. 💛',
    'Bugün hiçbir şey yapmasan da olur; yarın yeni bir sayfa seni bekliyor. 🌤️'
  ];
  function gentleNote(k) { return '<p class="gentle">' + GENTLE[parseKey(k).getDate() % GENTLE.length] + '</p>'; }

  // ---------------------------------------------------------------------------
  // Haftalık özet
  // ---------------------------------------------------------------------------
  function weekStats(mon) {
    var days = [];
    for (var i = 0; i < 7; i++) days.push(addDays(mon, i));
    var vis = sectionsForDays(days);
    var perSec = {};
    vis.forEach(function (s) { perSec[s.id] = { count: 0, days: days.map(function () { return 0; }) }; });
    var perDay = days.map(function (k, i) {
      var row = { key: k, total: 0, bySec: {} };
      vis.forEach(function (s) {
        var c = doneCount(k, s.id);
        row.bySec[s.id] = c; row.total += c;
        perSec[s.id].count += c; perSec[s.id].days[i] = c;
      });
      return row;
    });
    var total = perDay.reduce(function (n, r) { return n + r.total; }, 0);
    var active = perDay.filter(function (r) { return r.total > 0; }).length;

    var patterns = [], apps = [], moods = { hard: 0, normal: 0, good: 0 }, notes = [];
    var bookTitle = '', firstPage = null, lastPage = null;
    days.forEach(function (k) {
      var d = state.days[k]; if (!d) return;
      lines(d.patterns).forEach(function (p) { patterns.push(p); });
      lines(d.applications).forEach(function (p) { apps.push(p); });
      if (moods[d.mood] != null) moods[d.mood]++;
      if (d.note && d.note.trim()) notes.push({ key: k, text: d.note.trim() });
      if (d.bookTitle && d.bookTitle.trim()) bookTitle = d.bookTitle.trim();
      var pg = parseInt(d.bookPage, 10);
      if (!isNaN(pg)) { if (firstPage == null) firstPage = pg; lastPage = pg; }
    });
    // Hafta başındaki sayfa: haftadan önce girilen son sayfa (yoksa haftanın ilk girdisi)
    var before = Object.keys(state.days).filter(function (x) { return x < mon; }).sort().reverse();
    var startPage = firstPage;
    for (var j = 0; j < before.length; j++) {
      var bp = parseInt(state.days[before[j]].bookPage, 10);
      if (!isNaN(bp)) { if (lastPage != null) startPage = bp; break; }
    }
    var prevTotal = 0;
    for (var p = 0; p < 7; p++) prevTotal += doneCount(addDays(mon, p - 7));
    var hasPrev = Object.keys(state.days).some(function (x) { return x < mon; });

    return {
      mon: mon, days: days, perDay: perDay, perSec: perSec, total: total, active: active,
      patterns: patterns, apps: apps, moods: moods, notes: notes,
      book: { title: bookTitle, start: startPage, end: lastPage, diff: (startPage != null && lastPage != null) ? lastPage - startPage : null },
      prevTotal: prevTotal, hasPrev: hasPrev
    };
  }

  function motivation(st) {
    var a = st.active, mostlyHard = st.moods.hard >= 3;
    if (st.mon > todayKey()) return 'Bu hafta henüz başlamadı. Yeni sayfalar seni bekliyor. ✨';
    if (a === 0) return 'Bu hafta sessiz geçti, olur böyle. Defterin hep burada; tek bir madde bile güzel bir başlangıç. 🌱';
    if (mostlyHard) return 'Zorlu bir haftaydı ama yine de ' + a + ' gün kendine zaman ayırdın. Bu gerçekten değerli. 💛';
    if (a <= 2) return a + ' gün defterine uğradın. Küçük adımlar da yol alır; devam etmek için mükemmel olmak gerekmiyor. 🌤️';
    if (a <= 4) return 'Güzel bir ritim yakalıyorsun: ' + a + ' gün çalıştın. Emeklerin birikiyor. 🌿';
    if (a <= 6) return 'Harika bir hafta! ' + a + ' gün çalıştın, istikrarın göz dolduruyor. 🌟';
    return '7/7! Her gün kendin için bir şey yaptın. Kendinle gurur duyabilirsin. ☀️';
  }

  function compareText(st) {
    if (!st.hasPrev) return 'Geçen haftaya ait kayıt yok, bu senin ilk özetin. 🎉';
    var d = st.total - st.prevTotal;
    if (d > 0) return 'Geçen haftadan ' + d + ' madde fazla.';
    if (d < 0) return 'Geçen haftadan ' + (-d) + ' madde az. Her hafta aynı olmak zorunda değil.';
    return 'Geçen haftayla aynı: ' + st.total + ' madde.';
  }

  function renderWeek(mon) {
    var st = weekStats(mon);
    var maxDay = Math.max(1, Math.max.apply(null, st.perDay.map(function (r) { return r.total; })));
    var tk = todayKey();
    var vis = sectionsForDays(st.days);

    var chart = '<div class="chart" role="img" aria-label="Günlere göre işaretlenen madde sayısı: ' +
      st.perDay.map(function (r, i) { return DAY_SHORT[i] + ' ' + r.total; }).join(', ') + '">' +
      st.perDay.map(function (r, i) {
        var segs = vis.map(function (s) {
          var c = r.bySec[s.id]; if (!c) return '';
          return '<div class="bar-seg" style="height:' + (c / maxDay * 100) + '%;background:' + s.color + '" title="' + s.name + ': ' + c + '"></div>';
        }).join('');
        return '<div class="bar-col" style="--i:' + i + '"><span class="bar-num">' + (r.total || '') + '</span><div class="bar-stack">' + segs + '</div>' +
          '<span class="bar-day' + (r.key === tk ? ' is-today' : '') + '">' + DAY_SHORT[i] + '</span></div>';
      }).join('') + '</div>';

    var secRows = vis.map(function (s) {
      var ps = st.perSec[s.id];
      var dayNames = ps.days.map(function (c, i) { return c ? DAY_SHORT[i] : null; }).filter(Boolean);
      return '<div class="sec-row" style="--sec:' + s.color + '"><span class="sec-icon">' + ICONS[s.id] + '</span>' +
        '<span class="sec-row-name">' + s.name + '<small>' + ps.count + ' madde' + (dayNames.length ? ' · ' + dayNames.join(', ') : '') + '</small></span>' +
        '<span class="dots" aria-label="' + (dayNames.length ? dayNames.join(', ') + ' günleri çalıştın' : 'Bu hafta işaretleme yok') + '">' +
        ps.days.map(function (c, i) { return '<span class="dot' + (c ? ' on' : '') + '" title="' + DAY_SHORT[i] + ': ' + c + '"></span>'; }).join('') +
        '</span></div>';
    }).join('');

    var s = streak();
    var html = '<article class="page week-page" data-type="week" data-key="' + mon + '">' +
      BOW_SVG + '<header class="page-head"><h1 class="page-title">Haftalık özet</h1><span class="page-sub">' + weekRangeLabel(mon) + '</span></header>' +
      '<div class="week-hero">' +
      '<div class="stat"><b>' + st.total + '</b><span>madde</span></div>' +
      '<div class="stat"><b>' + st.active + '/7</b><span>gün</span></div>' +
      '<div class="stat sun"><b>' + s + '</b><span>gün seri ♥</span></div>' +
      '</div>' +
      '<div class="motivation">' + esc(motivation(st)) + '<span class="compare">' + esc(compareText(st)) + '</span></div>' +
      '<div class="week-grid" style="margin-top:14px">' +
      '<section class="card"><h3>Gün gün</h3>' + chart + '</section>' +
      '<section class="card"><h3>Bölümler</h3>' + (secRows || '<p class="empty-note">Tüm bölümler gizli.</p>') + '</section>';

    if (!state.settings.sections.english.hidden) {
      html += '<section class="card" style="--sec:var(--c-english)"><h3><span class="sec-icon">' + ICONS.english + '</span>Haftanın kalıpları</h3>' +
        (st.patterns.length ? '<ul class="list-plain" lang="en">' + st.patterns.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>'
          : '<p class="empty-note">Bu hafta kalıp yazılmamış.</p>') + '</section>';
    }
    if (st.apps.length) {
      html += '<section class="card" style="--sec:var(--c-jobs)"><h3><span class="sec-icon">' + ICONS.jobs + '</span>Başvurduğum yerler · ' + st.apps.length + '</h3>' +
        (st.apps.length ? '<ul class="list-plain">' + st.apps.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>'
          : '<p class="empty-note">Bu hafta başvuru yazılmamış.</p>') + '</section>';
    }
    if (!state.settings.sections.book.hidden) {
      html += '<section class="card" style="--sec:var(--c-book)"><h3><span class="sec-icon">' + ICONS.book + '</span>Kitap</h3>' + bookText(st.book, true) + '</section>';
    }
    html += '</div>' +
      '<div class="copy-row"><button class="btn primary" data-act="copy-summary" data-key="' + mon + '">Özeti kopyala ♡</button></div>' +
      CHERRY_SVG + MOTTO + '' + CAT + '<span class="dogear" aria-hidden="true"></span></article>';
    return html;
  }

  function bookText(b, asHtml) {
    var parts = [];
    if (b.title) parts.push((asHtml ? '<strong>' + esc(b.title) + '</strong>' : b.title));
    if (b.diff != null && b.diff > 0) parts.push(b.diff + ' sayfa ilerledin (' + b.start + ' → ' + b.end + ')');
    else if (b.end != null) parts.push(b.end + '. sayfadasın');
    if (!parts.length) return asHtml ? '<p class="empty-note">Bu hafta kitap bilgisi girilmemiş.</p>' : '';
    return asHtml ? '<p style="margin:4px 0 0">' + parts.join(' · ') + '</p>' : parts.join(' — ');
  }

  function summaryText(mon) {
    var st = weekStats(mon);
    var out = [];
    out.push('Haftalık özet – ' + weekRangeLabel(mon));
    out.push('Toplam: ' + st.total + ' madde · ' + st.active + '/7 gün · Seri: ' + streak() + ' gün');
    out.push('Geçen haftayla: ' + compareText(st));
    out.push('');
    out.push('Bölümler:');
    sectionsForDays(st.days).forEach(function (s) {
      var ps = st.perSec[s.id];
      var dn = ps.days.map(function (c, i) { return c ? DAY_SHORT[i] : null; }).filter(Boolean);
      out.push('- ' + s.name + ': ' + ps.count + ' madde' + (dn.length ? ' (' + dn.join(', ') + ')' : ''));
    });
    out.push('');
    out.push('Gün gün: ' + st.perDay.map(function (r, i) { return DAY_SHORT[i] + ' ' + r.total; }).join(', '));
    // Hangi maddeler yapıldı (her bölüm için toplam)
    var itemCounts = {};
    st.days.forEach(function (k) {
      var d = state.days[k]; if (!d) return;
      sectionsForDays(st.days).forEach(function (s) {
        sectionItems(d, s.id).forEach(function (it) {
          if (!it.done) return;
          var key = s.name + ' › ' + it.text;
          itemCounts[key] = (itemCounts[key] || 0) + 1;
        });
      });
    });
    var ic = Object.keys(itemCounts);
    if (ic.length) {
      out.push('');
      out.push('Yaptıklarım:');
      ic.forEach(function (k) { out.push('- ' + k + ' (' + itemCounts[k] + ' gün)'); });
    }
    if (!state.settings.sections.english.hidden && st.patterns.length) {
      out.push(''); out.push('Bu hafta öğrendiğim kalıplar:');
      st.patterns.forEach(function (p) { out.push('- ' + p); });
    }
    if (st.apps.length) {
      out.push(''); out.push('Başvurduğum yerler (' + st.apps.length + '):');
      st.apps.forEach(function (p) { out.push('- ' + p); });
    }
    if (!state.settings.sections.book.hidden) {
      var bt = bookText(st.book, false);
      if (bt) { out.push(''); out.push('Kitap: ' + bt); }
    }
    var m = st.moods;
    if (m.hard + m.normal + m.good) { out.push(''); out.push('Günlerim: ' + m.good + ' iyi, ' + m.normal + ' normal, ' + m.hard + ' zor'); }
    if (st.notes.length) {
      out.push(''); out.push('Notlarım:');
      st.notes.forEach(function (n) { out.push('- ' + DAY_SHORT[dow(n.key)] + ': ' + n.text.replace(/\n+/g, ' ')); });
    }
    return out.join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy')); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  // ---------------------------------------------------------------------------
  // Çizim ve sayfa çevirme
  // ---------------------------------------------------------------------------
  var book = document.getElementById('book');
  var animating = false;

  function pageHtml(p) { return p.type === 'day' ? renderDay(p.key) : renderWeek(p.key); }

  function toEl(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  function updateChrome() {
    var s = streak();
    document.getElementById('streak').textContent = s > 0 ? '♥ ' + s + ' gün' : '';
    var lbl = document.getElementById('pagerLabel');
    if (current.type === 'day') {
      var d = parseKey(current.key);
      lbl.textContent = isTodayPage(current) ? 'Bugün' : cap(fmtWeekday.format(d)) + ', ' + fmtDayMonth.format(d);
    } else {
      lbl.textContent = 'Haftalık özet';
    }
    document.getElementById('todayBtn').hidden = isTodayPage(current);
    renderLeft();
  }

  function afterRender(root) {
    root.querySelectorAll('textarea').forEach(autoGrow);
    snowAttach(root);
    if (root.classList.contains('enter')) setTimeout(function () { root.classList.remove('enter'); }, 1800);
    root.querySelectorAll('.sec, .day-footer > *, .stat, .motivation, .week-grid > .card, .copy-row').forEach(function (x, i) { x.style.setProperty('--i', i); });
  }

  function render(opts) {
    var el = toEl(pageHtml(current));
    if (opts && opts.enter && !reduceMotion.matches) el.classList.add('enter');
    book.innerHTML = '';
    book.appendChild(el);
    afterRender(el);
    updateChrome();
  }

  // Aynı sayfayı yeniden çizer (odak ve kaydırma korunur)
  function rerender(focusSel) {
    var y = window.scrollY;
    render();
    window.scrollTo(0, y);
    if (focusSel) { var f = book.querySelector(focusSel); if (f) f.focus(); }
  }

  function scrollTopIfNeeded() {
    var top = book.getBoundingClientRect().top + window.scrollY - 70;
    if (window.scrollY > top + 10) window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  // 3D sayfa çevirme: sayfa sol kenarından (defterin sırtından) döner.
  // p = 0 başlangıç, p = 1 sayfa tamamen çevrildi.
  function prepareTurn(target, dir) {
    var oldEl = book.querySelector('.page');
    var newEl = toEl(pageHtml(target));
    newEl.classList.add('enter');
    var bookTop = book.getBoundingClientRect().top + window.scrollY;
    var mid = window.scrollY + window.innerHeight / 2 - bookTop;
    book.style.perspectiveOrigin = '50% ' + Math.max(0, mid) + 'px';
    var turning, under;
    if (dir > 0) {
      book.insertBefore(newEl, oldEl);
      oldEl.classList.add('leaving', 'turning'); turning = oldEl; under = newEl;
    } else {
      book.appendChild(newEl);
      oldEl.classList.add('leaving', 'under-page'); newEl.classList.add('turning'); turning = newEl; under = oldEl;
    }
    var gloss = document.createElement('span'); gloss.className = 'gloss'; turning.appendChild(gloss);
    var shade = document.createElement('span'); shade.className = 'shade'; under.appendChild(shade);
    afterRender(newEl);

    function set(p) {
      p = Math.max(0, Math.min(1, p));
      var a = dir > 0 ? -180 * p : -180 * (1 - p);
      var lift = Math.sin(Math.PI * (dir > 0 ? p : 1 - p));
      turning.style.transform = 'rotateY(' + a.toFixed(2) + 'deg) translateZ(' + (lift * 18).toFixed(1) + 'px)';
      turning.classList.toggle('backside', a < -90);
      turning.style.setProperty('--curl', lift.toFixed(3));
      under.style.setProperty('--shade', (0.32 * (dir > 0 ? 1 - p : p)).toFixed(3));
    }
    function clean(el) {
      el.classList.remove('leaving', 'turning', 'under-page', 'backside');
      el.style.transform = ''; el.style.removeProperty('--curl'); el.style.removeProperty('--shade');
      el.querySelectorAll(':scope > .gloss, :scope > .shade').forEach(function (x) { x.remove(); });
    }
    function finish(commit, from, cb) {
      var to = commit ? 1 : 0, t0 = performance.now();
      var dur = Math.max(180, Math.abs(to - from) * 720);
      function step(t) {
        var k = Math.min(1, (t - t0) / dur);
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        set(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(step);
        else {
          if (commit) { oldEl.remove(); clean(newEl); } else { newEl.remove(); clean(oldEl); }
          book.style.perspectiveOrigin = '';
          if (cb) cb(commit);
        }
      }
      requestAnimationFrame(step);
    }
    set(0);
    return { set: set, finish: finish };
  }

  function go(p, dir) {
    if (animating) return;
    if (!book.querySelector('.page') || reduceMotion.matches || !dir) {
      current = p; render({ enter: true }); scrollTopIfNeeded();
      return;
    }
    animating = true;
    var t = prepareTurn(p, dir);
    current = p; updateChrome();
    t.finish(true, 0, function () { animating = false; scrollTopIfNeeded(); });
  }

  function goNext() { go(nextPage(current), 1); }
  function goPrev() { go(prevPage(current), -1); }
  function goToday() {
    var t = { type: 'day', key: todayKey() };
    if (isTodayPage(current)) return;
    var dir = (current.type === 'day' ? current.key : addDays(current.key, 6) + 'z') < t.key ? 1 : -1;
    go(t, dir);
  }

  // ---------------------------------------------------------------------------
  // Olaylar: işaretleme, düzenleme, alanlar
  // ---------------------------------------------------------------------------
  function sparkle(btn) {
    if (reduceMotion.matches) return;
    var box = btn.querySelector('.box');
    for (var i = 0; i < 8; i++) {
      var sp = document.createElement('span');
      sp.className = 'spark';
      var a = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      var r = 18 + Math.random() * 10;
      sp.style.setProperty('--dx', Math.cos(a) * r + 'px');
      sp.style.setProperty('--dy', Math.sin(a) * r + 'px');
      if (i % 3 === 0) sp.style.setProperty('--c', 'var(--sun)');
      box.appendChild(sp);
      setTimeout(function (n) { n.remove(); }.bind(null, sp), 700);
    }
  }

  function findItem(day, sid, id) {
    var items = sectionItems(day, sid);
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return { list: items, idx: i, item: items[i] };
    return null;
  }

  function refreshSectionCount(secEl, day, sid) {
    var done = sectionItems(day, sid).filter(function (i) { return i.done; }).length;
    var c = secEl.querySelector('.sec-count');
    c.textContent = done ? done + ' ♥' : '';
    c.setAttribute('aria-label', done + ' madde işaretli');
  }

  book.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t || !book.contains(t)) return;
    var act = t.dataset.act;
    var page = t.closest('.page');
    var k = page && page.dataset.key;
    var secEl = t.closest('.sec');
    var sid = secEl && secEl.dataset.sec;
    var li = t.closest('.item');

    if (act === 'toggle') {
      var before = doneCount(k);
      var day = touchDay(k);
      var f = findItem(day, sid, li.dataset.id);
      if (!f) return;
      f.item.done = !f.item.done;
      li.classList.toggle('done', f.item.done);
      t.setAttribute('aria-checked', String(f.item.done));
      if (f.item.done) {
        li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop');
        sparkle(t);
        if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) {}
        var all = sectionItems(day, sid);
        if (all.length && all.every(function (i) { return i.done; })) {
          heartRain(SECTION_BY_ID[sid].color);
          toast(SECTION_BY_ID[sid].name + ' bugün tamam! ♡', { sun: true, ms: 2400 });
        } else if (before === 0 && k === todayKey()) toast('Bugünün ilk maddesi! ♡', { sun: true, ms: 2200 });
      }
      refreshSectionCount(secEl, day, sid);
      save(); updateChrome();
    } else if (act === 'edit') {
      var ek = k + ':' + sid;
      if (editing[ek]) delete editing[ek]; else editing[ek] = true;
      rerender(editing[ek] ? '.sec[data-sec="' + sid + '"] .add-item input' : '.sec[data-sec="' + sid + '"] [data-act="edit"]');
    } else if (act === 'delete') {
      var d2 = touchDay(k);
      var f2 = findItem(d2, sid, li.dataset.id);
      if (!f2) return;
      var removed = f2.list.splice(f2.idx, 1)[0];
      save(); rerender(); updateChrome();
      toast('“' + removed.text + '” silindi', { action: { label: 'Geri al', run: function () {
        f2.list.splice(f2.idx, 0, removed); save(); rerender(); updateChrome();
      } }, ms: 5000 });
    } else if (act === 'mood') {
      var d3 = touchDay(k);
      var m = t.dataset.mood;
      d3.mood = d3.mood === m ? '' : m;
      save();
      var card = t.closest('.card');
      card.querySelectorAll('.mood').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.mood === d3.mood)); });
      var g = card.querySelector('.gentle');
      if (g) g.remove();
      if (d3.mood === 'hard') card.insertAdjacentHTML('beforeend', gentleNote(k));
    } else if (act === 'copy-summary') {
      copyText(summaryText(t.dataset.key)).then(function () {
        toast('Özet kopyalandı. Claude\'a yapıştırabilirsin. 📋', { sun: true });
      }, function () { toast('Kopyalanamadı. Tarayıcın panoya erişime izin vermedi.'); });
    } else if (act === 'invite-yes') {
      state.settings.reminder.inviteDismissed = true; save();
      enableReminder().then(function () { var iv = document.getElementById('invite'); if (iv) iv.remove(); });
    } else if (act === 'invite-no') {
      state.settings.reminder.inviteDismissed = true; save();
      var iv = document.getElementById('invite'); if (iv) iv.remove();
      toast('Tamam! İstersen Ayarlar\'dan açabilirsin.');
    } else if (act === 'invite-ics') {
      downloadIcs();
    }
  });

  book.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-act="add"]');
    if (!form) return;
    e.preventDefault();
    var input = form.querySelector('input');
    var text = input.value.trim();
    if (!text) return;
    var k = form.closest('.page').dataset.key;
    var sid = form.closest('.sec').dataset.sec;
    touchDay(k).sections[sid].items.push({ id: uid(), text: text, done: false });
    save();
    rerender('.sec[data-sec="' + sid + '"] .add-item input');
  });

  book.addEventListener('input', function (e) {
    var t = e.target;
    if (t.tagName === 'TEXTAREA') autoGrow(t);
    var field = t.dataset.field;
    var page = t.closest('.page');
    if (!page) return;
    var k = page.dataset.key;
    if (field) {
      touchDay(k)[field] = t.value;
      save();
    } else if (t.dataset.act === 'rename') {
      var text = t.value.trim();
      if (!text) return;
      var f = findItem(touchDay(k), t.closest('.sec').dataset.sec, t.closest('.item').dataset.id);
      if (f) { f.item.text = text; save(); }
    }
  });

  book.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.act === 'rename') { e.preventDefault(); e.target.blur(); }
  });
  book.addEventListener('focusout', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.act === 'rename' && !t.value.trim()) {
      var f = findItem(peekDay(t.closest('.page').dataset.key), t.closest('.sec').dataset.sec, t.closest('.item').dataset.id);
      if (f) t.value = f.item.text;
    }
  });

  // Gezinme: düğmeler, klavye, kaydırma
  document.getElementById('prevBtn').addEventListener('click', goPrev);
  document.getElementById('nextBtn').addEventListener('click', goNext);
  document.getElementById('todayBtn').addEventListener('click', goToday);

  document.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('mode-felsefe')) return;
    if (document.querySelector('dialog[open]')) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
    else if (e.key === 'Home' || e.key.toLowerCase() === 't') { goToday(); }
  });

  // Parmakla (telefonda her yerden) ya da fareyle (sayfa kenarından) sürükleyerek çevirme
  var drag = null, suppressClick = false;
  book.addEventListener('pointerdown', function (e) {
    if (animating || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    var page = book.querySelector('.page'); if (!page) return;
    var r = page.getBoundingClientRect(), zone = 0;
    if (e.pointerType === 'mouse') {
      if (e.clientX > r.right - 80) zone = 1; else if (e.clientX < r.left + 50) zone = -1; else return;
      e.preventDefault();
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, w: r.width, zone: zone, dir: 0, p: 0, lx: e.clientX, lt: performance.now(), v: 0 };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.dir) {
      if (Math.abs(dx) < 10) { if (Math.abs(dy) > 14) drag = null; return; }
      if (Math.abs(dx) < Math.abs(dy) * 1.2) { drag = null; return; }
      var dir = dx < 0 ? 1 : -1;
      if (drag.zone && drag.zone !== dir) { drag = null; return; }
      suppressClick = true;
      if (reduceMotion.matches) { drag = null; go(dir > 0 ? nextPage(current) : prevPage(current), dir); return; }
      drag.dir = dir; animating = true;
      drag.target = dir > 0 ? nextPage(current) : prevPage(current);
      drag.turn = prepareTurn(drag.target, dir);
    }
    drag.p = Math.max(0, Math.min(1, (drag.dir > 0 ? -dx : dx) / (drag.w * 0.85)));
    var now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
    drag.turn.set(drag.p);
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var d = drag; drag = null;
    if (!d.dir) { setTimeout(function () { suppressClick = false; }, 0); return; }
    var fling = (d.dir > 0 ? -d.v : d.v) > 0.45;
    d.turn.finish(d.p > 0.33 || fling, d.p, function (ok) {
      animating = false;
      if (ok) { current = d.target; updateChrome(); scrollTopIfNeeded(); }
    });
    setTimeout(function () { suppressClick = false; }, 60);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  book.addEventListener('click', function (e) {
    if (suppressClick) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  // Kara kedinin gözleri parmağı / imleci izler
  var eyeRaf = 0;
  window.addEventListener('pointermove', function (e) {
    if (reduceMotion.matches || eyeRaf) return;
    eyeRaf = requestAnimationFrame(function () {
      eyeRaf = 0;
      document.querySelectorAll('.cat-eye').forEach(function (eye) {
        var r = eye.getBoundingClientRect(); if (!r.width) return;
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        var d = Math.max(1, Math.hypot(dx, dy)), k = Math.min(5, d / 40);
        eye.querySelector('.pupil').setAttribute('transform', 'translate(' + (dx / d * k).toFixed(1) + ' ' + (dy / d * k).toFixed(1) + ')');
      });
    });
  }, { passive: true });

  // ---------------------------------------------------------------------------
  // Kar: defter açıkken beklendikçe gerçekçi kar yağar; taneler yazıların,
  // kutuların ve düğmelerin üstüne konup birikir. Dokununca silkelenir,
  // defteri kullanmaya devam edince yavaşça erir.
  // ---------------------------------------------------------------------------
  var SNOW_SEL = '.card, .tab, .btn, .nav-btn, .today-btn, .stat, .mood, .lp-week-btn, .item, textarea, input[type=text], .bow, .cherry, .day-chip, .chip, .seg, .switch, .cat';
  var SNOW_ROOTS = '.topbar, .pager, #book, #leftPage';
  var SNOW_IDLE = 3; // saniye
  var COL = 2;       // birikme haritasında bir sütunun genişliği (px)
  var lastActive = Date.now();
  var snowCv = null, snowCtx = null, pileCv = null, pileCtx = null, snowRaf = 0, dpr = 1;
  var flakes = [], falling = [], surfaces = [], buckets = {}, surfKeys = new Map();
  var pileDirty = false, lastPileDraw = 0, lastMeasure = 0, needMeasure = true, lastFrame = 0, windT = Math.random() * 1000;
  var sprites = [];

  function snowOn() { return state.settings.snow !== false && !reduceMotion.matches; }

  // Yumuşak kenarlı kar tanesi görüntüleri (bir kez çizilir)
  function makeSprites() {
    for (var i = 0; i < 6; i++) {
      var r = 1.2 + i * 1.1, s = Math.ceil(r * 2 + 4), c = document.createElement('canvas');
      c.width = c.height = s * 2;
      var x = c.getContext('2d'), m = s;
      var g = x.createRadialGradient(m, m, 0, m, m, r * 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,.95)');
      g.addColorStop(0.7, 'rgba(240,245,252,.45)');
      g.addColorStop(1, 'rgba(235,242,250,0)');
      x.fillStyle = g; x.beginPath(); x.arc(m, m, r * 2, 0, 6.283); x.fill();
      sprites.push({ c: c, h: m / 2 });
    }
  }

  function ensureCanvas() {
    if (snowCv) return;
    pileCv = document.createElement('canvas'); pileCv.className = 'snowpile'; pileCv.setAttribute('aria-hidden', 'true');
    snowCv = document.createElement('canvas'); snowCv.className = 'snowfall'; snowCv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pileCv); document.body.appendChild(snowCv);
    pileCtx = pileCv.getContext('2d'); snowCtx = snowCv.getContext('2d');
    makeSprites(); sizeSnow();
  }
  function sizeSnow() {
    if (!snowCv) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    [snowCv, pileCv].forEach(function (c) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; });
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0); pileCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    needMeasure = true; pileDirty = true;
  }
  window.addEventListener('resize', sizeSnow);

  // Karın konabileceği yüzeyler: yazı satırlarının ve kutuların üst kenarları
  function visibleEl(el) {
    if (el.closest('dialog:not([open]), [hidden], .cover:not(.opening)')) return false;
    return !el.checkVisibility || el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  }
  function addSurface(list, key, x1, x2, y, kind, size) {
    if (x2 - x1 < 6 || y < 4 || y > innerHeight + 4) return;
    var n = Math.max(2, Math.round((x2 - x1) / COL));
    var old = surfKeys.get(key), h;
    if (old && Math.abs(old.n - n) <= 1) { h = old.h; if (old.n !== n) { h = new Float32Array(n); h.set(old.h.subarray(0, Math.min(n, old.n))); } }
    else h = new Float32Array(n);
    var max = kind === 'text' ? Math.max(3, Math.min(9, size * 0.34)) : Math.min(16, 7 + (x2 - x1) / 40);
    list.push({ key: key, x1: x1, x2: x1 + n * COL, y: y, n: n, h: h, max: max, kind: kind });
  }
  function measureSurfaces() {
    var list = [], seenEl = new Set();
    var roots = document.querySelectorAll(SNOW_ROOTS);
    roots.forEach(function (root) {
      if (!visibleEl(root)) return;
      // Kutular ve düğmeler
      root.querySelectorAll(SNOW_SEL).forEach(function (el) {
        if (seenEl.has(el) || !visibleEl(el)) return; seenEl.add(el);
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight || r.width < 8) return;
        var cs = getComputedStyle(el), rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2, 24);
        addSurface(list, el, r.left + rad * 0.55, r.right - rad * 0.55, r.top + (rad > 14 ? 1.5 : 0.5), 'box', 0);
      });
      // Yazı satırları
      var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) { return n.nodeValue.trim() && !n.parentElement.closest('script,style,textarea,.snowfall,.sr-only') ? 1 : 3; }
      });
      var t, count = 0;
      while ((t = tw.nextNode()) && count < 400) {
        var p = t.parentElement;
        if (!visibleEl(p)) continue;
        var fs = parseFloat(getComputedStyle(p).fontSize) || 16;
        var range = document.createRange(); range.selectNodeContents(t);
        var rects = range.getClientRects();
        for (var i = 0; i < rects.length; i++) {
          var q = rects[i];
          if (q.bottom < 0 || q.top > innerHeight || q.width < 6) continue;
          // satır kutusunun üstü değil, harflerin tepesi
          var top = q.top + (q.height - fs) / 2 + fs * 0.1;
          addSurface(list, t.__snowKeys ? t.__snowKeys[i] || (t.__snowKeys[i] = {}) : ((t.__snowKeys = [])[i] = {}), q.left + 1, q.right - 1, top, 'text', fs);
          count++;
        }
      }
    });
    surfKeys = new Map();
    buckets = {};
    list.forEach(function (s) {
      surfKeys.set(s.key, s);
      var b = Math.floor(s.y / 8);
      for (var j = b - 3; j <= b; j++) (buckets[j] = buckets[j] || []).push(s);
    });
    surfaces = list; pileDirty = true; needMeasure = false; lastMeasure = performance.now();
  }

  // Bir tanenin yüzeye konup konmadığına bakar
  function tryLand(f, prevY) {
    var list = buckets[Math.floor(f.y / 8)];
    if (!list) return false;
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (f.x < s.x1 || f.x >= s.x2) continue;
      var c = Math.floor((f.x - s.x1) / COL), top = s.y - s.h[c];
      if (prevY > top || f.y < top) continue;
      if (s.h[c] >= s.max) continue;            // dolu: kar kayıp düşer
      if (Math.random() < 0.1) continue;        // bazı taneler kenardan seker
      // kenarlarda kar tutunamaz
      var edge = Math.min(c, s.n - 1 - c);
      if (edge < 2 && Math.random() < 0.7) continue;
      deposit(s, c, f.r * (s.kind === 'text' ? 0.9 : 1.15));
      return true;
    }
    return false;
  }
  function deposit(s, c, amt) {
    var spread = Math.max(1, Math.round(amt * 1.3));
    for (var d = -spread; d <= spread; d++) {
      var j = c + d; if (j < 0 || j >= s.n) continue;
      s.h[j] = Math.min(s.max, s.h[j] + amt * (1 - Math.abs(d) / (spread + 1)));
    }
    // kar yığını gibi: dik yamaçlar yana akar
    for (var pass = 0; pass < 2; pass++) {
      for (var k = Math.max(1, c - spread - 3); k < Math.min(s.n - 1, c + spread + 3); k++) {
        var a = s.h[k];
        if (a - s.h[k - 1] > 1.6) { var m = (a - s.h[k - 1]) * 0.25; s.h[k] -= m; s.h[k - 1] += m; }
        if (a - s.h[k + 1] > 1.6) { var m2 = (a - s.h[k + 1]) * 0.25; s.h[k] -= m2; s.h[k + 1] += m2; }
      }
    }
    // uçlardaki sütunlar boşalır, yığın yuvarlak biter
    s.h[0] *= 0.3; s.h[s.n - 1] *= 0.3;
    pileDirty = true;
  }

  function drawPiles() {
    pileCtx.clearRect(0, 0, innerWidth, innerHeight);
    pileCtx.save();
    pileCtx.shadowColor = 'rgba(70, 12, 28, .35)'; pileCtx.shadowBlur = 2.5; pileCtx.shadowOffsetY = 1;
    for (var i = 0; i < surfaces.length; i++) {
      var s = surfaces[i], any = false;
      for (var c = 0; c < s.n; c++) if (s.h[c] > 0.35) { any = true; break; }
      if (!any) continue;
      var maxH = 0; for (var c2 = 0; c2 < s.n; c2++) if (s.h[c2] > maxH) maxH = s.h[c2];
      var g = pileCtx.createLinearGradient(0, s.y - maxH, 0, s.y + 1);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.6, '#F6F8FC'); g.addColorStop(1, '#DCE4EF');
      pileCtx.fillStyle = g;
      pileCtx.beginPath(); pileCtx.moveTo(s.x1, s.y + 0.8);
      var px = s.x1, py = s.y - s.h[0];
      pileCtx.lineTo(px, py);
      for (var c3 = 1; c3 < s.n; c3++) {
        var x = s.x1 + c3 * COL + COL / 2, y = s.y - s.h[c3];
        pileCtx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x; py = y;
      }
      pileCtx.lineTo(s.x2, s.y - s.h[s.n - 1] * 0.5); pileCtx.lineTo(s.x2, s.y + 0.8);
      pileCtx.closePath(); pileCtx.fill();
    }
    pileCtx.restore();
    pileDirty = false;
  }

  function newFlake(top) {
    // derinlik: 0 uzak (küçük, yavaş, soluk) – 1 yakın (büyük, hızlı)
    var z = Math.pow(Math.random(), 1.6);
    var r = 0.8 + z * 3.4 + Math.random() * 0.6;
    return {
      x: Math.random() * (innerWidth + 120) - 60, y: top ? -10 - Math.random() * 40 : Math.random() * innerHeight,
      z: z, r: r, vy: 0.5 + z * 1.6 + Math.random() * 0.35,
      ph: Math.random() * 6.283, sw: 0.4 + Math.random() * 1.1, sp: 0.008 + Math.random() * 0.02,
      a: 0.35 + z * 0.6, spr: Math.min(5, Math.floor(r / 1.1))
    };
  }
  function wind(t) {
    return Math.sin(t * 0.00021) * 0.55 + Math.sin(t * 0.00067 + 1.3) * 0.3 + Math.max(0, Math.sin(t * 0.00013 + 4)) * 0.8 - 0.15;
  }

  function snowFrame(now) {
    snowRaf = 0;
    if (!snowCv) return;
    var dt = Math.min(2.5, lastFrame ? (now - lastFrame) / 16.67 : 1); lastFrame = now;
    var idle = (Date.now() - lastActive) / 1000;
    var on = snowOn() && !document.hidden && idle >= SNOW_IDLE;
    if (on && (needMeasure || now - lastMeasure > 1500)) measureSurfaces();
    // yoğunluk yavaş yavaş artar
    var area = innerWidth * innerHeight / (1280 * 800);
    var target = on ? Math.round(Math.min(1, 0.35 + (idle - SNOW_IDLE) / 15) * 260 * Math.max(0.55, area)) : 0;
    for (var nf = 0; nf < 3 && flakes.length < target; nf++) flakes.push(newFlake(true));
    windT += dt * 16.67;
    var w = wind(windT);
    snowCtx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = flakes.length - 1; i >= 0; i--) {
      var f = flakes[i], prevY = f.y;
      f.ph += f.sp * dt;
      f.x += (w * (0.4 + f.z) + Math.sin(f.ph) * f.sw * 0.45) * dt;
      f.y += f.vy * dt;
      var gone = f.y > innerHeight + 10 || f.x < -80 || f.x > innerWidth + 80;
      if (!gone && f.z > 0.35 && on && tryLand(f, prevY)) gone = true;
      if (gone) { if (flakes.length > target) flakes.splice(i, 1); else flakes[i] = newFlake(true); continue; }
      var sp = sprites[f.spr];
      snowCtx.globalAlpha = on ? f.a : f.a * 0.6;
      var s2 = f.r * 2.4;
      snowCtx.drawImage(sp.c, f.x - s2, f.y - s2, s2 * 2, s2 * 2);
    }
    // silkelenen kar parçaları
    for (var j = falling.length - 1; j >= 0; j--) {
      var p = falling[j];
      p.vy += 0.22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0 || p.y > innerHeight + 10) { falling.splice(j, 1); continue; }
      snowCtx.globalAlpha = Math.min(1, p.life / 20);
      var s3 = p.r * 2.4;
      snowCtx.drawImage(sprites[Math.min(5, Math.floor(p.r / 1.1))].c, p.x - s3, p.y - s3, s3 * 2, s3 * 2);
    }
    snowCtx.globalAlpha = 1;
    // kullanırken kar yavaşça erir
    if (!on && idle > 15) {
      var melted = false;
      surfaces.forEach(function (s) { for (var c = 0; c < s.n; c++) if (s.h[c] > 0) { s.h[c] = Math.max(0, s.h[c] - 0.004 * dt); melted = true; } });
      if (melted && Math.random() < 0.1) pileDirty = true;
    }
    if (pileDirty && (now - lastPileDraw > 120 || !on)) { drawPiles(); lastPileDraw = now; }
    snowCv.classList.toggle('on', !!(flakes.length || falling.length));
    var hasPile = surfaces.some(function (s) { for (var c = 0; c < s.n; c++) if (s.h[c] > 0.05) return true; return false; });
    if (flakes.length || falling.length || on || hasPile) snowRaf = requestAnimationFrame(snowFrame);
    else lastFrame = 0;
  }
  function wakeSnow() {
    if (!snowOn()) return;
    ensureCanvas();
    if (!snowRaf) snowRaf = requestAnimationFrame(snowFrame);
  }
  setInterval(function () {
    if (snowOn() && !document.hidden && (Date.now() - lastActive) / 1000 >= SNOW_IDLE) wakeSnow();
  }, 1000);

  // Dokunulan yerin karı silkelenir
  function shakeAt(target, x, y) {
    if (!surfaces.length) return;
    var el = target && target.closest ? (target.closest('.card, .lp-week-btn, .stat, .nav-btn, .today-btn, .btn') || target.closest(SNOW_SEL)) : null;
    var box = el ? el.getBoundingClientRect() : { left: x - 70, right: x + 70, top: y - 60, bottom: y + 60 };
    var any = false;
    surfaces.forEach(function (s) {
      if (s.x2 < box.left - 4 || s.x1 > box.right + 4 || s.y < box.top - 6 || s.y > box.bottom + 6) return;
      for (var c = 0; c < s.n; c++) {
        var hh = s.h[c];
        if (hh > 0.6 && c % 2 === 0 && falling.length < 500) {
          falling.push({ x: s.x1 + c * COL, y: s.y - hh / 2, vx: (Math.random() - 0.5) * 2.2, vy: -Math.random() * 2.2, r: Math.min(4, 0.8 + hh * 0.35), life: 40 + Math.random() * 30 });
        }
        if (hh > 0) any = true;
        s.h[c] = 0;
      }
    });
    if (!any) return;
    pileDirty = true;
    if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(function () { el.classList.remove('shake'); }, 450); }
    wakeSnow();
  }
  function snowAttach() { needMeasure = true; }
  function snowClearAll() {
    surfaces.forEach(function (s) { s.h.fill(0); });
    surfKeys = new Map(); flakes = []; falling = []; pileDirty = true;
    if (pileCtx) pileCtx.clearRect(0, 0, innerWidth, innerHeight);
    if (snowCtx) snowCtx.clearRect(0, 0, innerWidth, innerHeight);
  }
  function markActive() { lastActive = Date.now(); }
  ['keydown', 'wheel', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, markActive, { passive: true, capture: true });
  });
  // Kaydırınca kar yerinde kalmaz: sayfadaki yeri yeniden ölçülür
  window.addEventListener('scroll', function () { markActive(); needMeasure = true; if (snowCv && surfaces.length) { measureSurfaces(); drawPiles(); } }, { passive: true, capture: true });
  window.addEventListener('pointerdown', function (e) {
    markActive();
    shakeAt(e.target, e.clientX, e.clientY);
  }, { passive: true, capture: true });

  // Kalp yağmuru: bir bölümün tüm maddeleri bitince
  function heartRain(color) {
    if (reduceMotion.matches) return;
    var box = document.createElement('div'); box.className = 'rain'; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 26; i++) {
      var h = document.createElement('span');
      h.textContent = i % 4 === 0 ? '🍒' : '♥';
      h.style.left = (Math.random() * 100) + '%';
      h.style.fontSize = (14 + Math.random() * 18) + 'px';
      h.style.color = i % 3 ? color : 'var(--sun)';
      h.style.animationDelay = (Math.random() * 0.7) + 's';
      h.style.animationDuration = (1.8 + Math.random() * 1.2) + 's';
      h.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
      box.appendChild(h);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3600);
  }

  // Sol sayfa (geniş ekranda): haftaya bakış
  var QUOTES = [
    'Küçük adımlar da yol alır.', 'Bugün tek bir tik bile yeter.', 'Kendine nazik ol, devam et.',
    'Her sayfa yeni bir başlangıç.', 'İlerleme, mükemmellikten güzeldir.', 'Bir kalıp, bir başvuru, bir sayfa: hepsi sayılır.',
    'Yavaş ama düzenli, en güzel tempo.'
  ];
  function renderLeft() {
    var lp = document.getElementById('leftPage');
    if (!lp) return;
    var mon = current.type === 'day' ? weekStart(current.key) : current.key;
    var tk = todayKey(), s = streak();
    var days = [];
    for (var i = 0; i < 7; i++) days.push(addDays(mon, i));
    lp.innerHTML = '<p class="lp-label">Bu hafta</p><p class="lp-range">' + weekRangeLabel(mon) + '</p>' +
      '<div class="lp-week">' + days.map(function (k, i) {
        var n = doneCount(k);
        var cls = 'lp-day' + (current.type === 'day' && current.key === k ? ' is-current' : '') + (k === tk ? ' is-today' : '');
        return '<button class="' + cls + '" data-go="' + k + '" aria-label="' + cap(fmtWeekday.format(parseKey(k))) + ', ' + n + ' madde"><span>' + DAY_SHORT[i] + '</span><b>' + parseKey(k).getDate() + '</b><i class="' + (n ? 'on' : '') + '">' + (n ? '♥' : '·') + '</i></button>';
      }).join('') + '</div>' +
      '<button class="lp-week-btn" data-go-week="' + mon + '">Haftalık özete bak ♡</button>' +
      '<div class="lp-streak"><b>' + s + '</b><span>gün üst üste ♥</span></div>' +
      '<p class="lp-quote">“' + QUOTES[parseKey(tk).getDate() % QUOTES.length] + '”</p>' +
      CHERRY_SVG + MOTTO;
  }
  var leftEl = document.getElementById('leftPage');
  if (leftEl) leftEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go], [data-go-week]');
    if (!b) return;
    var target = b.dataset.go ? { type: 'day', key: b.dataset.go } : { type: 'week', key: b.dataset.goWeek };
    if (target.type === current.type && target.key === current.key) return;
    var cmpCur = current.type === 'day' ? current.key : addDays(current.key, 6) + 'z';
    var cmpT = target.type === 'day' ? target.key : addDays(target.key, 6) + 'z';
    go(target, cmpT > cmpCur ? 1 : -1);
  });

  // Kapak: açılışta defter kapağı 3D olarak açılır
  function openCover() {
    var cover = document.getElementById('cover');
    if (!cover) return;
    var seen = false;
    try { seen = sessionStorage.getItem('defterim-kapak') === '1'; sessionStorage.setItem('defterim-kapak', '1'); } catch (e) {}
    if (reduceMotion.matches || seen) { cover.remove(); return; }
    cover.insertAdjacentHTML('beforeend', CAT);
    cover.hidden = false;
    var opened = false;
    function open() {
      if (opened) return; opened = true;
      cover.classList.add('open');
      setTimeout(function () { cover.remove(); }, 1300);
    }
    cover.addEventListener('click', open);
    setTimeout(open, 1500);
  }

  // Gün değişince (uygulama açık kalırsa) bugünü güncelle
  var lastToday = todayKey();
  function checkDayChange() {
    var t = todayKey();
    if (t !== lastToday) {
      var wasToday = current.type === 'day' && current.key === lastToday;
      lastToday = t;
      if (wasToday) current = { type: 'day', key: t };
      if (felsefeKey === lastToday) { felsefeKey = t; if (mode === 'felsefe') renderFelsefe(); }
      if (!document.querySelector('.page :focus')) render();
    }
  }
  setInterval(checkDayChange, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkDayChange(); });

  // ---------------------------------------------------------------------------
  // Ayarlar
  // ---------------------------------------------------------------------------
  var settingsDlg = document.getElementById('settings');
  var settingsBody = document.getElementById('settingsBody');
  var reminderUi = { explain: false, busy: false, status: '' };

  function renderSettings() {
    var st = state.settings;
    var html = '';
    html += '<section class="set-group"><h3>Görünüm</h3><div class="seg" role="radiogroup" aria-label="Tema">' +
      [['auto', 'Otomatik'], ['light', 'Açık'], ['dark', 'Koyu']].map(function (o) {
        return '<button role="radio" data-set="theme" data-val="' + o[0] + '" aria-checked="' + (st.theme === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div></section>';

    html += '<section class="set-group"><h3>Kış havası</h3>' +
      '<label class="switch"><input type="checkbox" data-set="snow"' + (st.snow !== false ? ' checked' : '') + '><span class="track"></span><span>Beklerken kar yağsın</span></label>' +
      '<p class="set-help">Defter açık dururken kutuların üstünde kar birikir; dokununca silkelenip dökülür.</p></section>';
    html += '<section class="set-group"><h3>Eski defterim</h3>' +
      '<p class="set-help">Yapılacaklar defterin ve bütün eski kayıtların burada duruyor; hiçbiri silinmedi.</p>' +
      '<div class="btn-row"><button class="btn" data-set="open-defter">📒 Eski defterimi aç</button></div>' +
      '<details class="set-details"><summary>Defterin bölümleri ve listeleri</summary>' +
      '<p class="set-help">Yeni günler bu listelerle açılır. Hafta içi, cumartesi ve pazar için ayrı liste var. Daha önce işaretleme yaptığın günler değişmez.</p>' +
      '<div class="seg kind-seg" role="radiogroup" aria-label="Hangi günün listesi">' + KINDS.map(function (o) {
        return '<button role="radio" data-set="kind" data-val="' + o[0] + '" aria-checked="' + (setKind === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    SECTIONS.forEach(function (s) {
      if (s.retired) return;
      var cfg = st.sections[s.id];
      html += '<div class="set-sec' + (cfg.hidden ? ' is-hidden' : '') + '" data-sec="' + s.id + '" style="--sec:' + s.color + '">' +
        '<div class="set-sec-head"><span class="sec-icon">' + ICONS[s.id] + '</span><strong>' + s.name + '</strong>' +
        '<label class="switch"><span class="visually-hidden">' + s.name + ' bölümünü göster</span><input type="checkbox" data-set="visible"' + (cfg.hidden ? '' : ' checked') + '><span class="track"></span></label></div>' +
        '<ul class="set-defaults">' + cfg[setKind].map(function (t, i) {
          return '<li><input class="item-edit" data-set="def-rename" data-i="' + i + '" value="' + esc(t) + '" aria-label="Varsayılan madde" maxlength="120">' +
            '<button class="icon-btn del-btn" data-set="def-delete" data-i="' + i + '" aria-label="' + esc(t) + ' maddesini sil">✕</button></li>';
        }).join('') + '</ul>' +
        '<form class="add-item" data-set="def-add"><input placeholder="Varsayılan madde ekle…" aria-label="Varsayılan madde ekle" maxlength="120"><button aria-label="Ekle">+</button></form>' +
        '<button class="link-btn" data-set="def-reset">İlk haline döndür</button>' +
        '</div>';
    });
    html += '</details></section>';

    // Hatırlatıcı
    var r = st.reminder;
    html += '<section class="set-group"><h3>Bildirimler</h3>' +
      '<label class="switch"><input type="checkbox" data-set="reminder"' + (r.enabled ? ' checked' : '') + (reminderUi.busy ? ' disabled' : '') + '><span class="track"></span>' +
      '<span>Telefonuma bildirim gönder</span></label>';
    if (r.enabled) {
      html += '<label class="switch sub-switch"><input type="checkbox" data-set="pref-morning"' + (r.morning !== false ? ' checked' : '') + (reminderUi.busy ? ' disabled' : '') + '><span class="track"></span><span>Sabah 09:00 motivasyon sözü ☀️</span></label>' +
        '<label class="switch sub-switch"><input type="checkbox" data-set="pref-quote"' + (r.quote !== false ? ' checked' : '') + (reminderUi.busy ? ' disabled' : '') + '><span class="track"></span><span>Öğlen 12:00 günün düşünürü ✨</span></label>';
    }
    if (reminderUi.explain && !r.enabled) {
      var ios = isIOS() && !isStandalone();
      html += '<div class="explain">' + (ios
        ? '<p>iPhone\'da web bildirimleri yalnızca defter ana ekrana eklendiğinde çalışır (iOS 16.4 ve sonrası). Safari\'de Paylaş düğmesine dokunup <b>Ana Ekrana Ekle</b>\'yi seç, sonra defteri ana ekrandaki simgeden açıp burayı tekrar dene. O zamana kadar “Takvimime ekle” yedeğini kullanabilirsin.</p>' +
          '<div class="btn-row"><button class="btn ghost" data-set="explain-no">Tamam</button></div>'
        : '<p>Her sabah 09:00\'da bir motivasyon sözü, öğlen 12:00\'de günün düşünürü gelir (Türkiye saati). Dokununca uygulama bugünün düşünürüyle açılır. “Aç” dersen tarayıcın bildirim izni isteyecek.</p>' +
          '<div class="btn-row"><button class="btn primary" data-set="explain-yes">Aç</button><button class="btn ghost" data-set="explain-no">Vazgeç</button></div>') +
        '</div>';
    }
    if (r.enabled) html += '<div class="btn-row"><button class="btn" data-set="test-push"' + (reminderUi.busy ? ' disabled' : '') + '>🔔 Test bildirimi gönder</button></div>';
    if (reminderUi.status) html += '<p class="status-line" role="status">' + esc(reminderUi.status) + '</p>';
    html += '<p class="set-help" style="margin-top:12px">Bildirim çalışmazsa yedek yol: her sabah 09:00\'da tekrarlayan bir takvim hatırlatıcısı indir.</p>' +
      '<button class="btn" data-set="ics">📅 Takvimime ekle</button></section>';

    // Yedek
    html += '<section class="set-group"><h3>Yedek</h3>' +
      '<p class="set-help">Defterin yalnızca bu cihazda saklanıyor. Ara sıra yedek indirmeni öneririm.</p>' +
      '<div class="btn-row"><button class="btn" data-set="export">⬇️ Yedeği indir</button>' +
      '<label class="btn" tabindex="0">⬆️ Yedeği yükle<input type="file" accept="application/json,.json" data-set="import" hidden></label></div></section>';

    html += '<p class="set-help" style="text-align:center">Defterim · kayıtların sadece bu cihazda</p>';
    settingsBody.innerHTML = html;
  }

  function openSettings() { reminderUi.status = ''; setKind = kindOf(todayKey()); renderSettings(); settingsDlg.showModal(); }
  document.getElementById('openSettings').addEventListener('click', openSettings);
  document.getElementById('closeSettings').addEventListener('click', function () { settingsDlg.close(); });
  settingsDlg.addEventListener('click', function (e) { if (e.target === settingsDlg) settingsDlg.close(); });
  settingsDlg.addEventListener('close', function () { render(); });

  var setKind = 'defaults';
  function secCfg(el) { virtualDays = {}; return state.settings.sections[el.closest('.set-sec').dataset.sec]; }

  settingsBody.addEventListener('click', function (e) {
    var t = e.target.closest('[data-set]');
    if (!t) return;
    var a = t.dataset.set;
    if (a === 'theme') {
      state.settings.theme = t.dataset.val; applyTheme(); save(); renderSettings();
    } else if (a === 'kind') {
      setKind = t.dataset.val; renderSettings();
    } else if (a === 'def-delete') {
      secCfg(t)[setKind].splice(Number(t.dataset.i), 1); save(); renderSettings();
    } else if (a === 'def-reset') {
      var sid = t.closest('.set-sec').dataset.sec;
      secCfg(t)[setKind] = SECTION_BY_ID[sid][setKind].slice(); save(); renderSettings();
      toast(SECTION_BY_ID[sid].name + ' listesi ilk haline döndü.');
    } else if (a === 'explain-yes') {
      reminderUi.explain = false; enableReminder();
    } else if (a === 'explain-no') {
      reminderUi.explain = false; renderSettings();
    } else if (a === 'test-push') {
      sendTestPush();
    } else if (a === 'open-defter') {
      settingsDlg.close(); setMode('defter');
    } else if (a === 'ics') {
      downloadIcs();
    } else if (a === 'export') {
      exportBackup();
    }
  });

  settingsBody.addEventListener('change', function (e) {
    var t = e.target;
    var a = t.dataset.set;
    if (a === 'snow') {
      state.settings.snow = t.checked; save();
      if (t.checked) { snowAttach(book); document.querySelectorAll('.pager .nav-btn, .pager .today-btn').forEach(function (b) { snowAttach(b); }); }
      else snowClearAll();
    } else if (a === 'visible') {
      secCfg(t).hidden = !t.checked; save(); renderSettings();
    } else if (a === 'def-rename') {
      var v = t.value.trim();
      if (v) { secCfg(t)[setKind][Number(t.dataset.i)] = v; save(); } else renderSettings();
    } else if (a === 'pref-quote' || a === 'pref-morning') {
      updatePrefs(a === 'pref-quote' ? 'quote' : 'morning', t.checked);
    } else if (a === 'reminder') {
      if (t.checked) { t.checked = false; reminderUi.explain = true; renderSettings(); }
      else disableReminder();
    } else if (a === 'import') {
      if (t.files && t.files[0]) importBackup(t.files[0]);
      t.value = '';
    }
  });

  settingsBody.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-set="def-add"]');
    if (!form) return;
    e.preventDefault();
    var input = form.querySelector('input');
    var v = input.value.trim();
    if (!v) return;
    var sid = form.closest('.set-sec').dataset.sec;
    virtualDays = {};
    state.settings.sections[sid][setKind].push(v); save(); renderSettings();
    var ni = settingsBody.querySelector('.set-sec[data-sec="' + sid + '"] .add-item input');
    if (ni) ni.focus();
  });
  settingsBody.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.closest('label.btn')) e.target.querySelector('input').click();
  });

  // ---------------------------------------------------------------------------
  // Yedek indir / yükle
  // ---------------------------------------------------------------------------
  function download(name, content, type) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function exportBackup() {
    writeNow();
    var payload = { app: 'defterim', exportedAt: new Date().toISOString(), data: state };
    download('defterim-yedek-' + todayKey() + '.json', JSON.stringify(payload, null, 2), 'application/json');
    toast('Yedek indirildi. Güvenli bir yere kaydet. 💾');
  }

  function importBackup(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var parsed;
      try { parsed = JSON.parse(reader.result); } catch (e) { toast('Bu dosya okunamadı. Doğru yedek dosyasını seçtiğinden emin ol.'); return; }
      var data = parsed && parsed.app === 'defterim' ? parsed.data : parsed;
      if (!data || typeof data !== 'object' || !data.days) { toast('Bu dosya bir Defterim yedeği gibi görünmüyor.'); return; }
      var n = Object.keys(data.days).length;
      confirmBox('Yedekte ' + n + ' günlük kayıt var. Yüklersen bu cihazdaki defterin yerini alacak. Emin misin? (Önce mevcut defterin yedeği otomatik indirilecek.)', 'Yükle').then(function (ok) {
        if (!ok) return;
        exportBackup();
        state = migrate(data);
        virtualDays = {}; editing = {};
        writeNow(); applyTheme(); renderSettings(); render();
        toast('Yedek yüklendi. Hoş geldin! 📒', { sun: true });
      });
    };
    reader.readAsText(file);
  }

  // ---------------------------------------------------------------------------
  // Takvim (.ics) – her gün 09:00 Türkiye saati
  // ---------------------------------------------------------------------------
  function downloadIcs() {
    var url = location.origin + location.pathname.replace(/index\.html$/, '');
    var start = todayKey().replace(/-/g, '');
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Defterim//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Istanbul', 'BEGIN:STANDARD', 'DTSTART:19700101T000000',
      'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0300', 'TZNAME:+03', 'END:STANDARD', 'END:VTIMEZONE',
      'BEGIN:VEVENT', 'UID:defterim-aksam-hatirlatici@defterim', 'DTSTAMP:' + stamp,
      'DTSTART;TZID=Europe/Istanbul:' + start + 'T090000',
      'DTEND;TZID=Europe/Istanbul:' + start + 'T091000',
      'RRULE:FREQ=DAILY',
      'SUMMARY:☀️ Günün düşünürü',
      'DESCRIPTION:Bugünün sözü ve düşünürü seni bekliyor.\\n' + url,
      'URL:' + url,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Günün düşünürü', 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    download('defterim-hatirlatici.ics', ics, 'text/calendar;charset=utf-8');
    toast('Takvim dosyası indirildi. Açıp takvimine ekleyebilirsin. 📅');
  }

  // ---------------------------------------------------------------------------
  // Bildirimler (Web Push)
  // ---------------------------------------------------------------------------
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }

  function b64ToUint8(b64) {
    var padding = '='.repeat((4 - (b64.length % 4)) % 4);
    var raw = atob((b64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
    var arr = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return arr;
  }

  function setReminderStatus(msg) { reminderUi.status = msg; if (settingsDlg.open) renderSettings(); }

  function api(path, body) {
    return fetch('api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(j.error || ('Sunucu hatası (' + r.status + ')'));
        return j;
      });
    });
  }

  function enableReminder() {
    if (isIOS() && !isStandalone()) {
      reminderUi.explain = true; setReminderStatus('');
      if (!settingsDlg.open) openSettings();
      reminderUi.explain = true; renderSettings();
      return Promise.resolve();
    }
    if (!pushSupported()) {
      setReminderStatus('Bu tarayıcı web bildirimlerini desteklemiyor. “Takvimime ekle” ile hatırlatıcı kurabilirsin.');
      toast('Bu tarayıcı bildirimleri desteklemiyor. Takvim yedeğini deneyebilirsin.');
      return Promise.resolve();
    }
    reminderUi.busy = true; setReminderStatus('Bildirim izni isteniyor…');
    return Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error(perm === 'denied'
        ? 'Bildirim izni kapalı. Tarayıcı ya da telefon ayarlarından bu site için bildirimlere izin verebilirsin.'
        : 'Bildirim izni verilmedi.');
      return Promise.all([navigator.serviceWorker.ready, api('vapid-public-key')]);
    }).then(function (res) {
      var reg = res[0], key = res[1].publicKey;
      if (!key) throw new Error('Sunucuda bildirim anahtarı ayarlanmamış (VAPID_PUBLIC_KEY).');
      return reg.pushManager.getSubscription().then(function (old) {
        return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToUint8(key) });
      });
    }).then(function (sub) {
      return api('subscribe', { subscription: sub.toJSON(), prefs: notifPrefs() });
    }).then(function () {
      state.settings.reminder.enabled = true; state.settings.reminder.inviteDismissed = true; save();
      reminderUi.busy = false; setReminderStatus('Hazır! Sabah 09:00\'da motivasyon sözü, öğlen 12:00\'de günün düşünürü gelecek. ✨');
      toast('Bildirimler açıldı. ✨', { sun: true });
    }).catch(function (err) {
      reminderUi.busy = false;
      setReminderStatus(err.message || 'Hatırlatıcı açılamadı.');
      toast('Hatırlatıcı açılamadı: ' + (err.message || 'bilinmeyen hata'), { ms: 6000 });
    });
  }

  function notifPrefs() { var r = state.settings.reminder; return { morning: r.morning !== false, quote: r.quote !== false, evening: false }; }
  // Öğlen sözü / akşam hatırlatıcısı tercihini sunucudaki kayda yazar.
  function updatePrefs(which, on) {
    var r = state.settings.reminder;
    r[which] = on; save();
    if (!pushSupported()) return;
    reminderUi.busy = true; renderSettings();
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) throw new Error('Bu cihazda bildirim aboneliği bulunamadı. Bildirimleri kapatıp yeniden aç.');
      return api('subscribe', { subscription: sub.toJSON(), prefs: notifPrefs() });
    }).then(function () {
      reminderUi.busy = false;
      setReminderStatus(which === 'quote' ? (on ? 'Günün düşünürü her öğlen 12:00\'de gelecek. ✨' : 'Öğlen bildirimi kapandı.') : (on ? 'Sabah 09:00 motivasyon sözü açık. ☀️' : 'Sabah bildirimi kapandı.'));
    }).catch(function (err) {
      r[which] = !on; save(); reminderUi.busy = false;
      setReminderStatus(err.message || 'Ayar kaydedilemedi.');
    });
  }

  function disableReminder() {
    reminderUi.busy = true; setReminderStatus('Kapatılıyor…');
    var p = pushSupported() ? navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }) : Promise.resolve(null);
    return p.then(function (sub) {
      if (!sub) return;
      return api('unsubscribe', { endpoint: sub.endpoint }).catch(function () {}).then(function () { return sub.unsubscribe(); });
    }).catch(function () {}).then(function () {
      state.settings.reminder.enabled = false; save();
      reminderUi.busy = false; setReminderStatus('Hatırlatıcı kapatıldı.');
    });
  }

  function sendTestPush() {
    if (!pushSupported()) return;
    reminderUi.busy = true; setReminderStatus('Test bildirimi gönderiliyor…');
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) throw new Error('Bu cihazda abonelik bulunamadı. Hatırlatıcıyı kapatıp yeniden aç.');
      return api('test-push', { subscription: sub.toJSON() });
    }).then(function () {
      reminderUi.busy = false; setReminderStatus('Gönderildi! Birkaç saniye içinde bildirim gelmeli.');
    }).catch(function (err) {
      reminderUi.busy = false; setReminderStatus('Gönderilemedi: ' + err.message);
    });
  }

  // ---------------------------------------------------------------------------
  // Günün düşünürü (ana ekran). Eski defter Ayarlar > Eski defterim'den açılır.
  // ---------------------------------------------------------------------------
  var DUS = window.DUSUNURLER || [];
  var felsefeEl = document.getElementById('felsefe');
  var felsefeKey = todayKey();
  var mode = 'felsefe';
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

  // Sunucudaki gununDusunuru() ile aynı hesap: aynı gün, aynı düşünür ve söz.
  function gunun(k) {
    var n = dayNumber(k), L = DUS.length;
    var t = DUS[((n % L) + L) % L];
    return { dusunur: t, soz: t.sozler[Math.floor(n / L) % t.sozler.length] };
  }
  function initials(ad) { return ad.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toLocaleUpperCase('tr-TR'); }

  // Portreler Vikipedi'den gelir; bulunamazsa baş harfli pastel bir daire kalır.
  var PORTRE_KEY = 'defterim-portreler';
  var portreler = {};
  try { portreler = JSON.parse(localStorage.getItem(PORTRE_KEY) || '{}') || {}; } catch (e) { portreler = {}; }
  function portreYukle(t) {
    if (portreler[t.id]) return Promise.resolve(portreler[t.id]);
    if (!window.fetch || location.protocol === 'file:') return Promise.resolve(null);
    return fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(t.wiki))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var src = j && j.thumbnail && j.thumbnail.source;
        if (!src) return null;
        src = src.replace(/\/(\d+)px-/, '/400px-');
        portreler[t.id] = src;
        try { localStorage.setItem(PORTRE_KEY, JSON.stringify(portreler)); } catch (e) {}
        return src;
      }).catch(function () { return null; });
  }

  function felsefeInviteHtml() {
    var r = state.settings.reminder;
    if (r.enabled || r.felsefeInvite) return '';
    var ios = isIOS() && !isStandalone();
    return '<div class="invite card" id="finvite"><span class="moon" aria-hidden="true">☀️</span><div>' +
      '<strong>Her gün iki küçük bildirim ister misin?</strong>' +
      '<p>Sabah 09:00\'da bir motivasyon sözü, öğlen 12:00\'de günün düşünürü.' +
      (ios ? ' iPhone\'da bunun için önce uygulamayı ana ekrana eklemen gerekiyor (Paylaş → Ana Ekrana Ekle).' : ' İstediğin zaman Ayarlar\'dan kapatabilirsin.') + '</p>' +
      '<div class="invite-actions">' + (ios ? '' : '<button class="btn primary" data-f="invite-yes">Aç</button>') +
      '<button class="btn ghost" data-f="invite-no">' + (ios ? 'Tamam' : 'Şimdi değil') + '</button></div></div></div>';
  }

  function renderFelsefe() {
    if (!DUS.length) { felsefeEl.innerHTML = ''; return; }
    var k = felsefeKey, g = gunun(k), t = g.dusunur, d = parseKey(k);
    var isToday = k === todayKey();
    var dateLabel = d.getDate() + ' ' + AYLAR[d.getMonth()] + ', ' + GUNLER[dow(k)];
    var src = portreler[t.id];
    felsefeEl.innerHTML =
      '<div class="f-day">' +
        '<button class="f-nav" data-f="prev" aria-label="Önceki gün">‹</button>' +
        '<div class="f-date"><span>' + (isToday ? 'Bugün' : esc(dateLabel)) + '</span>' + (isToday ? '<small>' + esc(dateLabel) + '</small>' : '<button class="link-btn" data-f="today">Bugüne dön</button>') + '</div>' +
        '<button class="f-nav" data-f="next" aria-label="Sonraki gün">›</button>' +
      '</div>' +
      '<article class="f-card card" data-id="' + t.id + '">' +
        '<div class="f-portre' + (src ? ' has-img' : '') + '" aria-hidden="true"><span>' + esc(initials(t.ad)) + '</span>' +
          (src ? '<img src="' + esc(src) + '" alt="" referrerpolicy="no-referrer">' : '') + '</div>' +
        '<h1 class="f-ad">' + esc(t.ad) + '</h1>' +
        '<p class="f-meta">' + esc(t.yillar) + ' · ' + esc(t.yer) + '</p>' +
        '<span class="f-akim">' + esc(t.akim) + '</span>' +
        '<blockquote class="f-soz"><p>“' + esc(g.soz[0]) + '”</p><cite>' + esc(g.soz[1]) + '</cite></blockquote>' +
      '</article>' +
      '<section class="f-box card"><h2>Kısaca</h2><p>' + esc(t.ozet) + '</p></section>' +
      '<section class="f-box f-bugun card"><h2>Bugün için</h2><p>' + esc(t.bugun) + '</p></section>' +
      felsefeInviteHtml();
    var img = felsefeEl.querySelector('.f-portre img');
    if (img) img.addEventListener('error', function () { delete portreler[t.id]; img.remove(); img.parentNode && img.parentNode.classList.remove('has-img'); });
    if (!src) portreYukle(t).then(function (u) {
      if (!u || felsefeKey !== k) return;
      var box = felsefeEl.querySelector('.f-portre');
      if (!box) return;
      var im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer';
      im.onload = function () { box.appendChild(im); box.classList.add('has-img'); };
      im.src = u;
    });
    felsefeEl.querySelectorAll('.card').forEach(function (c) { snowAttach(c); });
  }

  function setMode(m) {
    mode = m;
    try { sessionStorage.setItem('defterim-mod', m); } catch (e) {}
    document.body.classList.toggle('mode-defter', m === 'defter');
    document.body.classList.toggle('mode-felsefe', m === 'felsefe');
    if (m === 'felsefe') renderFelsefe(); else { render({ enter: true }); }
    window.scrollTo(0, 0);
  }
  function felsefeGo(n) { felsefeKey = addDays(felsefeKey, n); renderFelsefe(); }

  felsefeEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-f]'); if (!b) return;
    var a = b.dataset.f;
    if (a === 'prev') felsefeGo(-1);
    else if (a === 'next') felsefeGo(1);
    else if (a === 'today') { felsefeKey = todayKey(); renderFelsefe(); }
    else if (a === 'invite-yes') { state.settings.reminder.felsefeInvite = true; save(); enableReminder().then(renderFelsefe); }
    else if (a === 'invite-no') { state.settings.reminder.felsefeInvite = true; save(); renderFelsefe(); toast('Tamam! İstersen Ayarlar\'dan açabilirsin.'); }
  });
  // Kaydırarak gün değiştirme (telefonda)
  var fx = null, fy = null;
  felsefeEl.addEventListener('touchstart', function (e) { fx = e.touches[0].clientX; fy = e.touches[0].clientY; }, { passive: true });
  felsefeEl.addEventListener('touchend', function (e) {
    if (fx === null) return;
    var dx = e.changedTouches[0].clientX - fx, dy = e.changedTouches[0].clientY - fy; fx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) felsefeGo(dx < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (mode !== 'felsefe' || settingsDlg.open || /input|textarea/i.test((e.target && e.target.tagName) || '')) return;
    if (e.key === 'ArrowLeft') felsefeGo(-1); else if (e.key === 'ArrowRight') felsefeGo(1);
  });
  document.getElementById('backFelsefe').addEventListener('click', function () { setMode('felsefe'); });

  // ---------------------------------------------------------------------------
  // Service worker (çevrimdışı çalışma ve bildirimler)
  // ---------------------------------------------------------------------------
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('SW kaydı başarısız', e); });
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'go-today') { if (settingsDlg.open) settingsDlg.close(); felsefeKey = todayKey(); setMode('felsefe'); }
    });
  }

  // ---------------------------------------------------------------------------
  // Başlat
  // ---------------------------------------------------------------------------
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  render({ enter: true });
  var startMode = 'felsefe';
  try { if (sessionStorage.getItem('defterim-mod') === 'defter' && !/[?&]bugun=1/.test(location.search)) startMode = 'defter'; } catch (e) {}
  setMode(startMode);
  var coverEl = document.getElementById('cover'); if (coverEl) coverEl.remove();
  document.querySelectorAll('.pager .nav-btn, .pager .today-btn').forEach(function (b) { snowAttach(b); });

  // Test ve hata ayıklama için küçük bir kapı
  window.__defter = {
    get state() { return state; }, summaryText: summaryText, weekStats: weekStats,
    go: function (type, key) { go({ type: type, key: key }); }, streak: streak, migrate: migrate,
    setMode: setMode, gunun: gunun
  };
})();
