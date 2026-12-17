'use strict';
// Called by the lesson renderer. Each lesson has its own saved draft.
window.mountPractice = function(section, lesson, index) {
  const make = (tag, text, cls) => {const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
  const btn=(label, fn, cls='button secondary')=>{const b=make('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
  const panel=make('div',undefined,'practice-panel');
  panel.append(make('h3','Interactive Python editor · V1.4'),make('p','Change the example or write your own program, then select Run my code. Each run starts a fresh Python process.','muted'));
  const note=make('p','Only run code you wrote or have checked and trust. This runs on your PC with your Windows permissions, not in a security sandbox. Code can access your files and network.','notice');
  panel.append(note);
  const editor=make('textarea',undefined,'code-editor');editor.id='practice-code';editor.rows=10;editor.spellcheck=false;editor.maxLength=16000;editor.setAttribute('aria-label','Python program');editor.setAttribute('autocapitalize','off');editor.setAttribute('autocomplete','off');
  const key='python-academy-v11-draft-'+index;
  const saveStatus=make('p','Drafts are saved in this browser.','muted');
  try{editor.value=localStorage.getItem(key) ?? lesson.code;}catch(e){editor.value=lesson.code;saveStatus.textContent='Browser storage unavailable; download your code to save it.';}
  const save=()=>{try{localStorage.setItem(key,editor.value);saveStatus.textContent='Draft saved in this browser.';}catch(e){saveStatus.textContent='Draft could not be saved; download your code instead.';}};
  const label=make('label','Python code');label.htmlFor=editor.id;
  const input=make('textarea',undefined,'practice-input');input.rows=3;input.maxLength=4000;input.id='practice-stdin';input.placeholder='Optional: one answer per line';input.setAttribute('aria-label','Program input');
  const inputLabel=make('label','Program input (optional, for input())');inputLabel.htmlFor=input.id;
  const check=make('input');check.type='checkbox';const trust=make('label',undefined,'trust-check');trust.append(check,document.createTextNode(' I understand and trust the code I am about to run.'));
  const status=make('p','Checking editor availability…','muted');status.setAttribute('aria-live','polite');
  const result=make('pre','Your output will appear here.','output');result.setAttribute('aria-live','polite');result.id='practice-output';
  const assessment=make('div',undefined,'assessment-panel');
  const hasAssessment=Boolean(lesson.assessment && typeof lesson.assessment.criteria==='string');
  assessment.append(make('h3','Automatic exercise assessment'));
  if(hasAssessment)assessment.append(make('p',lesson.assessment.title),make('p','Marking criteria: '+lesson.assessment.criteria,'muted'));
  else assessment.append(make('p','The running Python server is an older version. Stop the Academy command window with Ctrl+C, then double-click START_ACADEMY.bat again and refresh this page. Lessons and ordinary practice remain available.','notice'));
  const gradeSummary=make('p','Not assessed yet.','grade-summary');gradeSummary.setAttribute('aria-live','polite');
  const gradeDetails=make('div');const recordKey='python-academy-v12-assessment-'+index;
  function previous(){try{return JSON.parse(localStorage.getItem(recordKey)||'null');}catch(e){return null;}}
  function remember(grade){
    const old=previous();const count=(old?.attempts||0)+1;
    try{localStorage.setItem(recordKey,JSON.stringify({attempts:count,best:Math.max(old?.best||0,grade.score),last:grade.score}));}catch(e){return false;}
    window.dispatchEvent(new Event('academy-assessment-change'));return true;
  }
  const old=previous();
  if(old)gradeSummary.textContent='Previous best: '+old.best+'/3 · Attempts: '+old.attempts;
  assessment.append(gradeSummary,gradeDetails);
  function showGrade(grade){
    gradeDetails.replaceChildren();
    gradeSummary.textContent=(grade.passed?'Passed! ':'Keep practising. ')+grade.score+'/'+grade.total+' checks met.';
    gradeSummary.className='grade-summary '+(grade.passed?'grade-pass':'grade-retry');
    const items=make('ul',undefined,'grade-checks');
    for(const c of grade.checks){const li=make('li',(c.passed?'✓ ':'✗ ')+c.label,c.passed?'grade-pass':'grade-retry');if(!c.passed)li.append(make('p',c.hint,'muted'));items.append(li);}
    gradeDetails.append(items);
    if(!remember(grade))gradeDetails.append(make('p','Result could not be saved in browser storage.','muted'));
    else {const saved=previous();gradeDetails.append(make('p','Best score: '+saved.best+'/3 · Attempts: '+saved.attempts,'muted'));}
  }
  let token='', pending=false;
  const update=()=>{run.disabled=!token||!check.checked||pending;gradeButton.disabled=run.disabled||!hasAssessment;editor.readOnly=input.readOnly=pending;for(const b of [indent,reset,solution,clear])b.disabled=pending;};
  const execute=async(mark=false)=>{
    if(!token||!check.checked||pending||(mark&&!hasAssessment))return;
    if(!editor.value.trim()){status.textContent='Enter some Python code first.';return;}
    pending=true;update();status.textContent=mark?'Assessing your code…':'Running your code…';result.textContent='Running…';result.className='output';
    if(mark){gradeSummary.textContent='Assessing…';gradeDetails.replaceChildren();}
    try{
      const response=await fetch(mark?'/api/assess':'/api/practice',{method:'POST',headers:{'Content-Type':'application/json','X-Academy-Token':token},body:JSON.stringify({code:editor.value,stdin:input.value,trusted:true,lesson:index})});
      const data=await response.json();
      const ok=response.ok&&data.ok;
      result.textContent=[data.output,data.error].filter(Boolean).join('\n')||'(No output)';
      result.className=ok?'output':'output error';
      status.textContent=ok?'Program completed.':'Program stopped or reported an error. Read the output above.';
      if(mark){if(data.assessment)showGrade(data.assessment);else gradeSummary.textContent='Assessment unavailable: '+(data.error||'Unknown error');}
      if(!ok&&data.error){
        const hints=[['IndentationError','Check the spaces at the start of each line; use four spaces inside a block.'],['SyntaxError','Check punctuation, brackets, quotation marks and colons near the reported line.'],['NameError','Check that the variable or function is defined and spelled correctly.'],['EOFError','Supply an answer for every input() call in the input box.'],['ZeroDivisionError','Check whether a calculation divides by zero.'],['TypeError','Check that the values have the expected types, such as numbers rather than text.']];
        const match=hints.find(([name])=>data.error.includes(name));
        if(match)status.textContent+=' Tip: '+match[1];
      }
      if(response.status===403){token='';status.textContent='Editor session expired or disabled. Restart the Academy and reload this page.';}
    }catch(e){if(mark)gradeSummary.textContent='Assessment could not connect. Please try again.';result.textContent='Could not connect to the Academy server.';result.className='output error';status.textContent='Check the command window and try again.';}
    finally{pending=false;check.checked=false;update();}
  };
  const run=btn('▶ Run my code',()=>execute(false),'button');
  const gradeButton=btn('Check my exercise',()=>execute(true),'button finish');
  run.disabled=gradeButton.disabled=true;check.addEventListener('change',update);
  function changed(){save();check.checked=false;update();gradeSummary.textContent='Code changed — check again to assess this draft.';gradeSummary.className='grade-summary';gradeDetails.replaceChildren();}
  editor.addEventListener('input',changed);
  input.addEventListener('input',()=>{check.checked=false;update();gradeSummary.textContent='Input changed — check again to assess this draft.';gradeSummary.className='grade-summary';gradeDetails.replaceChildren();});
  editor.addEventListener('keydown',e=>{
    if(pending)return;
    if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();execute();return;}
    if(e.key==='Enter'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey){
      const start=editor.selectionStart,end=editor.selectionEnd;
      const line=editor.value.slice(0,start).split('\n').pop();
      const indent=(line.match(/^[ \t]*/)||[''])[0].replace(/\t/g,'    ');
      const extra=line.trimEnd().endsWith(':')?'    ':'';
      if(indent||extra){e.preventDefault();editor.setRangeText('\n'+indent+extra,start,end,'end');changed();}
    }
  });
  const indent=btn('Insert 4 spaces',()=>{editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');changed();editor.focus();});
  function replaceCode(code){if(editor.value!==code&&!confirm('Replace your current draft?'))return;editor.value=code;changed();editor.focus();}
  const reset=btn('Load lesson example',()=>replaceCode(lesson.code));
  const solution=btn('Load suggested solution',()=>replaceCode(lesson.solution));
  const clear=btn('Clear editor',()=>replaceCode(''));
  const download=btn('Download .py',()=>{const url=URL.createObjectURL(new Blob([editor.value],{type:'text/plain;charset=utf-8'}));const a=make('a');a.href=url;a.download='lesson-'+String(index+1).padStart(2,'0')+'.py';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  const actions=make('div',undefined,'row');actions.append(run,gradeButton,indent,reset,solution,clear,download);
  panel.append(label,editor,saveStatus,inputLabel,input,trust,actions,result,status,make('p','Shortcut: Ctrl+Enter runs trusted code. Limit: 5 seconds and approximately 64 KB of output. Input must be supplied before running; files created by relative paths are temporary. Enter automatically carries forward indentation. Use Insert 4 spaces to indent manually. All suggested solutions are runnable programs.','muted'));
  panel.append(assessment,make('p','Assessment checks execution, selected code techniques and the requested result. It does not prove correctness for every possible input. Your best score is stored separately from lesson completion.','muted'));
  section.append(panel);
  fetch('/api/editor').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{token=data.enabled?data.token:'';status.textContent=token?'Ready. Confirm that you trust your code to enable Run my code.':'Editor disabled. Use START_ACADEMY.bat or python app.py --enable-editor.';update();}).catch(()=>{status.textContent='Editor unavailable. Restart the Academy.';});
};
