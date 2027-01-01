import fs from 'node:fs';
const p='preview/index.html'; const s=fs.readFileSync(p,'utf8');
const count=x=>(s.match(new RegExp(x,'g'))||[]).length;
const r={file:p,bytes:Buffer.byteLength(s),innerHTML:count('innerHTML'),outerHTML:count('outerHTML'),localStorage:count('localStorage'),serviceWorkerRegister:count('serviceWorker\\.register'),dompurify:count('DOMPurify'),secretKeyPatterns:count('sk-[A-Za-z0-9]{20,}')};
console.log(JSON.stringify(r,null,2));
if(r.secretKeyPatterns>0) process.exit(2);
