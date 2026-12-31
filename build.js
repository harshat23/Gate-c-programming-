// Options of an MSQ: a leading * marks a correct one. A leading ! only protects a text that starts with *.
// Checks every answer with gcc, then writes site/questions.js. Usage: node tools/build.js [--no-check]
const fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process');
const root=path.join(__dirname,'..'),noCheck=process.argv.includes('--no-check');
const qs=[];let topic,count={};
const T=t=>{topic=t;count[t]??=0};
const add=(type,marks,level,model,stem,code,opts,ans,ex,trap,v={})=>
  qs.push({id:topic+'-'+(++count[topic]),topic,type,marks,level,model,stem:stem||'What does this program print?',code:fix(code||''),opts,ans,ex,trap,v});
const fix=c=>/int main\(void\)/.test(c)&&!c.includes('#include')?'#include <stdio.h>\n'+(/malloc|calloc|free\(/.test(c)?'#include <stdlib.h>\n':'')+'\n'+c:c;
const api={T,mcq:(m,l,mo,s,c,o,e,t,v)=>add('MCQ',m,l,mo,s,c,o,[0],e,t,v),
 nat:(m,l,mo,s,c,a,e,t,v)=>add('NAT',m,l,mo,s,c,null,a,e,t,v),
 msq:(m,l,mo,s,c,o,e,t,v)=>add('MSQ',m,l,mo,s,c,o.map(x=>x.replace(/^[*!]/,'')),o.flatMap((x,i)=>x[0]=='*'?[i]:[]),e,t,v)};
for(const f of ['q1','q2','q3'])require(path.join(root,'src',f+'.js'))(api);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gate-'));let bad=0,ran=0,facts=[];
const gcc=(src,flags)=>{fs.writeFileSync(tmp+'/a.c',src);return spawnSync('gcc',['-std=gnu11','-Wall','-Wno-unused','-Wno-sign-compare','-Wno-sizeof-array-argument','-Wno-parentheses','-Wno-misleading-indentation','-Wno-dangling-else','-Wno-implicit-fallthrough','-Wno-address','-Wno-array-compare',...flags,tmp+'/a.c','-o',tmp+'/a'],{encoding:'utf8'})};
const norm=s=>s.replace(/\s+/g,' ').trim();
const fail=(q,m)=>{bad++;console.log('FAIL',q.id,m)};
if(!noCheck)for(const q of qs){
  const v=q.v;if(v.none){facts.push(q.id);continue}ran++;
  if(v.fail||v.errs){
    const err=gcc(q.code,[]).stderr;
    if(v.fail){if(!err.includes(v.fail)||(err.match(/error:/g)||[]).length!=1)fail(q,err)}
    else{const lines=q.code.split('\n'),got=[...err.matchAll(/a\.c:(\d+):\d+: error/g)].map(m=>'Line '+lines[m[1]-1].match(/line (\d)/)[1]).sort().join();
      if(got!=q.ans.map(i=>q.opts[i]).sort().join())fail(q,got)}
    continue}
  let src=v.chk||v.leak||q.code;src=src.replace('@@',()=>q.code);
  if(!src.includes('<stdio.h>'))src='#include <stdio.h>\n'+src;
  const c=gcc(src,v.noasan?[]:['-fsanitize=address,undefined','-fno-sanitize-recover=undefined']);
  if(c.status||/warning/.test(c.stderr))fail(q,c.stderr);
  if(c.status)continue;
  const r=spawnSync(tmp+'/a',[],{encoding:'utf8',timeout:10000,env:{ASAN_OPTIONS:'detect_leaks='+(v.leak?1:0)}});
  if(v.leak){const m=/SUMMARY.*: (\d+) byte/.exec(r.stderr);if(!m||+m[1]!=q.ans)fail(q,r.stderr);continue}
  if(r.status)fail(q,'exit '+r.status+r.stderr.slice(0,400));
  const out=v.stars?String(r.stdout.length):norm(r.stdout);
  const want=v.bits?q.opts.map((_,i)=>+q.ans.includes(i)).join(''):v.out!=null?norm(v.out):q.type=='MCQ'?norm(q.opts[q.ans[0]]):String(q.ans);
  if(out!==want)fail(q,`got "${out}" want "${want}"`);
  if(q.type=='NAT'&&v.out&&!v.out.split(' ').includes(String(q.ans)))fail(q,'answer not in out');
}
// Shuffle options in a fixed way for each id, so that saved answers stay correct.
const rnd=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/2**32}};
const pos=[0,0,0,0];
const out=qs.map(q=>{const{v,...o}=q;o.check=v.none?'fact':'run';if(v.none)o.note=v.none;
  if(o.opts){if(o.opts.length!=4||new Set(o.opts).size!=4)fail(q,'options');const r=rnd(o.id+'x'),ix=[0,1,2,3];
    if(!o.opts.every(x=>/^Line \d$|^f\d$/.test(x)))for(let i=3;i;i--){const j=Math.floor(r()*(i+1));[ix[i],ix[j]]=[ix[j],ix[i]]}else ix.sort((a,b)=>o.opts[a]<o.opts[b]?-1:1);
    o.opts=ix.map(i=>q.opts[i].trim());o.ans=ix.flatMap((x,i)=>q.ans.includes(x)?[i]:[]);if(o.type=='MCQ')pos[o.ans[0]]++}
  if(o.ex.length<20||o.trap.length<15)fail(q,'text');return o});
const by=k=>JSON.stringify(out.reduce((a,q)=>(a[q[k]]=(a[q[k]]||0)+1,a),{}));
console.log(out.length,'questions',by('type'),by('marks'),by('level'),by('topic'),by('model'),'answer places',pos.join());
console.log('checked by running C:',ran,'| facts, not run:',facts.length,facts.join(' '),'| failures:',bad);
fs.writeFileSync(root+'/site/questions.js','// Made by tools/build.js. Edit src/, not this file.\nconst QUESTIONS = [\n'+out.map(q=>JSON.stringify(q)).join(',\n')+'\n];\n');
process.exitCode=bad?1:0;
