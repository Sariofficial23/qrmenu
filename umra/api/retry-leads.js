'use strict';
const {timingSafeEqual}=require('node:crypto');
const {redis,deliver}=require('../lib/leads');
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const expected='Bearer '+(process.env.CRON_SECRET || ''), supplied=req.headers.authorization || '';
  const a=Buffer.from(supplied),b=Buffer.from(expected);
  if (!process.env.CRON_SECRET || a.length !== b.length || !timingSafeEqual(a,b)) return res.status(401).json({ok:false});
  if (req.method !== 'GET') return res.status(405).json({ok:false});
  try {
    const ids=await redis('ZRANGEBYSCORE','umra:outbox',0,Date.now(),'LIMIT',0,3);
    await Promise.allSettled(ids.map(id=>deliver(id)));
    return res.status(200).json({ok:true,attempted:ids.length});
  } catch (_) {return res.status(503).json({ok:false});}
};
