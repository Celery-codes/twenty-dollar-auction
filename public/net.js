// Live rooms over WebSocket. Same small interface the game already uses: join(code) -> {presence, onPeers, leave}.
window.WEB = true;
{
const me = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => (x % 36).toString(36)).join('');
function join(name) {
  const code = name.replace('game-', '');
  return new Promise((ok, no) => {
    let P = {}, others = new Map, hs = [], ws, dead = false, tries = 0, opened = false, beat, seenAt = 0;
    const list = () => [{ peer: me, sameTab: true, presence: P }, ...[...others].map(([peer, presence]) => ({ peer, sameTab: false, presence }))];
    const fire = (j = [], u = [], l = []) => hs.forEach(h => h({ peers: list(), joined: j, updated: u, left: l }));
    const say = () => { if (ws?.readyState === 1) ws.send(JSON.stringify(P)); };
    const api = {
      async presence(p) { P = { ...P, ...p }; for (const k in P) if (P[k] === null) delete P[k]; say(); fire([], [1]); },
      onPeers(h) { hs.push(h); setTimeout(() => h({ peers: list(), joined: [1], updated: [], left: [] })); return () => { hs = hs.filter(x => x !== h); }; },
      async leave() { dead = true; clearInterval(beat); ws?.close(1000); }
    };
    function open() {
      if (dead) return;
      const s = ws = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/api/room/${code}?p=${me}`);
      s.onopen = () => { seenAt = Date.now(); tries = 0; say(); if (!opened) { opened = true; ok(api); } };
      s.onmessage = e => {
        seenAt = Date.now(); if (e.data === 'pong') return;
        const m = JSON.parse(e.data);
        if (m.q) say();
        else if (m.bye) { others.delete(m.bye); fire([], [], [1]); }
        else if (m.p) { const isNew = !others.has(m.p); others.set(m.p, m.d); fire(isNew ? [1] : [], [1]); }
      };
      s.onclose = () => {
        if (dead || s !== ws) return;
        if (!opened) { dead = true; return no(Error('closed')); }
        setTimeout(open, Math.min(8000, 400 * 2 ** tries++));
      };
    }
    beat = setInterval(() => { if (ws?.readyState === 1) { if (Date.now() - seenAt > 50000) ws.close(); else ws.send('ping'); } }, 20000);
    addEventListener('online', () => { if (ws?.readyState > 1) open(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !dead && opened && ws?.readyState > 1) { tries = 0; open(); } });
    open();
  });
}
window.claude = { use: async n => n === 'room' ? { join, onPeers: () => () => {}, presence: async () => {} } : null };
}
