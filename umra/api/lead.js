'use strict';
const {normalize,save,deliver}=require('../lib/leads');
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false});}
  const allowed=process.env.SITE_ORIGIN || 'https://umra-consulting.vercel.app';
  if(req.headers.origin && req.headers.origin!==allowed)return res.status(403).json({ok:false});
  let body;
  try{
    const text=typeof req.body==='string'?req.body:JSON.stringify(req.body || {});
    if(Buffer.byteLength(text)>8192)return res.status(413).json({ok:false});
    body=JSON.parse(text);
    if(!body || typeof body!=='object' || Array.isArray(body))throw new Error();
  }catch(_){return res.status(400).json({ok:false,error:'validation'});}
  if(body.website)return res.status(200).json({ok:true,saved:false});
  try{
    const record=await save(normalize(body,req),req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress);
    // Already durably saved. An external outage cannot turn it into a failed lead.
    try{await deliver(record.request_id);}catch(_){}
    return res.status(200).json({ok:true,saved:true,event_id:record.id,tracking_allowed:record.consent && body.analytics?.consent === true});
  }catch(error){
    const status={validation:400,conflict:409,limited:429}[error.message] || 503;
    return res.status(status).json({ok:false,error:status===503?'storage_unavailable':error.message});
  }
};
