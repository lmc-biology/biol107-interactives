/* Autosave for the BIOL 107 interactives.
   Load in <head> before the page's own script. It makes Math.random repeatable from a saved
   seed and records each button press and form change. When the page reopens in the same
   browser, it replays those steps, so the student lands exactly where they left off
   (same rolls, same run code). Nothing leaves the device. */
(function () {
  var VER = document.querySelector('meta[name="autosave-version"]');
  var KEY = 'biol107:' + (location.pathname.split('/').pop() || 'index') + ':' + (VER ? VER.getAttribute('content') : 'v1');
  var SKIP = { copy: 1, checkbtn: 1, checkin: 1, copytext: 1, 'as-reset': 1 };
  var store = null;
  try { store = window.localStorage; store.setItem(KEY + ':t', '1'); store.removeItem(KEY + ':t'); } catch (e) { store = null; }
  var st = null;
  try { st = store && JSON.parse(store.getItem(KEY)); } catch (e) { st = null; }
  if (!st || typeof st.r !== 'number' || !Array.isArray(st.log)) st = { r: (Math.random() * 4294967296) >>> 0, log: [] };
  var a = st.r;
  Math.random = function () {
    a = (a + 0x6D2B79F5) >>> 0; var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  var replaying = false, timer = null;
  function save() {
    if (!store) return;
    clearTimeout(timer);
    timer = setTimeout(function () { try { store.setItem(KEY, JSON.stringify(st)); } catch (e) {} }, 0);
  }
  function keyOf(el) {
    if (el.id) return { id: el.id };
    if (el.getAttribute && el.getAttribute('data-res')) return { res: el.getAttribute('data-res') };
    if (el.name) return { name: el.name, value: el.value };
    return null;
  }
  function find(k) {
    if (k.id) return document.getElementById(k.id);
    if (k.res) return document.querySelector('[data-res="' + k.res.replace(/"/g, '\\"') + '"]');
    if (k.name) {
      var all = document.getElementsByName(k.name);
      for (var i = 0; i < all.length; i++) if (all[i].value === k.value) return all[i];
    }
    return null;
  }
  function same(x, y) { return x && y && x.id === y.id && x.res === y.res && x.name === y.name && x.value === y.value; }

  document.addEventListener('click', function (e) {
    if (replaying) return;
    var b = e.target.closest && e.target.closest('button');
    if (!b || b.disabled || (b.id && SKIP[b.id])) return;
    var k = keyOf(b); if (!k) return;
    st.log.push({ c: k }); save();
  }, true);
  function onField(e) {
    if (replaying) return;
    var el = e.target;
    if (!el || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.readOnly || (el.id && SKIP[el.id])) return;
    var k = keyOf(el); if (!k) return;
    var entry = { f: k, v: el.value, on: (el.type === 'radio' || el.type === 'checkbox') ? el.checked : undefined };
    var last = st.log[st.log.length - 1];
    if (last && last.f && same(last.f, k) && el.type !== 'radio' && el.type !== 'checkbox') st.log[st.log.length - 1] = entry;
    else st.log.push(entry);
    save();
  }
  document.addEventListener('input', onField, true);
  document.addEventListener('change', onField, true);

  document.addEventListener('DOMContentLoaded', function () {
    var restored = 0;
    if (st.log.length) {
      replaying = true;
      st.log.forEach(function (s) {
        try {
          if (s.c) {
            var b = find(s.c); if (b && !b.disabled) { b.click(); restored++; }
          } else if (s.f) {
            var el = find(s.f); if (!el) return;
            if (s.on !== undefined) el.checked = s.on; else el.value = s.v;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            restored++;
          }
        } catch (e) {}
      });
      replaying = false;
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      window.scrollTo(0, 0);
    }
    save();
    // notice + start-over control under the page title
    var h1 = document.querySelector('h1'); if (!h1) return;
    var box = document.createElement('div');
    box.className = 'row';
    box.setAttribute('style', 'margin: 0 0 1em; font-size: 0.95em;');
    var msg = document.createElement('span');
    msg.id = 'as-msg';
    msg.textContent = !store
      ? 'This browser is blocking saving, so finish in one sitting or copy your results before you close the page.'
      : (restored ? 'Welcome back. Your earlier work in this browser was restored. ' : 'Your progress saves automatically in this browser on this device. ');
    box.appendChild(msg);
    if (store) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'as-reset'; btn.className = 'secondary';
      btn.textContent = 'Start over';
      var armed = false;
      btn.addEventListener('click', function () {
        if (!armed) { armed = true; btn.textContent = 'Click again to erase your work and start over'; return; }
        clearTimeout(timer);
        try { store.removeItem(KEY); } catch (e) {}
        store = null;
        location.reload();
      });
      btn.addEventListener('blur', function () { armed = false; btn.textContent = 'Start over'; });
      box.appendChild(btn);
    }
    h1.insertAdjacentElement('afterend', box);
  });
})();
