'use strict';
const {randomUUID, createHash} = require('node:crypto');
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const hash = v => createHash('sha256').update(v).digest('hex');
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
async function redis(...command) {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url?.startsWith('https://') || !token) throw new Error('storage_unavailable');
  const r = await fetch(url, {method:'POST', headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}, body:JSON.stringify(command), signal:AbortSignal.timeout(5000)});
  const data = await r.json();
  if (!r.ok || data.error) throw new Error('storage_unavailable');
  return data.result;
}
function normalize(body, req) {
  const phone = clean(body.phone, 25);
  if (!/^\+?[\d ()-]{9,25}$/.test(phone) || phone.replace(/\D/g,'').length < 9 || phone.replace(/\D/g,'').length > 15) throw new Error('validation');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.request_id || '')) throw new Error('validation');
  if (!['Эконом','Стандарт','Премиум','Не знает'].includes(body.tariff) || !['ru','uz'].includes(body.lang)) throw new Error('validation');
  const consent = body.analytics?.consent === true, attribution = {}, user_data = {};
  if (consent) {
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','placement','fbclid'].forEach(key => {
      const value = clean(body.analytics?.attribution?.[key],200);
      if (/^[a-zA-Z0-9_.{} -]{1,200}$/.test(value)) attribution[key] = value;
    });
    ['fbp','fbc'].forEach(key => {
      const value = clean(body.analytics?.[key],240);
      if (/^fb\.\d+\.\d{10,13}\.[A-Za-z0-9_-]{1,200}$/.test(value)) user_data[key] = value;
    });
    if (!user_data.fbc && /^[A-Za-z0-9_-]{1,200}$/.test(attribution.fbclid || '')) user_data.fbc = 'fb.1.'+Date.now()+'.'+attribution.fbclid;
    user_data.client_user_agent = clean(req.headers['user-agent'],512);
  }
  const lead = {name:clean(body.name,80),phone,tariff:body.tariff,lang:body.lang};
  return {id:randomUUID(),request_id:body.request_id,fingerprint:hash(JSON.stringify(lead)),lead,consent,attribution,user_data,event_time:Math.floor(Date.now()/1000),telegram_sent:false,meta_sent:false};
}
// Insert, idempotency, rate limit and durable outbox enqueue are atomic.
const saveScript = `
local old=redis.call('GET',KEYS[1])
if old then
 if cjson.decode(old).fingerprint~=ARGV[2] then return {'conflict'} end
 return {'existing',old}
end
local n=redis.call('INCR',KEYS[3])
if n==1 then redis.call('EXPIRE',KEYS[3],600) end
if n>5 then return {'limited'} end
redis.call('SET',KEYS[1],ARGV[1],'EX',2592000)
redis.call('ZADD',KEYS[2],ARGV[3],ARGV[4])
return {'created',ARGV[1]}`;
async function save(record, ip) {
  const result = await redis('EVAL',saveScript,3,'umra:lead:'+record.request_id,'umra:outbox','umra:rate:'+hash(ip || 'unknown'),JSON.stringify(record),record.fingerprint,Date.now(),record.request_id);
  if (result[0] === 'conflict' || result[0] === 'limited') throw new Error(result[0]);
  return JSON.parse(result[1]);
}
async function telegram(record) {
  const token=process.env.TELEGRAM_BOT_TOKEN, chat=process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) throw new Error('telegram_unavailable');
  const a=record.attribution;
  const source={ig:'Instagram',instagram:'Instagram',fb:'Facebook',facebook:'Facebook'}[(a.utm_source || '').toLowerCase()] || a.utm_source || '—';
  const lines=['🆕 <b>Новая заявка — 🕋 Umra Consulting</b>','',
    '🧳 <b>Тариф:</b> '+esc(record.lead.tariff),'👤 <b>Имя:</b> '+esc(record.lead.name || '—'),
    '📞 <b>Телефон:</b> '+esc(record.lead.phone),'🌐 <b>Til / Язык:</b> '+record.lead.lang.toUpperCase(),
    '','📊 <b>Reklama ma’lumotlari</b>','Manba: '+esc(source),'Kampaniya ID: '+esc(a.utm_campaign || '—'),
    'Reklama ID: '+esc(a.utm_content || '—'),'Joylashuv: '+esc(a.placement || '—'),
    'Vaqt: '+new Date(record.event_time*1000).toLocaleString('en-GB',{timeZone:'Asia/Tashkent'})+' (Asia/Tashkent)','Ariza ID: '+record.id];
  const send=chat_id=>fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',signal:AbortSignal.timeout(8000),headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id,text:lines.join('\n'),parse_mode:'HTML'})});
  let r=await send(chat), data=await r.json();
  if (!data.ok && data.parameters?.migrate_to_chat_id) {r=await send(data.parameters.migrate_to_chat_id);data=await r.json();}
  if (!r.ok || data.ok !== true || !data.result?.message_id) throw new Error('telegram_unavailable');
}
async function meta(record) {
  if (!record.consent || process.env.META_CAPI_ENABLED !== 'true') return;
  const id=process.env.META_PIXEL_ID, token=process.env.META_ACCESS_TOKEN;
  if (!/^\d{5,20}$/.test(id || '') || !token) throw new Error('meta_unavailable');
  const version=process.env.META_GRAPH_API_VERSION || 'v25.0';
  if (!/^v\d+\.0$/.test(version)) throw new Error('meta_unavailable');
  const source=new URL(process.env.SITE_ORIGIN || 'https://umra-consulting.vercel.app');
  if (source.protocol !== 'https:') throw new Error('meta_unavailable');
  // Strict allowlist. No name, phone, tariff, form body or UTM in Meta.
  const payload={data:[{event_name:'Lead',event_time:record.event_time,event_id:record.id,action_source:'website',event_source_url:source.origin+'/',user_data:record.user_data}]};
  if (process.env.META_TEST_MODE === 'true' && process.env.META_TEST_EVENT_CODE) payload.test_event_code=process.env.META_TEST_EVENT_CODE;
  const r=await fetch('https://graph.facebook.com/'+version+'/'+id+'/events',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(payload),signal:AbortSignal.timeout(5000)});
  const data=await r.json();
  if (!r.ok || data.events_received !== 1) throw new Error('meta_unavailable');
}
async function deliver(requestId) {
  const lock=randomUUID();
  if (await redis('SET','umra:lock:'+requestId,lock,'NX','EX',60) !== 'OK') return;
  try {
    const raw=await redis('GET','umra:lead:'+requestId);
    if (!raw) {await redis('ZREM','umra:outbox',requestId);return;}
    const record=JSON.parse(raw);
    let failed=false;
    if (!record.telegram_sent) try {await telegram(record);record.telegram_sent=true;} catch (_) {failed=true;}
    if (!record.meta_sent && !record.meta_expired) {
      if (Date.now()/1000-record.event_time > 47*3600) record.meta_expired=true;
      else try {await meta(record);record.meta_sent=true;} catch (_) {failed=true;}
    }
    await redis('SET','umra:lead:'+requestId,JSON.stringify(record),'XX','KEEPTTL');
    if (!failed) await redis('ZREM','umra:outbox',requestId);
    else await redis('ZADD','umra:outbox',Date.now()+60000,requestId);
  } finally {
    await redis('EVAL',"if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0",1,'umra:lock:'+requestId,lock);
  }
}
module.exports={normalize,save,deliver,redis,meta};
