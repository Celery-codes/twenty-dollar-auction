import { DurableObject } from 'cloudflare:workers';
import { PROMPTS, finalPrompt, itemPrompt } from './prompts.js';

const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
const DAY = 864e5, PER_PERSON = 120; // most new pictures one internet connection can ask for in a day

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname.split('/').slice(2);
    // /api/room/<code>: live connection for a game room
    if (p[0] === 'room' && /^[a-z]{4}$/.test(p[1] || '')) {
      if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'websocket only' }, 426);
      const o = req.headers.get('origin');
      if (o && new URL(o).host !== u.host) return json({ error: 'wrong site' }, 403);
      return env.ROOM.getByName(p[1]).fetch(req);
    }
    // /api/pic/<game>/<category>/<items>?c=<player color>: a finished creation.  /api/item/<category>/<item>: one lot.
    if (req.method !== 'GET') return json({ error: 'not found' }, 404);
    const ip = req.headers.get('cf-connecting-ip') || 'local';
    if (p[0] === 'pic' && /^[a-z0-9]{6,12}$/.test(p[1] || '')) {
      const c = +p[2], P = PROMPTS[c], its = (p[3] || '') === 'none' ? [] : (p[3] || '').split('-').map(Number);
      if (!P || its.length > 12 || new Set(its).size !== its.length || its.some(i => !Number.isInteger(i) || !P.items[i])) return json({ error: 'not found' }, 404);
      const color = Math.abs(+u.searchParams.get('c') | 0) % 6;
      return env.PICS.getByName('g-' + p[1]).picture(`${c}:${[...its].sort((a, b) => a - b).join('-')}`, { c, its, color }, ip, u.searchParams.has('saved'));
    }
    if (p[0] === 'item' && PROMPTS[+p[1]]?.items[+p[2]] && /^\d+$/.test(p[2])) return env.PICS.getByName(`i-${+p[1]}-${+p[2]}`).picture('item2', { c: +p[1], item: +p[2] }, ip, false);
    return json({ error: 'not found' }, 404);
  }
};

// A room only passes messages between the people in it. The host's device runs the game.
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async fetch(req) {
    const id = new URL(req.url).searchParams.get('p') || '';
    if (!/^[a-z0-9]{6,20}$/.test(id)) return json({ error: 'bad id' }, 400);
    const old = this.ctx.getWebSockets(id);
    if (!old.length && this.ctx.getWebSockets().length >= 16) return json({ error: 'room full' }, 503);
    old.forEach(w => { w.serializeAttachment({ gone: 1 }); w.close(4000, 'replaced'); });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [id]);
    server.serializeAttachment({ id });
    this.tell({ q: 1 }, server); // everyone re-sends where they are, so the newcomer catches up
    return new Response(null, { status: 101, webSocket: client });
  }
  tell(m, not) { const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()) if (w !== not && !w.deserializeAttachment()?.gone) try { w.send(s); } catch {} }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 8000) return ws.close(1009, 'too big');
    const a = ws.deserializeAttachment(); if (!a || a.gone) return;
    const t = Math.floor(Date.now() / 1000); ws.n = ws.t === t ? (ws.n || 0) + 1 : 1; ws.t = t;
    if (ws.n > 40) return ws.close(1008, 'too fast');
    let d; try { d = JSON.parse(msg); } catch { return; }
    if (d && typeof d === 'object') this.tell({ p: a.id, d }, ws);
  }
  webSocketClose(ws) { this.bye(ws); }
  webSocketError(ws) { this.bye(ws); }
  bye(ws) { const a = ws.deserializeAttachment(); if (a && !a.gone) { ws.serializeAttachment({ gone: 1 }); this.tell({ bye: a.id }, ws); } }
}

// Paints each picture once, keeps it, and hands the same one to everybody.
export class Pics extends DurableObject {
  busy = new Map();
  async picture(key, job, ip, savedOnly) {
    let b = await this.ctx.storage.get(job.its && !job.its.length ? key + 'c' + job.color : key);
    if (job.its && !job.its.length) key += 'c' + job.color;
    if (!b) {
      if (savedOnly) return json({ error: 'gone' }, 404);
      try {
        if (!this.busy.has(key)) this.busy.set(key, this.make(key, job, ip).finally(() => this.busy.delete(key)));
        b = await this.busy.get(key);
      } catch (e) {
        const m = String(e?.message || e); console.error('picture failed:', m);
        return json({ error: /neuron|allocation|quota|4006|3036/i.test(m) ? 'used-up' : m === 'person-limit' ? 'person-limit' : 'failed' }, /failed/.test(m) ? 502 : 503);
      }
    }
    return new Response(b, { headers: { 'content-type': b[0] === 0x89 ? 'image/png' : 'image/jpeg', 'cache-control': 'public, max-age=2592000, immutable' } });
  }
  async make(key, job, ip) {
    if ('item' in job === false && (await this.ctx.storage.list({ limit: 12 })).size >= 12) throw Error('person-limit');
    if (!await this.env.LIMIT.getByName(ip).take()) throw Error('person-limit');
    let r;
    if ('item' in job) r = await this.env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt: itemPrompt(job.c, job.item), steps: 4 });
    else {
      const f = new FormData();
      f.append('prompt', finalPrompt(job.c, job.its, job.color)); f.append('width', '1152'); f.append('height', '864');
      const q = new Response(f);
      r = await this.env.AI.run('@cf/black-forest-labs/flux-2-klein-4b', { multipart: { body: q.body, contentType: q.headers.get('content-type') } });
    }
    if (!r?.image) throw Error('failed: no image');
    const b = Uint8Array.from(atob(r.image), c => c.charCodeAt(0));
    await this.ctx.storage.put(key, b);
    if (!('item' in job)) await this.ctx.storage.setAlarm(Date.now() + 30 * DAY); // creations are kept 30 days
    return b;
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

export class Limit extends DurableObject {
  async take() {
    const d = Math.floor(Date.now() / DAY), s = await this.ctx.storage.get('s') || {}, n = s.d === d ? s.n : 0;
    if (n >= PER_PERSON) return false;
    await this.ctx.storage.put('s', { d, n: n + 1 }); await this.ctx.storage.setAlarm(Date.now() + 2 * DAY);
    return true;
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}
