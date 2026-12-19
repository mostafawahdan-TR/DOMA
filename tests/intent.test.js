const fs=require('fs');
const s=fs.readFileSync(__dirname+'/../index.html','utf8');
const a=s.indexOf('/*V461-START*/'),b=s.indexOf('/*V461-END*/');eval(s.slice(a,b));
const m=s.match(/function detectIntent[\s\S]*?\n}\nfunction imageSubject[\s\S]*?\n}/);
if(!m){console.error('extract fail');process.exit(1)}
eval(m[0]);
const cases=[
 ["صور الكويت","images"],["صورة أبو الهول","images"],["انا عايز صورة أبو الهول","images"],
 ["صور برجر الكويت","images"],["اعمل صورة لبرجر فاخر","images"],
 ["Tell me about the recent news","search"],["اكتب سكربت عن اليابان","script"]];
let fail=0;
for(const [t,exp] of cases){const r=detectIntent(t);const ok=r.mode===exp;
 console.log((ok?'PASS':'FAIL'),t,'->',r.mode,r.imgMode||'');if(!ok)fail++;}
console.log('subject:',imageSubject('انا عايز صورة أبو الهول'));
process.exit(fail?1:0);
