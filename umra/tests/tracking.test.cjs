'use strict';
const {test,afterEach}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {randomUUID}=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const originalFetch=global.fetch;
afterEach(()=>{global.fetch=originalFetch;});
function store(){const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};}
async function browser({granted=false,blocked=false}={}){
  const calls=[],events={},localStorage=store(),sessionStorage=store();
  if(granted)localStorage.setItem('umra-ad-consent-v1','granted');
  const input={checked:false,addEventListener:(name,fn)=>events[name]=fn};
  const document={cookie:'',querySelector:()=>input,querySelectorAll:()=>[],addEventListener:(name,fn)=>events[name]=fn,createElement:()=>({}),getElementsByTagName:()=>[{parentNode:{insertBefore:()=>{}}}]};
  const window={fbq:(...args)=>{if(blocked)throw new Error('blocked');calls.push(args);}};
  const location={origin:'https://umra-consulting.vercel.app',hostname:'umra-consulting.vercel.app',pathname:'/',hash:'',search:'?utm_source=ig&utm_campaign=123&fbclid=abc&phone=secret'};
  const context={window,document,location,history:{replaceState:()=>{location.search='';}},localStorage,sessionStorage,URLSearchParams,Set,fetch:async()=>({ok:true,json:async()=>({pixelId:'2580421955780064'})})};
  vm.runInNewContext(fs.readFileSync(path.join(root,'analytics.js'),'utf8'),context);
  await new Promise(resolve=>setImmediate(resolve));
  return {api:window.UmraAnalytics,calls,events,input,context};
}
test('opt-out: no Pixel init, PageView or Lead; no attribution',async()=>{
  const b=await browser();
  b.api.lead({ok:true,saved:true,tracking_allowed:true,event_id:randomUUID()},false);
  assert.equal(b.calls.length,0);assert.equal(b.api.context().consent,false);
});
test('one init / PageView; Lead only after saved; no sensitive payload or values',async()=>{
  const b=await browser({granted:true});
  b.api.setConsent(true);b.api.setConsent(true);
  assert.equal(b.calls.filter(c=>c[0]==='init').length,1);
  assert.equal(b.calls.filter(c=>c[1]==='PageView').length,1);
  const event_id=randomUUID();
  for(const result of [{ok:false,saved:true,event_id},{ok:true,saved:false,event_id},{ok:true,saved:true}])b.api.lead(result,true);
  assert.equal(b.calls.filter(c=>c[1]==='Lead').length,0);
  b.api.lead({ok:true,saved:true,tracking_allowed:true,event_id},true);b.api.lead({ok:true,saved:true,tracking_allowed:true,event_id},true);
  const leads=b.calls.filter(c=>c[1]==='Lead');
  assert.equal(leads.length,1);assert.equal(leads[0][3].eventID,event_id);assert.equal(JSON.stringify(leads[0][2]),'{}');
  assert.equal(b.api.context().attribution.utm_source,'ig');assert.equal(b.api.context().attribution.phone,undefined);
  assert.equal(b.context.location.search,'');
});
test('consent revoked: no events, clear attribution; no replay on re-grant',async()=>{
  const b=await browser({granted:true});b.api.setConsent(false);
  const before=b.calls.length;
  b.api.lead({ok:true,saved:true,tracking_allowed:true,event_id:randomUUID()},true);
  assert.equal(b.calls.length,before);assert.equal(b.api.context().consent,false);
  b.api.setConsent(true);
  assert.equal(b.calls.filter(c=>c[1]==='Lead').length,0);
});
test('blocked Pixel does not throw from a saved lead',async()=>{
  // SDK blocking normally leaves the official queue installed; a throwing tag is
  // an additional integration-failure case, rather than a reason to fail a form.
  const b=await browser({granted:true});b.context.window.fbq=()=>{throw new Error('blocked');};
  assert.doesNotThrow(()=>b.api.lead({ok:true,saved:true,tracking_allowed:true,event_id:randomUUID()},true));
});
test('phone and Telegram contacts are distinct; no Lead from contact clicks',async()=>{
  const b=await browser({granted:true});
  for(const channel of ['phone','telegram'])b.events.click({target:{closest:()=>({hasAttribute:()=>channel==='telegram'})}});
  assert.deepEqual(b.calls.filter(c=>c[1]==='Contact').map(c=>c[2].channel),['phone','telegram']);
  assert.equal(b.calls.filter(c=>c[1]==='Lead').length,0);
});
const api=require('../api/lead');
const helpers=require('../lib/leads');
function response(){return {code:200,setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;return this;}};}
function body(){return {request_id:randomUUID(),name:'TEST ONLY',phone:'+998900000000',tariff:'Стандарт',lang:'uz',analytics:{consent:true,attribution:{utm_campaign:'123'},fbp:'fb.1.1797930000000.123'}};}
function request(value){return {method:'POST',headers:{origin:'https://umra-consulting.vercel.app','user-agent':'test-browser'},socket:{remoteAddress:'127.0.0.1'},body:value};}
function mockServices({failMeta=false,failStorage=false,failTelegram=false}={}){
  process.env.UPSTASH_REDIS_REST_URL='https://redis.invalid';process.env.UPSTASH_REDIS_REST_TOKEN='TEST';
  process.env.TELEGRAM_BOT_TOKEN='TEST';process.env.TELEGRAM_CHAT_ID='TEST';
  process.env.META_CAPI_ENABLED='true';process.env.META_PIXEL_ID='2580421955780064';process.env.META_ACCESS_TOKEN='TEST';
  process.env.META_TEST_MODE='false';process.env.META_TEST_EVENT_CODE='SHOULD_NOT_LEAK';
  const records=new Map(),locks=new Map(),calls=[],queue=new Set();let count=0;
  global.fetch=async(url,options)=>{
    const data=JSON.parse(options.body);calls.push({url,data});
    if(url==='https://redis.invalid'){
      if(failStorage)throw new Error('offline');
      let result;
      if(data[0]==='EVAL'&&data[2]===3){
        const existing=records.get(data[3]),record=JSON.parse(data[6]);
        if(existing)result=JSON.parse(existing).fingerprint===record.fingerprint?['existing',existing]:['conflict'];
        else if(++count>5)result=['limited'];
        else {records.set(data[3],data[6]);queue.add(record.request_id);result=['created',data[6]];}
      }else if(data[0]==='EVAL'){locks.delete(data[3]);result=1;}
      else if(data[0]==='GET')result=records.get(data[1])||null;
      else if(data[0]==='SET'&&data.includes('NX')){result=locks.has(data[1])?null:'OK';if(result)locks.set(data[1],data[2]);}
      else if(data[0]==='SET'){records.set(data[1],data[2]);result='OK';}
      else if(data[0]==='ZREM'){queue.delete(data[2]);result=1;}
      else if(data[0]==='ZADD'){queue.add(data[3]);result=1;}
      else if(data[0]==='ZRANGEBYSCORE')result=[...queue].slice(0,3);
      else throw new Error('unmocked command '+data[0]);
      return {ok:true,json:async()=>({result})};
    }
    if(url.includes('api.telegram.org'))return {ok:!failTelegram,json:async()=>({ok:!failTelegram,result:{message_id:1}})};
    if(url.includes('graph.facebook.com'))return {ok:!failMeta,json:async()=>({events_received:failMeta?0:1})};
    throw new Error('unexpected network request');
  };
  return {calls,records,queue};
}
test('server: validation, malformed JSON, honeypot, wrong origin never send conversions',async()=>{
  const services=mockServices();
  for(const [value,status] of [[{...body(),phone:'bad'},400],['{',400],[{...body(),website:'spam'},200]]){
    const res=response();await api(request(value),res);assert.equal(res.code,status);assert.notEqual(res.body.saved,true);
  }
  const req=request(body());req.headers.origin='https://evil.invalid';const res=response();await api(req,res);assert.equal(res.code,403);
  assert.equal(services.calls.length,0);
});
test('server: storage outage never emits Lead or notifies Telegram',async()=>{
  const services=mockServices({failStorage:true});const res=response();await api(request(body()),res);
  assert.equal(res.code,503);assert.equal(services.calls.filter(c=>!c.url.includes('redis')).length,0);
});
test('server: saved first, stable id on retry, duplicate does not re-send',async()=>{
  const services=mockServices(),value=body(),a=response(),b=response();
  await api(request(value),a);await api(request(value),b);
  assert.equal(a.body.saved,true);assert.equal(a.body.event_id,b.body.event_id);
  const meta=services.calls.filter(c=>c.url.includes('graph.facebook.com'));
  assert.equal(meta.length,1);assert.equal(meta[0].data.data[0].event_id,a.body.event_id);
  assert.ok(services.calls[0].url.includes('redis'));
  const text=JSON.stringify(meta[0].data);
  for(const forbidden of ['TEST ONLY','998900000000','Стандарт','utm_campaign','value','currency','SHOULD_NOT_LEAK'])assert.ok(!text.includes(forbidden));
});
test('Meta and Telegram failures do not fail saving; queued retries share event_id',async()=>{
  const services=mockServices({failMeta:true,failTelegram:true}),value=body(),res=response();
  await api(request(value),res);assert.equal(res.code,200);assert.equal(res.body.saved,true);assert.ok(services.queue.has(value.request_id));
  await helpers.deliver(value.request_id);
  const meta=services.calls.filter(c=>c.url.includes('graph.facebook.com'));
  assert.equal(meta.length,2);assert.equal(meta[0].data.data[0].event_id,meta[1].data.data[0].event_id);
});
test('no consent: no CAPI, identifiers or attribution; Telegram lead still saved',async()=>{
  const services=mockServices(),value=body();value.analytics.consent=false;
  const res=response();await api(request(value),res);assert.equal(res.body.saved,true);
  assert.equal(services.calls.filter(c=>c.url.includes('graph.facebook.com')).length,0);
  const record=JSON.parse([...services.records.values()][0]);assert.deepEqual(record.attribution,{});assert.deepEqual(record.user_data,{});
});
test('idempotency conflict and rate limiting',async()=>{
  mockServices();const value=body();await api(request(value),response());
  const conflict=response();await api(request({...value,phone:'+998911111111'}),conflict);assert.equal(conflict.code,409);
  for(let n=0;n<4;n++)await api(request(body()),response());
  const limited=response();await api(request(body()),limited);assert.equal(limited.code,429);
});
test('worker rejects anonymous callers',async()=>{
  const worker=require('../api/retry-leads');process.env.CRON_SECRET='TEST-SECRET';
  const res=response();await worker({method:'GET',headers:{}},res);assert.equal(res.code,401);
});
test('public config allowlists Pixel ID; server token stays private',()=>{
  process.env.META_PIXEL_ID='2580421955780064';process.env.META_ACCESS_TOKEN='TEST-SECRET';
  const res=response();require('../api/analytics-config')({},res);assert.deepEqual(res.body,{pixelId:'2580421955780064'});
});
