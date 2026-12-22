'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
function scan(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){
  if(['public','node_modules','.vercel'].includes(item.name))continue;
  const file=path.join(dir,item.name);
  if(item.isDirectory())scan(file);
  else if(/\.(c?js)$/.test(file))execFileSync(process.execPath,['--check',file],{stdio:'inherit'});
}}
scan(path.resolve(__dirname,'..'));
console.log('JavaScript syntax checks passed.');
