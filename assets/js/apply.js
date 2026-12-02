// Shared logic for every application page.
// A page needs: <form id="app" data-action="GOOGLE_FORM_formResponse_URL" data-key="draft-key" data-prefix="CW">
// with .part sections, inputs named entry.NNN, and a #thanks section.
(function () {
  const form = document.getElementById('app');
  if (!form) return;
  const parts = [...form.querySelectorAll('.part')];
  const steps = [...document.querySelectorAll('.progress li')];
  const intro = document.getElementById('intro');
  const progress = document.querySelector('.progress');
  const thanks = document.getElementById('thanks');
  const savedNote = form.querySelectorAll('.saved');
  const KEY = 'wpb-apply-' + (form.dataset.key || 'default');
  let current = 0;
  // Admin preview: add ?preview to the address to click through every part
  // without answering. Sending is switched off so nothing reaches the responses.
  const preview = new URLSearchParams(location.search).has('preview');
  if (preview) {
    const b = document.createElement('p');
    b.className = 'preview-banner';
    b.textContent = 'Preview mode: you can move through every part without answering. Sending is off.';
    document.body.prepend(b);
  }

  // ---- drafts: answers stay on this device until submitted ----
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } },
    clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  const fields = () => [...form.querySelectorAll('input[name^="entry."],textarea[name^="entry."]')].filter(f => f.type !== 'hidden');
  const draft = store.get();
  fields().forEach(f => { if (draft[f.name]) f.value = draft[f.name]; });
  let t;
  form.addEventListener('input', e => {
    const q = e.target.closest('.q'); if (q) q.classList.remove('err');
    updateCounter(e.target);
    clearTimeout(t);
    t = setTimeout(() => {
      const v = {}; fields().forEach(f => { if (f.value) v[f.name] = f.value; });
      if (store.set(v)) savedNote.forEach(s => s.textContent = 'Saved on this device');
    }, 400);
  });

  // ---- character counters ----
  function updateCounter(f) {
    const c = f && f.dataset.max && document.getElementById(f.id + '-count');
    if (c) c.textContent = f.value.length + ' / ' + f.dataset.max;
  }
  form.querySelectorAll('[data-max]').forEach(updateCounter);

  // ---- steps ----
  function show(i) {
    parts.forEach((p, k) => p.classList.toggle('on', k === i));
    steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); });
    current = i;
    if (steps[i]) try { steps[i].scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {}
    const h = parts[i].querySelector('h2');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function valid(part) {
    if (preview) return true;
    let ok = true, first = null;
    part.querySelectorAll('.q').forEach(q => {
      const f = q.querySelector('input,textarea');
      if (!f) return;
      const bad = (f.required && !f.value.trim()) || (f.type === 'email' && f.value && !/^\S+@\S+\.\S+$/.test(f.value)) ||
        (f.dataset.max && f.value.length > +f.dataset.max);
      q.classList.toggle('err', bad);
      if (bad) { ok = false; first = first || f; }
    });
    if (first) first.focus();
    return ok;
  }

  document.getElementById('start')?.addEventListener('click', () => {
    intro.hidden = true; progress.hidden = false; form.hidden = false; show(0);
  });
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return;
    e.preventDefault();
    const dir = b.dataset.go;
    if (dir === 'next') { if (valid(parts[current])) show(current + 1); }
    if (dir === 'back') show(current - 1);
  });

  // ---- submit to Google Form ----
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (preview) { const s = form.querySelector('.send-err'); s.textContent = 'Preview mode: sending is off. Open the page without ?preview to apply for real.'; s.style.display = 'block'; return; }
    if (!valid(parts[current])) return;
    const btn = form.querySelector('button[type=submit]');
    const err = form.querySelector('.send-err');
    btn.disabled = true; btn.textContent = 'Sending…'; err.style.display = 'none';
    const body = new URLSearchParams();
    form.querySelectorAll('[name^="entry."]').forEach(f => body.append(f.name, f.value));
    try {
      await fetch(form.dataset.action, { method: 'POST', mode: 'no-cors', body });
      store.clear();
      const name = (form.querySelector('[data-first-name]')?.value || '').trim().split(/\s+/)[0];
      thanks.querySelectorAll('[data-name]').forEach(n => n.textContent = name || 'friend');
      thanks.querySelectorAll('[data-no]').forEach(n => n.textContent = (form.dataset.prefix || 'AP') + '-' + String(Date.now()).slice(-5));
      thanks.querySelectorAll('[data-date]').forEach(n => n.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
      form.hidden = true; progress.hidden = true; thanks.classList.add('on');
      window.scrollTo(0, 0);
      thanks.querySelector('h2')?.focus({ preventScroll: true });
    } catch (x) {
      btn.disabled = false; btn.textContent = 'Send my application';
      err.style.display = 'block';
    }
  });
})();
