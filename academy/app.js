'use strict';
const $ = id => document.getElementById(id);
let lessons=[], current=0, completed=new Set(), quizPassed=false, busy=false;
let storageAvailable=true;
try {
  const saved=JSON.parse(localStorage.getItem('python-academy-v1-progress') || '{}');
  if(Array.isArray(saved.completed)) completed=new Set(saved.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<12));
  if(Number.isInteger(saved.current)&&saved.current>=0&&saved.current<12) current=saved.current;
} catch(e) {storageAvailable=false;}
function save(){try{localStorage.setItem('python-academy-v1-progress',JSON.stringify({completed:[...completed],current}));}catch(e){storageAvailable=false;}if(!storageAvailable)$('storage-note').textContent='Progress cannot be saved in this browser.';}
function make(tag, text, cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function button(text,cls,action){const b=make('button',text,cls);b.type='button';b.addEventListener('click',action);return b;}
function refreshAssessmentProgress(){let count=0;try{for(let i=0;i<lessons.length;i++){const saved=JSON.parse(localStorage.getItem('python-academy-v12-assessment-'+i)||'null');if(saved?.best===3)count++;}}catch(e){}$('assessment-progress').textContent=count+' of '+lessons.length+' exercises passed';}
window.addEventListener('academy-assessment-change',refreshAssessmentProgress);
function updateNav(){refreshAssessmentProgress(); $('progress').value=completed.size;$('progress').max=lessons.length;$('progress-text').textContent=`${completed.size} of ${lessons.length} lessons complete`;const nav=$('nav');nav.replaceChildren();let level='';lessons.forEach((l,i)=>{if(level!==l.level){level=l.level;nav.append(make('h3',level));}const b=button('',`nav-item${i===current?' active':''}${completed.has(i)?' done':''}`,()=>select(i));b.append(make('span',completed.has(i)?'✓':String(i+1).padStart(2,'0'),'nav-number'),make('span',l.title));if(i===current)b.setAttribute('aria-current','page');nav.append(b);});}
function select(i){current=i;save();render();window.scrollTo({top:0,behavior:'auto'});}
function card(title){const section=make('section',undefined,'card');section.append(make('h2',title));$('main').append(section);return section;}
function render(){
  const l=lessons[current], idx=current;quizPassed=completed.has(idx);busy=false;updateNav();const main=$('main');main.replaceChildren();
  main.append(make('div',`MODULE ${String(idx+1).padStart(2,'0')} / ${lessons.length} · ${l.minutes} MINUTES`,'eyebrow'),make('h1',l.title),make('p',l.goal,'goal'));
  let c=card('1. Learn the concept');l.body.forEach(p=>c.append(make('p',p)));
  c=card('2. Run a real Python example');c.append(make('p','Select Run example to execute this code using the Python installed on your computer.','muted'),make('pre',l.code));
  const controls=make('div',undefined,'row');const output=make('pre','Your results will appear here.','output');output.setAttribute('aria-live','polite');
  const run=button('▶ Run example','button',async()=>{if(busy)return;busy=true;run.disabled=true;output.className='output';output.textContent='Running…';try{const res=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lesson:idx})});const result=await res.json();if(!res.ok||!result.ok){output.className='output error';output.textContent=result.error||'Example failed.';}else output.textContent=result.output||'(No output)';}catch(e){output.className='output error';output.textContent='Could not connect to Python. Check the Academy command window is still open.';}finally{if(current===idx)busy=false;run.disabled=false;}});
  const copy=button('Copy code','button secondary',async()=>{try{await navigator.clipboard.writeText(l.code);copy.textContent='Copied ✓';}catch(e){copy.textContent='Select the code and press Ctrl+C';}});
  controls.append(run,copy);c.append(controls,output);
  c=card('3. Try it yourself');c.append(make('p',l.task),make('p','Use the interactive editor below, or practise in the Python prompt.','muted'));const details=make('details');details.append(make('summary','Show suggested solution'),make('pre',l.solution));c.append(details);window.mountPractice(c,l,idx);
  c=card('4. Check your understanding');c.append(make('p',l.question));const feedback=make('p',quizPassed?'You have completed this lesson previously. You can answer again.':'Choose an answer to continue.','muted');feedback.setAttribute('aria-live','polite');const options=[];
  l.options.forEach((answer,j)=>{const b=button(answer,'quiz-option',()=>{options.forEach(el=>el.className='quiz-option');if(j===l.answer){b.classList.add('correct');feedback.textContent='Correct — '+l.why;quizPassed=true;finish.disabled=false;}else{b.classList.add('incorrect');feedback.textContent='Not quite. '+l.why+' Try again.';if(!completed.has(idx)){quizPassed=false;finish.disabled=true;}}});options.push(b);c.append(b);});c.append(feedback);
  const bar=make('div',undefined,'row spread');const prev=button('← Previous lesson','button secondary',()=>select(idx-1));prev.disabled=idx===0;const finish=button(completed.has(idx)?'Completed ✓':'Mark lesson complete','button finish',()=>{if(!quizPassed)return;completed.add(idx);save();updateNav();finish.textContent='Completed ✓';status.textContent=completed.size===lessons.length?'Congratulations! You have completed all 12 introductory lessons.':'Progress saved. Choose Next lesson when ready.';});finish.disabled=!quizPassed;const next=button('Next lesson →','button',()=>select(idx+1));next.disabled=idx===lessons.length-1;bar.append(prev,finish,next);main.append(bar);const status=make('p','','muted');status.setAttribute('aria-live','polite');main.append(status);
}
fetch('/api/lessons').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{lessons=data;render();if(!storageAvailable)$('storage-note').textContent='Progress cannot be saved in this browser.';}).catch(()=>{$('main').textContent='Unable to load lessons. Restart the Academy and try again.';});
