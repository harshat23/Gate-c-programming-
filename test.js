// Browser test. Usage: NODE_PATH=$(npm root -g) node tools/test.js [picture folder]
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
const url='file://'+path.join(__dirname,'../site/index.html'),pic=process.argv[2];
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:860}}),errs=[];
 try{
 await p.route(/^https?:/,r=>r.abort());
 p.on('pageerror',e=>errs.push(e.message));
 const shot=async n=>pic&&p.screenshot({path:pic+'/'+n+'.png'});
 const wide=async n=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(w<=0,n+' is '+w+'px too wide')};
 const open=async h=>{await p.goto('about:blank');await p.goto(url+h)};
 await open('');for(let i=0;i<4;i++)await p.click('#trace .main');await shot('home');
 // every question: the right answer is accepted and a wrong one is not
 await open('#practice');
 const r=await p.evaluate(async()=>{let bad=[];const $=s=>document.querySelector(s);
  for(const q of QUESTIONS){ if(!$(`[data-go="${q.id}"]`))bad.push(q.id+' missing');$(`[data-go="${q.id}"]`).click();
   for(const wrong of [1,0]){
    if(q.type==='NAT'){const n=$('#q-n');n.value=wrong?q.ans+1:q.ans;n.dispatchEvent(new Event('input',{bubbles:true}))}
    else {const set=wrong?[[0,1,2,3].find(i=>!q.ans.includes(i))]:q.ans;for(const e of document.querySelectorAll('[name="q-o"]')){if(e.checked!==set.includes(+e.value)&&(e.type==='checkbox'||set.includes(+e.value)))e.click()}}
    $('[data-a=check]').click();const ok=$('.res').classList.contains('y');if(ok===!!wrong)bad.push(q.id+' '+wrong);
    if(wrong)$('[data-a=again]').click()}}
  return bad});
 assert.deepEqual(r,[]);
 // filters, reload
 await open('#topic-bst');assert.match(await p.textContent('#all summary'),/1 of 9/);
 await p.selectOption('#f-model','stmt');assert.match(await p.textContent('#all summary'),/1 of 1\b/);
 await p.fill('#f-text','zzzz');assert.match(await p.textContent('#work'),/No question fits/);await p.click('[data-a=clear]');
 assert.match(await p.textContent('#all summary'),/of 173/);await shot('practice');
 await open('#progress');assert.match(await p.textContent('.big'),/173/);await p.click('[data-w=ask]');await p.click('[data-w=yes]');assert.match(await p.textContent('.big'),/Correct0/);
 // mock: one right, one wrong, the rest empty; survives reload
 await open('#mock');await p.click('[data-m=start]');
 const want=await p.evaluate(()=>{const ids=JSON.parse(localStorage.gatec1).mock.ids,$=s=>document.querySelector(s);let t=0;
  const put=(q,wrong)=>{if(q.type==='NAT'){const n=$('#t-n');n.value=wrong?q.ans+1:q.ans;n.dispatchEvent(new Event('input',{bubbles:true}))}else for(const i of wrong?[[0,1,2,3].find(i=>!q.ans.includes(i))]:q.ans)$(`[name="t-o"][value="${i}"]`).click()};
  const g=i=>QUESTIONS.find(q=>q.id===ids[i]);put(g(0),0);t+=g(0).marks;$('[data-m=next]').click();put(g(1),1);if(g(1).type==='MCQ')t-=g(1).marks/3;return String(Math.round(t*100)/100)});
 await p.click('[data-m=mark]');await p.reload();assert.match(await p.textContent('.bar2'),/2 of 10 answered/);await shot('mock');
 await p.click('[data-m=ask]');await p.click('[data-m=submit]');assert((await p.textContent('h1')).startsWith('Your score: '+want+' of'),await p.textContent('h1')+' want '+want);
 // time runs out
 await p.click('[data-m=fresh]');await p.click('[data-m=start]');await p.evaluate(()=>{const s=JSON.parse(localStorage.gatec1);s.mock.end=Date.now()+1500;localStorage.gatec1=JSON.stringify(s)});await p.reload();await p.waitForFunction(()=>/Your score: 0/.test(document.querySelector('h1').textContent),null,{timeout:5000});
 // phone width, all pages; every question and its solution
 await p.setViewportSize({width:360,height:760});
 for(const h of ['','#models','#notes','#mock','#progress','#practice']){await open(h);await wide(h||'home');if(!h)await shot('phone-home')}
 for(const i of [0,40,80,120,150,165]){await p.evaluate(i=>document.querySelectorAll('[data-go]')[i].click(),i);await p.evaluate(()=>document.querySelector('[data-a=show]')?.click());await wide('q'+i);if(i==120)await shot('phone-q')}
 await p.emulateMedia({colorScheme:'dark'});await p.setViewportSize({width:1000,height:860});await open('#topic-tree');await p.evaluate(()=>document.querySelector('[data-a=show]')?.click());await p.evaluate(()=>scrollTo(0,260));await shot('dark-q');
 assert.deepEqual(errs,[]);console.log('All browser tests passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});
