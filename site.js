(function() {
  var rootHtml = document.documentElement;

  function setTheme(mode) {
    var next = (mode === 'dark') ? 'dark' : 'light';
    rootHtml.setAttribute('data-theme', next);
    document.querySelectorAll('.js-theme-toggle').forEach(function(btn) {
      btn.textContent = (next === 'dark') ? 'Theme: Dark' : 'Theme: Light';
    });
  }

  document.querySelectorAll('.js-theme-toggle').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var cur = rootHtml.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      setTheme(cur === 'dark' ? 'light' : 'dark');
    });
  });

  function filterRole(role) {
    document.querySelectorAll('.js-priority-row').forEach(function(row) {
      var r = row.getAttribute('data-role');
      row.hidden = !(role === 'All' || r === role);
    });
    document.querySelectorAll('.js-role-filter').forEach(function(btn) {
      btn.classList.toggle('active', btn.getAttribute('data-role') === role);
    });
  }

  document.querySelectorAll('.js-role-filter').forEach(function(btn) {
    btn.addEventListener('click', function() {
      filterRole(btn.getAttribute('data-role') || 'All');
    });
  });

  function updateScores() {
    var boxes = document.querySelectorAll('.js-check');
    var total = boxes.length || 1;
    var done = 0;
    var gTotal = { hndl: 0, auth: 0, base: 0 };
    var gDone = { hndl: 0, auth: 0, base: 0 };

    boxes.forEach(function(b) {
      var g = b.getAttribute('data-group') || 'base';
      gTotal[g] = (gTotal[g] || 0) + 1;
      var row = b.closest('.check-row');
      if (b.checked) {
        done++;
        gDone[g] = (gDone[g] || 0) + 1;
        if (row) row.classList.add('done');
      } else {
        if (row) row.classList.remove('done');
      }
    });

    var pct = Math.round((done / total) * 100) + '%';
    document.querySelectorAll('.js-pct').forEach(function(el) { el.textContent = pct; });
    var cnt = document.getElementById('js-done-count');
    if (cnt) cnt.textContent = String(done);
    var hEl = document.getElementById('js-hndl-score');
    if (hEl) hEl.textContent = Math.round((gDone.hndl / (gTotal.hndl || 1)) * 100) + '%';
    var aEl = document.getElementById('js-auth-score');
    if (aEl) aEl.textContent = Math.round((gDone.auth / (gTotal.auth || 1)) * 100) + '%';
  }

  document.querySelectorAll('.js-check').forEach(function(b) {
    b.addEventListener('change', updateScores);
  });

  var btnP0 = document.getElementById('js-mark-p0');
  if (btnP0) {
    btnP0.addEventListener('click', function() {
      document.querySelectorAll('.js-check').forEach(function(b, i) {
        b.checked = (i < 6 || i === 9);
      });
      updateScores();
    });
  }

  var btnReset = document.getElementById('js-reset-all');
  if (btnReset) {
    btnReset.addEventListener('click', function() {
      document.querySelectorAll('.js-check').forEach(function(b) { b.checked = false; });
      updateScores();
    });
  }

  function showSystem(sys) {
    document.querySelectorAll('.js-sys-btn').forEach(function(b) {
      b.classList.toggle('active', b.getAttribute('data-sys') === sys);
    });
    document.querySelectorAll('.js-sys-view').forEach(function(v) {
      v.hidden = v.getAttribute('data-sys-view') !== sys;
    });
  }

  document.querySelectorAll('.js-sys-btn').forEach(function(b) {
    b.addEventListener('click', function() {
      showSystem(b.getAttribute('data-sys') || 'tls');
    });
  });

  document.querySelectorAll('.js-open-sys').forEach(function(a) {
    a.addEventListener('click', function() {
      var s = a.getAttribute('data-sys');
      if (s) showSystem(s);
    });
  });

  function showVector(vec) {
    document.querySelectorAll('.js-vec-btn').forEach(function(b) {
      b.classList.toggle('active', b.getAttribute('data-vec') === vec);
    });
    document.querySelectorAll('.js-vec-view').forEach(function(v) {
      v.hidden = v.getAttribute('data-vec-view') !== vec;
    });
  }

  document.querySelectorAll('.js-vec-btn').forEach(function(b) {
    b.addEventListener('click', function() {
      showVector(b.getAttribute('data-vec') || 'ecdh');
    });
  });

  document.querySelectorAll('.js-copy').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var box = btn.closest('.code-surface');
      var pre = box ? box.querySelector('.code-pre') : null;
      var txt = pre ? pre.textContent : '';
      var prev = btn.textContent;
      if (navigator.clipboard && txt) {
        navigator.clipboard.writeText(txt).catch(function() {});
      }
      btn.textContent = 'Copied';
      setTimeout(function() { btn.textContent = prev; }, 1400);
    });
  });

  document.addEventListener('obvious-controls', function(e) {
    var v = (e && e.detail && e.detail.values) ? e.detail.values : {};
    if (v.theme) setTheme(String(v.theme));
    if (v['role-filter']) filterRole(String(v['role-filter']));
    if (v['system-tab']) showSystem(String(v['system-tab']));
    if (v['compromise-scenario']) showVector(String(v['compromise-scenario']));
  });

  document.addEventListener('obvious-state', function(e) {
    if (!e || !e.detail) return;
    if (e.detail.key === 'theme') setTheme(String(e.detail.value));
    if (e.detail.key === 'role-filter') filterRole(String(e.detail.value));
    if (e.detail.key === 'system-tab') showSystem(String(e.detail.value));
    if (e.detail.key === 'compromise-scenario') showVector(String(e.detail.value));
  });

  setTheme('light');
  updateScores();
  document.dispatchEvent(new Event('obvious-controls-ready'));
})();

/* --- pq.info persistence (theme + checklist state across pages) --- */
(function () {
  function persist() {
    var boxes = document.querySelectorAll('.js-check');
    if (!boxes.length) return;
    var state = {};
    boxes.forEach(function (b, i) { state[i] = b.checked; });
    try { localStorage.setItem('pq-checklist', JSON.stringify(state)); } catch (e) {}
  }
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('pq-checklist') || 'null'); } catch (e) {}
  if (saved) {
    var boxes = document.querySelectorAll('.js-check');
    var touched = false;
    boxes.forEach(function (b, i) {
      if (typeof saved[i] === 'boolean' && b.checked !== saved[i]) { b.checked = saved[i]; touched = true; }
    });
    if (touched) boxes.forEach(function (b) { b.dispatchEvent(new Event('change')); });
  }
  document.querySelectorAll('.js-check').forEach(function (b) {
    b.addEventListener('change', persist);
  });
  ['js-mark-p0', 'js-reset-all'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', persist);
  });
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('pq-theme'); } catch (e) {}
  if (savedTheme === 'dark' || savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.querySelectorAll('.js-theme-toggle').forEach(function (btn) {
      btn.textContent = savedTheme === 'dark' ? 'Theme: Dark' : 'Theme: Light';
    });
  }
  document.querySelectorAll('.js-theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      try { localStorage.setItem('pq-theme', document.documentElement.getAttribute('data-theme')); } catch (e) {}
    });
  });
})();
