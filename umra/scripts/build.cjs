'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'), out=path.join(root,'public');
// The output is an explicit allowlist: server code, secrets, tests and docs cannot ship.
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','config.js','i18n.js','main.js','analytics.js','desert.js','styles.css','desert.css']) fs.copyFileSync(path.join(root,file),path.join(out,file));
fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
console.log('Static production assets built. Vercel compiles api/ separately.');
