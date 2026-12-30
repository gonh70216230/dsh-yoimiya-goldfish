import {readFile} from 'node:fs/promises';

const prefix = '/dsh-yoimiya-goldfish/';
const states = ['idle','thinking','reply','success','error','sleep'];

// Track only the stage of each in-flight turn. Never retain message content.
export function activity(clock = Date.now) {
  const running = new Map();
  let last = 'idle', until = 0;
  function mark(id, stage) {
    running.delete(id);
    running.set(id, {stage, time:clock()});
  }
  function end(id, stage) {
    if (!running.delete(id)) return;
    last = stage;
    until = clock() + (stage === 'error' ? 5800 : 3200);
  }
  return {
    session(session, event) {
      const id = session?.id;
      if (!id || !event) return;
      if (event.type === 'turn/start') mark(id, 'thinking');
      if (!running.has(id)) return;
      if (event.type === 'assistant/message') mark(id, 'reply');
      if (event.type === 'tool/call' || event.type === 'tool/result') mark(id, 'thinking');
      if (event.type === 'turn/end') {
        const why = event.data?.reason;
        const kind = why?.kind ?? why;
        const result = ['aborted','cancelled','interrupted','canceled'].includes(kind)
          ? 'idle' : ['error','failed','blocked','max-tokens'].includes(kind) ? 'error' : 'success';
        end(id, result);
      }
    },
    stream({agent, frame}) {
      const id = agent?.session?.id;
      if (!id || !frame) return;
      if (frame.type === 'start') mark(id,'thinking');
      if (frame.type === 'chunk') {
        const kind = frame.chunk?.type ?? frame.chunk?.kind;
        mark(id, /reason|think|tool|start|usage/i.test(kind || '') ? 'thinking' : 'reply');
      }
    },
    disposed(session) { end(session?.id,'idle'); },
    snapshot() {
      let state;
      for (const [id, row] of running) {
        if (clock() - row.time > 1800000) running.delete(id);
        else state = row.stage;
      }
      return {state:state || (clock() < until ? last : 'idle')};
    }
  };
}

export default {
  inject: ['webServer'],
  apply(ctx) {
    const live = activity();
    ctx.on('session/event', live.session);
    ctx.on('session/disposed', live.disposed);
    ctx.on('agent/assistant-stream', live.stream);
    function register(file, mime, source, cache='no-store') {
      const handler = async (req,res) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405);res.end();return;
        }
        try {
          const data = await source();
          res.writeHead(200, {'Content-Type':mime,'Cache-Control':cache,'X-Content-Type-Options':'nosniff'});
          res.end(req.method === 'HEAD' ? undefined : data);
        } catch { res.writeHead(404);res.end(); }
      };
      const off=ctx.webServer.register({kind:'exact',path:prefix+file,handler});
      ctx.effect(()=>off);
    }
    register('status.json','application/json',()=>JSON.stringify(live.snapshot()));
    for (const state of states) {
      const file='png/'+state+'.png';
      register(file,'image/png',()=>readFile(new URL(file,import.meta.url)),'private, max-age=86400');
    }
  }
};
