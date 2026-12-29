const $=id=>document.getElementById(id);
const paths={
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7v.3',
 wave:'M1 12h5l3-9 5 18 3-9h6',
 cart:'M2 3h3l3 13h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 18l6-6 4 4 3-3 5 5M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
 reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 stack:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 guard:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8.5 12l2.3 2.3 4.8-5',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 12l3 3 6-6',
 warn:'M12 3 1.6 21h20.8L12 3ZM12 10v4M12 17v.1',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 question:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.2',
 file:'M14 2H5v20h14V7zM14 2v6h5M9 12h6M9 16h4',
 code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
 chart:'M4 21v-8m8 8V4m8 17V9',
 x:'M6 6l12 12M6 18 18 6',
 withdraw:'M9 5l-6 6 6 6M3 11h12q6 0 6 8',
 github:'M9 22v-3q-5 1-6-3m12 6v-4q0-1-.7-2Q21 15 21 9q0-2-2-4 .5-1 .2-3-2 0-4 1.5a15 15 0 0 0-6 0Q7 2 5 2q-.5 2 0 3-2 2-2 4 0 6 6.7 7Q9 17 9 18'
};
function icon(k){return '<i aria-hidden="true"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg></i>'}
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
function art(p){
 const id=p?'v':'s',light=p?'#dbcfff':'#d1d8e9',med=p?'#9575ff':'#838da7',base=p?'#5634cc':'#44506a',dark=p?'#211858':'#1e2637';
 let shapes='';
 for(let i=0;i<3;i++)shapes+='<g transform="translate(0 '+(i*-17)+')"><path d="M34 106v10q0 5 6 8l58 29q12 6 24 0l58-29q6-3 6-8v-10" fill="url(#'+id+'side)" stroke="'+med+'" stroke-width=".9"/><path d="M40 99l58-29q12-6 24 0l58 29q12 6 0 13l-58 29q-12 6-24 0l-58-29q-12-7 0-13Z" fill="url(#'+id+'top)" stroke="'+light+'" stroke-width="1.2"/><path d="M48 108l55 27q7 3 14 0l54-27" stroke="'+light+'" opacity=".4" fill="none"/><path d="M48 123l20 10" stroke="'+light+'" stroke-width="2" stroke-linecap="round"/></g>';
 const crest=p?'<g transform="translate(83 17)"><path d="M30 0 61 12v22q0 24-31 39Q-1 58-1 34V12Z" fill="'+base+'" stroke="'+light+'" stroke-width="1.7"/><path d="M30 6 55 16v18q0 20-25 33Q5 54 5 34V16Z" fill="url(#vtop)" stroke="#ebe6ff"/><path d="m17 34 9 9 18-19" stroke="white" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>':'<g transform="matrix(1 .5 -1 .5 107 43)" fill="none" stroke="#e3e7f5" stroke-width="3"><rect x="8" y="6" width="35" height="43" rx="5"/><path d="M15 18h19M15 26h19M15 34h11"/></g>';
 return '<svg class="art" aria-hidden="true" viewBox="0 0 220 180"><defs><linearGradient id="'+id+'side"><stop stop-color="'+base+'"/><stop offset=".46" stop-color="'+med+'"/><stop offset=".55" stop-color="'+dark+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient><linearGradient id="'+id+'top" x2=".8" y2=".8"><stop stop-color="'+light+'"/><stop offset=".5" stop-color="'+med+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient><pattern id="'+id+'grid" width="48" height="24" patternUnits="userSpaceOnUse"><path d="M0 0 48 24M0 24 48 0" stroke="'+med+'" opacity=".24" stroke-width=".7"/></pattern><radialGradient id="'+id+'glow"><stop stop-color="'+med+'" stop-opacity=".38"/><stop offset="1" stop-color="'+base+'" stop-opacity="0"/></radialGradient></defs><ellipse cx="110" cy="99" rx="110" ry="83" fill="url(#'+id+'glow)"/><path d="M0 123 150 48l70 35v52l-90 45H75L0 143Z" fill="url(#'+id+'grid)"/><g transform="translate(14 6) scale(.86)">'+shapes+crest+'</g></svg>'
}
const cases=[
{label:'Checkout',icon:'cart',questions:['Has checkout passed testing?'],ok:'₹100 payment passed',bad:'₹10,000 payment failed',fix:'Both amounts passed',reason:'The approval was withdrawn.',start:'A ₹100 payment passed. A ₹10,000 payment just failed.',title:'Withdraw the checkout approval',action:'Withdraw approval',missing:'Checkout needs a retest.',finish:'The payment bug is fixed. Both amounts now pass.',stale:'The old approval still counts.',opening:'Checkout approved',after:'Checkout retested'},
{label:'Gallery',icon:'photo',questions:['Did import pass?','Did export pass?'],ok:'Import and export passed',bad:'Only export was retested',fix:'Import retest passed',reason:'The new report covers only export.',title:'Replace the test report',start:'Both checks passed earlier. The new report covers only export.',action:'Replace report',missing:'Import still needs a test.',finish:'Import has passed a fresh test. Export is already covered.',stale:'Import still looks approved.',opening:'Both checks approved',after:'Both checks confirmed'},
{label:'Accessibility',icon:'phone',questions:['Has screen-reader navigation passed?'],ok:'Optional check',bad:'Required check requested',fix:'Screen reader test passed',reason:'The check is now mandatory.',title:'Make a check mandatory',start:'Screen reader testing was optional. Now it must pass before release.',action:'Raise priority',missing:'A required check is open.',finish:'The team has now verified screen reader navigation.',stale:'The check stayed optional.',opening:'No required checks pending',after:'Screen reader test passed'}];
let choice=0,phase=0,boards=[];
const names=['Original IRYS','DecisionGuard']
function create(factory){
 const api=factory(), board={iteration:0,documents:[],signals:[],entries:[]}, c=cases[choice]
 const ids=c.questions.map(q=>api.ask(board,q,choice===2?'medium':'critical').signal.id)
 const add=(content,fields,role)=>api.add(board,[{content,...fields}],role).newEntries[0].id
 let approval
 if(choice!==2) approval=add(c.ok,{addresses_signals:ids},'tester')
 if(phase>0){
  if(choice===2)api.ask(board,c.questions[0],'critical')
  else add(c.bad,{supersedes_entries:[approval],addresses_signals:ids.slice(1)},'reviewer')
 }
 if(phase===2)add(c.fix,{addresses_signals:[ids[0]]},'tester')
 const saved=api.reload(board)
 return {saved,check:api.readiness(saved)}
}
function render(){
 const c=cases[choice]
 boards=[create(window.original),create(window.patched)]
 $('boards').innerHTML=boards.map(({check,saved},i)=>{
 const wait=!check.converged, stale=phase===1&&!wait;
 const label=wait?'Needs review':'Ready'
 const msg=phase===0?c.opening:phase===2&&choice!==2?(i?'Links to the passing retest.':'Still links to the old approval.'):phase===2?c.after:wait?c.missing:c.stale
 const row=(k,t,v,cls='')=>'<div class="metric"><span>'+icon(k)+t+'</span><strong class="'+cls+'">'+v+'</strong></div>'
 const answer=saved.signals[0], link=saved.entries.find(e=>e.id===answer.addressed_by)
 const evidence=choice===2?(answer.priority==='medium'?'Optional':'Required'):link?.status==='superseded'?'Withdrawn':link?(phase===2&&link.id!=='e1'?'New approval':'Original approval'):'None'
 return '<article class="card '+(i?'patched':'')+'"><div class="head">'+icon(i?'guard':'stack')+names[i]+'</div>'+art(i)+'<div class="state '+(wait?'wait':stale?'stale':'')+'">'+icon(wait?'clock':stale?'warn':'check')+label+'</div><p class="note">'+msg+'</p><div class="metrics">'+row('question','Open critical checks',check.summary.critical_signals,wait?'warn':'')+row('file',choice===2?'Check priority':'Linked approval',evidence,stale?'warn':'')+'</div></article>'
 }).join('')
 $('eventtitle').textContent=[c.title,'The two boards disagree','Both boards report ready'][phase]
 $('eventcopy').textContent=[c.start,c.reason+' '+(choice===2?'Only DecisionGuard blocks release.':'Only DecisionGuard flags the missing check.'),c.finish][phase]
 $('eventicon').innerHTML=icon(['wave','warn','check'][phase])
 $('next').innerHTML=icon(phase===0?(choice===2?'wave':'withdraw'):phase===1?'check':'reset')+[c.action,'Record passing retest','Run again'][phase]
 ;[...$('scenarios').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===choice))
 ;[...$('steps').querySelectorAll('button')].forEach((b,i)=>{b.setAttribute('aria-current',phase===i);b.textContent=['Start',['Withdrawn','Replaced','Escalated'][choice],'Retested'][i]})
}
cases.forEach((c,i)=>{const b=document.createElement('button');b.innerHTML=icon(c.icon)+c.label;b.onclick=()=>{choice=i;phase=0;render()};$('scenarios').append(b)})
for(let i=0;i<3;i++){const b=document.createElement('button');b.onclick=()=>{phase=i;render()};if(i)$('steps').append(document.createElement('span'));$('steps').append(b)}
$('next').onclick=()=>{phase=(phase+1)%3;render()}
$('reset').onclick=()=>{phase=0;render()}
function openDialog(title,body){$('heading').textContent=title;$('content').innerHTML=body;$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('modal').onclick=e=>{if(e.target===$('modal')&&e.target.getBoundingClientRect().left>e.clientX)$('modal').close()}
$('inspect').onclick=()=>{
 openDialog('Board records','<p>Both versions received the same instructions. These fields come from the in-browser checks after reloading the records from JSON.</p>'+boards.map(({saved,check},i)=>'<b>'+names[i]+'</b><pre>'+JSON.stringify({converged:check.converged,blockers:check.blockers,questions:saved.signals.map(s=>({question:s.content,status:s.status,priority:s.priority,answered_by:s.addressed_by})),notes:saved.entries.map(e=>({id:e.id,text:e.content,status:e.status}))},null,2)+'</pre>').join(''))
}
$('about').onclick=()=>openDialog('How DecisionGuard works','<p>IRYS Blackboard is a shared checklist for AI agents. One agent can answer a question and another can later withdraw that answer.</p><p><b>The bug.</b> The original checklist could say “Ready” even when its only approval had been withdrawn. A new agent reading the summary could miss the problem.</p><p><b>The fix.</b> DecisionGuard reopens the affected question. A replacement closes only the checks it explicitly answers. It also remembers when a check becomes mandatory.</p><p><b>Try it.</b> Pick a scenario, change the evidence, and compare the two boards. Record a passing retest to see how each responds. Inspect data shows which answer each board still uses.</p><p>This page runs browser adaptations of the <a href="https://github.com/dl1683/irys-stateful-swarms/tree/df49048/packages/blackboard-mcp">original</a> and <a href="https://github.com/rohanrawlo/irys-stateful-swarms/tree/673bd0f/packages/blackboard-mcp">patched</a> TypeScript logic. The scenarios are fictional. No live model, payment or release is involved. “Ready” means no blocking checks. The tool cannot tell whether an answer is true.</p><p>DecisionGuard by Rohan Rawlo · <a href="LICENSE.txt">IRYS license</a> · <a href="font-license.txt">Font license</a></p>')
$('results').onclick=()=>openDialog('Did the AI change its decision?','<p>In five simulated releases, fresh Codex sessions read the standard summaries. The original version matched the expected call in <b>2 of 5</b> cases. With DecisionGuard it matched <b>5 of 5</b>.</p><table><thead><tr><th>Scenario</th><th>Original</th><th>DecisionGuard</th></tr></thead><tbody>'+['Gallery','Music player','Museum kiosk','Notes app','Poster designer'].map((s,i)=>'<tr><td>'+s+'</td><td>'+(i===4?'Hold':'Release')+'</td><td>'+(i===3?'Release':'Hold')+'</td></tr>').join('')+'</tbody></table><p>We ran each condition once on selected examples. In two follow-ups with the full history, both versions made the right call. These results do not estimate real-world accuracy.</p><a href="https://github.com/rohanrawlo/irys-stateful-swarms/blob/master/docs/decisionguard-pilot.md" target="_blank" rel="noopener">Read the pilot and model responses</a>')
render()
