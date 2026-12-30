import test from 'node:test';
import assert from 'node:assert/strict';
import plugin,{activity} from '../host.js';

test('thinking, reply, tool use, completion and timeout',()=>{
  let time=0;
  const a=activity(()=>time), session={id:'example'};
  const send=(type,data)=>a.session(session,{type,data});
  const expect=state=>assert.deepEqual(a.snapshot(),{state});
  const chunk=kind=>a.stream({agent:{session},frame:{type:'chunk',chunk:{kind,text:'ignored'}}});
  expect('idle');
  send('turn/start');expect('thinking');
  chunk('reasoning');expect('thinking');
  chunk('text');expect('reply');
  send('tool/call');expect('thinking');
  send('assistant/message');expect('reply');
  send('turn/end',{reason:{kind:'completed'}});expect('success');
  time+=3300;expect('idle');
});

test('parallel sessions, failures, cancellation, disposal',()=>{
  const a=activity(), one={id:'one'}, two={id:'two'};
  const start=s=>a.session(s,{type:'turn/start'});
  const end=(s,kind)=>a.session(s,{type:'turn/end',data:{reason:{kind}}});
  start(one);start(two);end(two,'completed');
  assert.equal(a.snapshot().state,'thinking');
  end(one,'error');assert.equal(a.snapshot().state,'error');
  start(one);end(one,'aborted');assert.equal(a.snapshot().state,'idle');
  start(two);a.disposed(two);assert.equal(a.snapshot().state,'idle');
});

test('only 6 fixed images and a state route are exposed',async()=>{
  const routes=[], callbacks={},clean=[];
  plugin.apply({on:(name,fn)=>callbacks[name]=fn,effect:fn=>clean.push(fn()),webServer:{register:r=>{routes.push(r);return ()=>routes.splice(routes.indexOf(r),1)}}});
  assert.equal(routes.length,7);
  callbacks['session/event']({id:'private'},{type:'turn/start',data:{text:'ignored'}});
  for(const route of routes){
    assert.equal(route.kind,'exact');
    let body;
    await route.handler({method:'GET'},{writeHead:code=>assert.equal(code,200),end:b=>body=b});
    if(route.path.endsWith('json'))assert.deepEqual(JSON.parse(body),{state:'thinking'});
    else assert.ok(Buffer.isBuffer(body)&&body.length>1024);
  }
  for(const fn of clean)fn();
  assert.equal(routes.length,0);
});
