'use strict';
// 이 기기 안(IndexedDB)에만 저장하는 저장소. 화면 코드가 쓰는 저장 기능과 같은 모양으로 만든다.
(() => {
  self.GAGYEBU_LOCAL = true;
  const NAME = 'gagyebu', STORE = 'docs', META = 'meta', docs = new Map(), listeners = new Set();
  let conn = null, queued = false, asked = false;
  const bus = 'BroadcastChannel' in self ? new BroadcastChannel(NAME) : null;

  const connect = () => conn || (conn = new Promise((ok, no) => {
    const r = indexedDB.open(NAME, 2);
    r.onupgradeneeded = () => { for (const n of [STORE, META]) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); };
    r.onsuccess = () => {
      r.result.onclose = () => { conn = null; };
      r.result.onversionchange = () => { r.result.close(); conn = null; };
      ok(r.result);
    };
    r.onerror = () => { conn = null; no(r.error); };
  }));
  const once = async (mode, work) => {
    const db = await connect();
    return new Promise((ok, no) => {
      const tx = db.transaction([STORE, META], mode), req = work(tx.objectStore(STORE), tx.objectStore(META));
      tx.oncomplete = () => ok(req && req.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  };
  // 아이폰은 앱이 뒤로 갔다 오면 연결이 끊길 수 있어 한 번 다시 연결한다.
  const run = async (mode, work) => {
    try { return await once(mode, work); } catch (e) {
      if (e && e.name === 'QuotaExceededError') throw { code: 'quota_exceeded' };
      conn = null;
      return once(mode, work);
    }
  };
  const notify = () => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; for (const f of [...listeners]) f(); }, 30);
  };
  const apply = (path, data) => { if (data) docs.set(path, data); else docs.delete(path); notify(); };
  if (bus) bus.onmessage = (e) => { if (e.data && typeof e.data.path === 'string') apply(e.data.path, e.data.data); };
  let onWrite = null;
  // 직접 적은 내용은 '보낼 목록'에도 남긴다. 서버에서 받은 내용은 남기지 않는다.
  const write = async (path, data, remote) => {
    const copy = data ? JSON.parse(JSON.stringify(data)) : null;
    await run('readwrite', (s, m) => {
      if (!remote) m.put(crypto.randomUUID(), 'q:' + path);
      return copy ? s.put(copy, path) : s.delete(path);
    });
    apply(path, copy);
    if (!remote) onWrite?.();
    if (bus) bus.postMessage({ path, data: copy });
    if (!asked) { asked = true; navigator.storage?.persist?.().catch(() => {}); }
  };
  const meta = { fromCache: false, hasPendingWrites: false };
  const snap = (path) => ({ id: path.slice(path.lastIndexOf('/') + 1), exists: docs.has(path), data: () => docs.get(path), metadata: meta });
  const listen = (make, next) => {
    let live = true;
    const f = () => { if (live) next(make()); };
    listeners.add(f);
    setTimeout(f);
    return () => { live = false; listeners.delete(f); };
  };
  const doc = (path) => ({
    set: (d) => write(path, d),
    delete: () => write(path, null),
    get: async () => snap(path),
    onSnapshot: (next) => listen(() => snap(path), next),
  });
  const query = (col, tests) => {
    const make = () => ({
      docs: [...docs.keys()].filter((k) => k.startsWith(col + '/') && !k.slice(col.length + 1).includes('/')
        && tests.every(([f, op, v]) => { const x = docs.get(k)[f]; return op === '>=' ? x >= v : op === '<=' ? x <= v : x === v; })).map(snap),
      metadata: meta,
    });
    return { where: (...t) => query(col, [...tests, t]), get: async () => make(), onSnapshot: (next) => listen(make, next), doc: (id) => doc(col + '/' + id) };
  };
  const db = { doc, collection: (c) => query(c, []) };

  const loaded = (async () => {
    const keys = await run('readonly', (s) => s.getAllKeys()), vals = await run('readonly', (s) => s.getAll());
    keys.forEach((k, i) => docs.set(k, vals[i]));
    return db;
  })();

  const save = async ({ filename, data }) => {
    const csv = filename.endsWith('.csv'), types = csv ? [['text/csv', filename]] : [['application/json', filename], ['text/plain', filename.replace(/\.json$/, '.txt')]];
    if (navigator.maxTouchPoints > 0 && navigator.canShare) {
      for (const [type, name] of types) {
        const files = [new File([data], name, { type })];
        if (navigator.canShare({ files })) { await navigator.share({ files }); return; }
      }
    }
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([data], { type: types[0][0] }));
    a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  const caps = { db: () => loaded, user: async () => ({ id: async () => 'me' }), downloads: async () => ({ save }) };
  self.GAGYEBU_STORE = { run, docs, write, notify, loaded: () => loaded, wrote: (f) => { onWrite = f; } };
  self.claude = { use: async (n) => (caps[n] ? caps[n]() : null) };
  if ('serviceWorker' in navigator && self.isSecureContext) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('오프라인 준비 실패', e));
})();
