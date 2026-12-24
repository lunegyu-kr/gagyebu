'use strict';
// 폰과 PC의 기록을 내 Firebase 프로젝트와 맞춘다. 외부 라이브러리 없이 공식 REST 주소만 쓴다.
(() => {
  const C = self.GAGYEBU_FB, box = document.getElementById('sy');
  if (!C?.key || !C?.project || !box) return;
  const DB = self.GAGYEBU_STORE, ROOT = 'data/users/me/', AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', TOKEN = 'https://securetoken.googleapis.com/v1/token', FS = 'https://firestore.googleapis.com/v1/';
  const base = `projects/${C.project}/databases/(default)/documents`;
  let auth = null, idToken = '', expires = 0, state = '', last = 0, timer = 0, running = null, again = false, confirmOut = false;

  // ── 이 기기의 작은 저장 칸
  const getMeta = (k) => DB.run('readonly', (s, m) => m.get(k));
  const setMeta = (k, v) => DB.run('readwrite', (s, m) => (v == null ? m.delete(k) : m.put(v, k)));
  const queue = async () => {
    const range = IDBKeyRange.bound('q:', 'q:\uffff');
    const ks = await DB.run('readonly', (s, m) => m.getAllKeys(range)), vs = await DB.run('readonly', (s, m) => m.getAll(range));
    return ks.map((k, i) => [k.slice(2), vs[i]]);
  };
  const toId = (p) => (p === ROOT + 'settings' ? 'settings' : p.startsWith(ROOT + 'lists/entries/') ? 'e_' + p.slice((ROOT + 'lists/entries/').length) : null);
  const toPath = (id) => (id === 'settings' ? ROOT + 'settings' : /^e_[\w-]{1,120}$/.test(id) ? ROOT + 'lists/entries/' + id.slice(2) : null);

  // ── 서버 요청
  const call = async (url, body, headers = {}) => {
    const form = typeof body === 'string', ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(url, { method: 'POST', signal: ctl.signal, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json', ...headers }, body: form ? body : JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw { http: r.status, code: String((Array.isArray(j) ? j[0] : j)?.error?.message || (Array.isArray(j) ? j[0] : j)?.error?.status || '') };
      return j;
    } finally { clearTimeout(t); }
  };
  const keepAuth = async () => { try { if (auth.keep) { await setMeta('auth', auth); sessionStorage.removeItem('gagyebu-auth'); } else { await setMeta('auth', null); sessionStorage.setItem('gagyebu-auth', JSON.stringify(auth)); } } catch { /* 저장 못 하면 다음에 다시 로그인한다 */ } };
  const token = async () => {
    if (idToken && Date.now() < expires) return idToken;
    const j = await call(`${TOKEN}?key=${C.key}`, `grant_type=refresh_token&refresh_token=${encodeURIComponent(auth.refresh)}`);
    if (j.user_id !== auth.uid) throw { http: 401, code: 'USER_MISMATCH' };
    idToken = j.id_token; expires = Date.now() + (Number(j.expires_in) - 120) * 1000;
    if (j.refresh_token && j.refresh_token !== auth.refresh) { auth.refresh = j.refresh_token; await keepAuth(); }
    return idToken;
  };
  const store = async (path, body) => {
    for (let n = 0; ; n++) {
      try { return await call(FS + path, body, { Authorization: 'Bearer ' + await token() }); } catch (e) { if (e.http === 401 && !n) { idToken = ''; continue; } throw e; }
    }
  };

  const push = async () => {
    for (let n = 0; n < 60; n++) {
      const q = (await queue()).slice(0, 200);
      if (!q.length) return;
      const writes = q.filter(([p]) => toId(p)).map(([p]) => ({ update: { name: `${base}/users/${auth.uid}/docs/${toId(p)}`, fields: { j: DB.docs.has(p) ? { stringValue: JSON.stringify(DB.docs.get(p)) } : { nullValue: null } } }, updateTransforms: [{ fieldPath: 'u', setToServerValue: 'REQUEST_TIME' }] }));
      if (writes.length) await store(`${base}:commit`, { writes });
      // 보내는 사이에 또 고친 것은 목록에 남긴다.
      for (const [p, v] of q) if (await getMeta('q:' + p) === v) await setMeta('q:' + p, null);
    }
  };
  // 시간순으로 바뀐 것만 받는다. 거의 동시에 쓴 기록을 놓치지 않게 새 것이 있으면 다음 번에 조금 겹쳐 한 번 더 받는다.
  const norm = (t) => { const [a, b = ''] = t.replace('Z', '').split('.'); return a + '.' + b.padEnd(9, '0'); };
  const pull = async (seen) => {
    let cur = await getMeta('cursor') || { t: '', loose: false }, from = cur.t && cur.loose ? new Date(Date.parse(cur.t) - 5000).toISOString() : cur.t, news = 0;
    for (let n = 0; n < 60; n++) {
      const rows = await store(`${base}/users/${auth.uid}:runQuery`, { structuredQuery: { from: [{ collectionId: 'docs' }], ...(from ? { where: { fieldFilter: { field: { fieldPath: 'u' }, op: 'GREATER_THAN', value: { timestampValue: from } } } } : {}), orderBy: [{ field: { fieldPath: 'u' }, direction: 'ASCENDING' }, { field: { fieldPath: '__name__' }, direction: 'ASCENDING' }], limit: 1000, offset: n * 1000 } });
      const got = rows.filter((r) => r.document), wait = new Set((await queue()).map((x) => x[0]));
      for (const { document: d } of got) {
        const t = d.fields?.u?.timestampValue || '', p = toPath(d.name.slice(d.name.lastIndexOf('/') + 1));
        if (p && seen) seen.add(p);
        if (t && (!cur.t || norm(t) > norm(cur.t))) { cur = { t, loose: true }; news++; }
        if (!p || wait.has(p)) continue;
        const raw = d.fields?.j?.stringValue;
        let v = null;
        if (raw != null) { try { v = JSON.parse(raw); } catch { continue; } if (!v || typeof v !== 'object' || Array.isArray(v)) continue; }
        if (JSON.stringify(DB.docs.get(p) ?? null) !== JSON.stringify(v)) await DB.write(p, v, true);
      }
      if (got.length < 1000) break;
    }
    if (!news) cur.loose = false;
    await setMeta('cursor', cur);
  };
  // 처음 연결할 때: 서버 내용을 받고, 이 기기에만 있던 기록은 서버로 보낸다. 설정은 양쪽을 합친다.
  const join = async () => {
    const SET = ROOT + 'settings', old = await getMeta('old') || DB.docs.get(SET) || null, seen = new Set();
    // 중간에 끊겨도 이 기기의 설정을 잃지 않도록 먼저 따로 적어 둔다.
    await setMeta('old', old); await setMeta('cursor', null); await setMeta('q:' + SET, null);
    await pull(seen);
    const cloud = seen.has(SET) ? DB.docs.get(SET) : null;
    if (old) {
      const by = (a, b, k) => [...(a || []), ...(b || []).filter((x) => !(a || []).some((y) => k(x) === k(y)))], id = (x) => x?.id, cat = (x) => x?.cat, same = (x) => x;
      await DB.write(SET, cloud ? { ...old, ...cloud, budget: cloud.budget || old.budget, main: cloud.main || old.main, cats: by(cloud.cats, old.cats, same), done: by(cloud.done, old.done, same), ...Object.fromEntries(['cards', 'accts', 'goals', 'quick', 'rec'].map((k) => [k, by(cloud[k], old[k], id)])), ...Object.fromEntries(['limits', 'subs'].map((k) => [k, by(cloud[k], old[k], cat)])) } : old);
    }
    const only = [...DB.docs.keys()].filter((p) => p !== SET && toId(p) && !seen.has(p));
    if (only.length) await DB.run('readwrite', (s, m) => { let r; for (const p of only) r = m.put(crypto.randomUUID(), 'q:' + p); return r; });
    await setMeta('joined', auth.uid); await setMeta('old', null);
  };

  const why = (e) => {
    const c = e?.code || '';
    if (/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL|MISSING_PASSWORD/.test(c)) return '이메일 또는 비밀번호가 맞지 않아요.';
    if (/TOO_MANY/.test(c)) return '여러 번 틀려서 잠시 막혔어요. 몇 분 뒤에 다시 해 주세요.';
    if (/USER_DISABLED/.test(c)) return '이 계정은 사용할 수 없어요.';
    if (/TOKEN_EXPIRED|INVALID_REFRESH|USER_NOT_FOUND|USER_MISMATCH/.test(c)) return '다시 로그인해 주세요.';
    if (e?.http === 403) return '서버가 허용하지 않은 계정이에요.';
    if (e?.http === 429) return '오늘 쓸 수 있는 무료 사용량을 넘었어요. 기록은 이 기기에 남아 있고 내일 이어서 맞춰요.';
    return '인터넷에 연결되면 자동으로 맞춰요. 기록은 이 기기에 남아 있어요.';
  };
  const sync = () => {
    if (!auth) return Promise.resolve();
    if (running) { again = true; return running; }
    running = (async () => {
      try {
        state = 'busy'; draw();
        if (await getMeta('joined') !== auth.uid) await join();
        await pull(); await push();
        state = 'ok'; last = Date.now();
      } catch (e) {
        state = why(e);
        if (state === '다시 로그인해 주세요.') { auth = null; idToken = ''; await setMeta('auth', null); try { sessionStorage.removeItem('gagyebu-auth'); } catch { /* 이미 없음 */ } }
      } finally {
        running = null; draw();
        if (again) { again = false; soon(); }
      }
    })();
    return running;
  };
  const soon = () => { clearTimeout(timer); timer = setTimeout(sync, 1200); };

  // ── 화면
  const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p)) if (a in e) e[a] = v; else e.setAttribute(a, v); e.append(...k.filter(Boolean)); return e; };
  let drawn = '';
  async function draw() {
    self.GAGYEBU_SYNCED = Boolean(auth);
    const wait = (await queue()).length, mode = auth ? (confirmOut ? 'out' : 'in') : 'login';
    document.getElementById('priv').textContent = auth ? '기록은 이 기기와 내 Firebase 서버에 저장되고, 로그인한 사람만 볼 수 있어요. 가끔 백업 파일도 저장해 두면 더 안전해요.' : '로그인하지 않으면 기록은 이 기기 안에만 저장돼요.';
    const msg = auth ? (state === 'busy' ? '맞추는 중이에요.' : state === 'ok' ? (wait ? `보낼 기록이 ${wait}건 있어요.` : `모두 맞췄어요. 마지막 확인 ${new Date(last).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}`) : state) : '';
    if (mode === drawn && mode === 'in') { document.getElementById('syM').textContent = msg; return; }
    if (mode === drawn) return; // 입력 중인 로그인 칸은 다시 그리지 않는다.
    drawn = mode;
    box.hidden = false;
    if (mode === 'login') {
      const em = el('input', { id: 'syE', type: 'email', autocomplete: 'username', maxLength: 120, autocapitalize: 'none' }), pw = el('input', { id: 'syP', type: 'password', autocomplete: 'current-password', maxLength: 120 }), keep = el('input', { id: 'syK', type: 'checkbox', checked: Boolean(navigator.standalone) || matchMedia('(display-mode: standalone)').matches }), err = el('p', { id: 'syR', role: 'alert', hidden: true, style: 'color:var(--bad);font-weight:600;font-size:15px' }, state && !['ok', 'busy'].includes(state) ? state : ''), go = el('button', { className: 'pri', style: 'min-height:52px' }, '로그인');
      err.hidden = !err.textContent;
      const f = el('form', { noValidate: true, style: 'display:grid;gap:14px' }, el('label', {}, '이메일', em), el('label', {}, '비밀번호', pw), el('label', { className: 'ck' }, keep, '이 기기에서 로그인 유지'), el('p', { className: 'mut' }, '회사 PC처럼 같이 쓰는 기기에서는 켜지 마세요. 끄면 창을 닫은 뒤 이 기기에서 기록도 지워져요.'), err, go,
        el('button', { type: 'button', className: 'sec', onclick: async () => { err.hidden = false; if (!em.value.trim()) { err.textContent = '이메일을 먼저 적어 주세요.'; return; } try { await call(`${AUTH}sendOobCode?key=${C.key}`, { requestType: 'PASSWORD_RESET', email: em.value.trim() }, { 'X-Firebase-Locale': 'ko' }); err.textContent = '가입된 이메일이라면 비밀번호를 다시 정하는 메일을 보냈어요.'; } catch (e) { err.textContent = e.http ? why(e) : '인터넷 연결을 확인해 주세요.'; } } }, '비밀번호를 잊었어요'));
      f.onsubmit = async (e) => {
        e.preventDefault();
        if (go.disabled) return;
        go.disabled = true; go.textContent = '확인하는 중'; err.hidden = true;
        try {
          const j = await call(`${AUTH}signInWithPassword?key=${C.key}`, { email: em.value.trim(), password: pw.value, returnSecureToken: true });
          pw.value = '';
          auth = { uid: j.localId, email: j.email, refresh: j.refreshToken, keep: keep.checked };
          idToken = j.idToken; expires = Date.now() + (Number(j.expiresIn) - 120) * 1000;
          await keepAuth(); await setMeta('temp', keep.checked ? null : true);
          state = 'busy'; await draw(); await sync();
        } catch (x) { err.hidden = false; err.textContent = x.http ? why(x) : '인터넷 연결을 확인해 주세요.'; go.disabled = false; go.textContent = '로그인'; }
      };
      box.replaceChildren(el('h2', {}, '폰과 PC 함께 쓰기'), el('p', { className: 'mut' }, '로그인하면 어느 기기에서 적어도 같은 가계부가 보여요.'), f);
    } else if (mode === 'in') {
      box.replaceChildren(el('h2', {}, '폰과 PC 함께 쓰기'), el('p', { style: 'font-weight:600;overflow-wrap:anywhere' }, auth.email), el('p', { id: 'syM', className: 'mut', role: 'status' }, msg), el('div', { className: 'act' }, el('button', { type: 'button', className: 'sec', onclick: sync }, '지금 맞추기'), el('button', { type: 'button', className: 'sec', onclick: () => { confirmOut = true; draw(); } }, '로그아웃')));
    } else {
      const out = async (wipe) => {
        await sync();
        if (wipe && (await queue()).length) { confirmOut = false; drawn = ''; state = '아직 못 보낸 기록이 있어 지우지 않았어요. 인터넷을 확인하고 다시 해 주세요.'; draw(); return; }
        auth = null; idToken = ''; confirmOut = false; state = '';
        try { sessionStorage.removeItem('gagyebu-auth'); } catch { /* 이미 없음 */ }
        await setMeta('auth', null); await setMeta('temp', null);
        if (wipe) await clear();
        draw();
      };
      box.replaceChildren(el('h2', {}, '로그아웃할까요?'), el('p', { className: 'mut' }, '서버에 있는 기록은 그대로 남아요. 같이 쓰는 기기라면 이 기기의 기록도 지우세요.'), el('div', { className: 'act' }, el('button', { type: 'button', className: 'pri', onclick: () => out(true) }, '기록도 지우기'), el('button', { type: 'button', className: 'sec', onclick: () => out(false) }, '기록은 남기기'), el('button', { type: 'button', className: 'sec', onclick: () => { confirmOut = false; draw(); } }, '취소')));
    }
  }
  const clear = async () => { await DB.run('readwrite', (s, m) => { s.clear(); return m.clear(); }); DB.docs.clear(); DB.notify(); };

  (async () => {
    await DB.loaded();
    let ses = null;
    try { ses = JSON.parse(sessionStorage.getItem('gagyebu-auth') || 'null'); } catch { /* 없음 */ }
    auth = await getMeta('auth') || ses || null;
    // 로그인 유지를 끈 기기에서 창을 새로 열면, 다 보낸 기록은 지운다.
    if (!auth && await getMeta('temp') && !(await queue()).length) await clear();
    DB.wrote(() => { if (auth) soon(); });
    await draw(); sync();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
    addEventListener('online', sync);
    setInterval(() => { if (!document.hidden) sync(); }, 45000);
  })().catch(() => { box.hidden = true; });
})();
