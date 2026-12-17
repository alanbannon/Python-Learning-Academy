'use strict';
(() => {
  const data=window.ACADEMY_LAB_DATA;
  const main=document.getElementById('lab-main'),nav=document.getElementById('lab-nav');
  const $=id=>document.getElementById(id);
  const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
  const btn=(text,action,cls='button secondary')=>{const b=make('button',text,cls);b.type='button';b.addEventListener('click',action);return b;};
  const link=(text,url)=>{const a=make('a',text,'button secondary');a.href=url;return a;};
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('academy-lab-'+key)??'null')??fallback;}catch(e){return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem('academy-lab-'+key,JSON.stringify(value));return true;}catch(e){return false;}};
  let token='',running=false,section='projects',chosen={projects:0,debug:0};
  const sections=[
    ['projects','V1.5','Project laboratory'],
    ['reference','V1.6','Python reference'],
    ['debug','V1.7','Debugging laboratory'],
    ['streamlit','V1.8','Streamlit development'],
    ['workshop','V2.0','Application workshop'],
    ['git','V2.1','Git and GitHub'],
    ['desktop','V2.2','Windows desktop apps'],
    ['centre','V3.0','Personal command centre']
  ];
  function completeIds(){const value=read('passed',[]);return Array.isArray(value)?value.filter(x=>typeof x==='string'):[];}
  function progress(){
    const passed=new Set(completeIds());
    const count=[...data.projects,...data.debug].filter(x=>passed.has(x.id)).length;
    $('lab-progress').textContent=count+' of '+(data.projects.length+data.debug.length)+' coding challenges passed';
  }
  function card(title){const c=make('section',undefined,'card');c.append(make('h2',title));main.append(c);return c;}
  function title(version,heading,description){main.append(make('div',version,'eyebrow'),make('h1',heading),make('p',description,'goal'));}
  function list(parent,items,ordered=false){const l=make(ordered?'ol':'ul',undefined,'lab-list');items.forEach(item=>l.append(make('li',item)));parent.append(l);}
  function download(name,content){
    const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
    const a=make('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function copy(text,b){try{await navigator.clipboard.writeText(text);b.textContent='Copied ✓';}catch(e){b.textContent='Select text and press Ctrl+C';}}
  function codeBlock(parent,text){const c=make('pre',text);const b=btn('Copy',()=>copy(text,b));parent.append(c,b);}
  function select(id){section=id;render();window.scrollTo({top:0,behavior:'auto'});}
  function navigation(){nav.replaceChildren();for(const [id,version,label] of sections){const b=btn('',()=>select(id),'nav-item'+(id===section?' active':''));b.append(make('span',version,'nav-number'),make('span',label));if(id===section)b.setAttribute('aria-current','page');nav.append(b);}}
  function challenge(kind){
    const debug=kind==='debug', items=data[kind];
    title(debug?'V1.7':'V1.5',debug?'Debugging laboratory':'Practical project laboratory',debug?'Run a deliberately faulty program, understand the error, correct it and check the output.':'Build small working programs using the same local Python interpreter as the Academy.');
    const menu=card('Choose a '+(debug?'challenge':'project'));
    const grid=make('div',undefined,'lab-grid');
    items.forEach((item,i)=>{const selected=chosen[kind]===i;const b=btn('',()=>{chosen[kind]=i;render();},'lab-tile'+(selected?' selected':''));b.append(make('small',item.level+(completeIds().includes(item.id)?' · Passed ✓':'')),make('strong',item.title));grid.append(b);});menu.append(grid);
    const item=items[chosen[kind]], c=card(item.title);c.append(make('p',item.goal));list(c,item.steps,true);
    const target=make('details');target.append(make('summary','Expected output / marking criteria'),make('pre',item.expected));c.append(target);
    const draftKey='draft-'+item.id;
    const editor=make('textarea',undefined,'code-editor');editor.rows=13;editor.maxLength=16000;editor.spellcheck=false;editor.setAttribute('aria-label','Python code');editor.value=read(draftKey,item.starter);if(typeof editor.value!=='string')editor.value=item.starter;
    const storageNote=make('p','Draft saved automatically in this browser.','muted');
    const input=make('textarea',undefined,'practice-input');input.rows=2;input.maxLength=4000;input.placeholder='Optional input: one answer per line';input.setAttribute('aria-label','Program input');
    const trust=make('input');trust.type='checkbox';const check=make('label',undefined,'trust-check');check.append(trust,document.createTextNode(' I trust the code and understand it runs with my Windows permissions.'));
    const out=make('pre','Your output will appear here.','output');out.setAttribute('aria-live','polite');const status=make('p','','muted');status.setAttribute('aria-live','polite');
    const grade=make('p',completeIds().includes(item.id)?'Previously passed.':'Not passed yet.','grade-summary');
    function edited(){trust.checked=false;grade.textContent='Draft changed — check again.';if(!write(draftKey,editor.value))storageNote.textContent='Draft could not be saved; download a copy.';}
    editor.addEventListener('input',edited);input.addEventListener('input',()=>{trust.checked=false;grade.textContent='Input changed — check again.';});
    editor.addEventListener('keydown',e=>{if(running)return;if(e.key==='Enter'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey){const start=editor.selectionStart,end=editor.selectionEnd;const line=editor.value.slice(0,start).split('\n').pop();const indent=(line.match(/^[ \t]*/)||[''])[0].replace(/\t/g,'    ')+(line.trimEnd().endsWith(':')?'    ':'');if(indent){e.preventDefault();editor.setRangeText('\n'+indent,start,end,'end');edited();}}});
    function replace(text){if(editor.value===text||confirm('Replace this draft?')){editor.value=text;edited();}}
    async function run(mark){
      if(running)return;
      if(!token){status.textContent='Local editor not available. Restart using START_ACADEMY.bat.';return;}
      if(!trust.checked){status.textContent='Tick the trust confirmation first.';return;}
      if(!editor.value.trim()){status.textContent='Enter some Python code.';return;}
      running=true;editor.readOnly=input.readOnly=true;runBtn.disabled=gradeBtn.disabled=reset.disabled=solution.disabled=true;status.textContent='Running…';out.textContent='Running…';out.className='output';
      try{
        const response=await fetch('/api/practice',{method:'POST',headers:{'Content-Type':'application/json','X-Academy-Token':token},body:JSON.stringify({trusted:true,code:editor.value,stdin:input.value})});
        const result=await response.json();out.textContent=[result.output,result.error].filter(Boolean).join('\n')||'(No output)';out.className=response.ok&&result.ok?'output':'output error';
        status.textContent=response.ok&&result.ok?'Program completed.':'Review the error and try again.';
        if(mark){
          const normal=s=>String(s||'').replace(/\r\n/g,'\n').split('\n').map(x=>x.trimEnd()).join('\n').trim();
          const pass=Boolean(response.ok&&result.ok&&normal(result.output)===normal(item.expected));
          grade.textContent=pass?'✓ Passed — output matches the exercise.':'Not yet — check the expected output and try again.';
          grade.className='grade-summary '+(pass?'grade-pass':'grade-retry');
          if(pass){const ids=new Set(completeIds());ids.add(item.id);if(!write('passed',[...ids]))grade.textContent+=' Progress could not be saved.';progress();}
        }
        if(response.status===403){token='';status.textContent='Session expired. Restart the Academy and refresh.';}
      }catch(e){out.textContent='Cannot reach the local Python server.';out.className='output error';status.textContent='Restart the Academy and try again.';}
      finally{running=false;editor.readOnly=input.readOnly=false;runBtn.disabled=gradeBtn.disabled=reset.disabled=solution.disabled=false;trust.checked=false;}
    }
    const runBtn=btn('▶ Run code',()=>run(false),'button'),gradeBtn=btn('Check output',()=>run(true),'button finish');
    const reset=btn('Reset starter',()=>replace(item.starter)),solution=btn('Load solution',()=>replace(item.solution));
    const indentBtn=btn('Insert 4 spaces',()=>{if(running)return;editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');edited();editor.focus();});
    const row=make('div',undefined,'row');row.append(runBtn,gradeBtn,indentBtn,reset,solution,btn('Download .py',()=>download(item.filename,editor.value)));
    c.append(make('p','Only run your own or reviewed code. The runner is not a security sandbox.','notice'),editor,storageNote,input,check,row,out,status,grade,make('p','Checking compares successful output to the displayed example, not every possible input or implementation. You can run any trusted code without marking it.','muted'));
  }
  function reference(){
    title('V1.6','Searchable Python reference','Look up commands, language features and standard-library tools without leaving the Academy.');
    const c=card('Search reference library ('+data.refs.length+' entries)');
    const query=make('input');query.type='search';query.placeholder='Search e.g. loop, JSON, list, pip';query.setAttribute('aria-label','Search reference');query.className='lab-input';
    const group=make('select');group.setAttribute('aria-label','Reference category');group.className='lab-input';
    for(const name of ['All categories',...new Set(data.refs.map(x=>x[1]))]){const o=make('option',name);o.value=name;group.append(o);}
    const result=make('div'),count=make('p','','muted');
    function filter(){const q=query.value.trim().toLowerCase();const rows=data.refs.filter(x=>(group.value==='All categories'||x[1]===group.value)&&x.join(' ').toLowerCase().includes(q));result.replaceChildren();count.textContent=rows.length+' entries';for(const [name,category,description,code] of rows){const item=make('article',undefined,'reference-entry');item.append(make('small',category,'eyebrow'),make('h3',name),make('p',description));codeBlock(item,code);result.append(item);}}
    query.addEventListener('input',filter);group.addEventListener('change',filter);c.append(query,group,count,result);filter();
    c.append(make('p','Examples are short syntax references; some assume an existing variable or file. Commands labelled Tools run in Command Prompt, not at the Python >>> prompt.','muted'));
  }
  function templates(kind){
    const streamlit=kind==='streamlit';
    title(streamlit?'V1.8':'V2.2',streamlit?'Streamlit application development':'Windows desktop applications',streamlit?'Turn Python programs into interactive browser dashboards.':'Use Tkinter to create native windows, buttons and input fields.');
    const setup=card('Prepare your computer');
    if(streamlit){
      list(setup,['Open Command Prompt in a new working folder.','Create a separate environment so packages do not interfere with the Academy or Pitcall.','Install Streamlit, then launch the demonstration or a downloaded template.'],true);
      codeBlock(setup,'python -m venv .venv\n.venv\\Scripts\\python.exe -m pip install streamlit\n.venv\\Scripts\\python.exe -m streamlit hello');
      setup.append(make('p','Internet access is required for installation. Keep each application running in its own command window. Press Ctrl+C to stop the server.','muted'));
    }else{
      list(setup,['Open a Command Prompt and verify Tkinter is installed.','A small demonstration window should open. Close it before continuing.','Download one of the examples to a working folder. Run it from that folder, outside the Academy.'],true);
      codeBlock(setup,'python -m tkinter');
    }
    for(const item of data.templates.filter(x=>x.id.startsWith(streamlit?'st-':'tk-'))){
      const c=card(item.title);c.append(make('p',item.goal));const source=make('details');source.append(make('summary','View Python source'),make('pre',item.code));c.append(source);
      const row=make('div',undefined,'row');row.append(btn('Download '+item.filename,()=>download(item.filename,item.code),'button'));
      const command=streamlit?'.venv\\Scripts\\python.exe -m streamlit run '+item.filename:'python '+item.filename;
      const copyBtn=btn('Copy run command',()=>copy(command,copyBtn));row.append(copyBtn);c.append(row,make('pre',command),make('p','Acceptance check: '+item.check));
    }
    if(!streamlit){
      const c=card('Optional: package a desktop app');
      c.append(make('p','Use a separate virtual environment and PyInstaller to build a Windows executable on your own PC. Run the .py version successfully first.'));
      codeBlock(c,'python -m venv .desktop-venv\n.desktop-venv\\Scripts\\python.exe -m pip install pyinstaller\n.desktop-venv\\Scripts\\python.exe -m PyInstaller --onefile --windowed desktop_art.py');
      c.append(make('p','The generated executable will normally be in dist. A build requires the additional package and should be tested locally; no prebuilt executable is supplied.','notice'));
    }
  }
  function checklist(parent,key,steps){
    const selected=read('checklist-'+key,[]);const done=new Set(Array.isArray(selected)?selected:[]);
    const status=make('p','','muted'),update=()=>{status.textContent=done.size+' of '+steps.length+' steps completed';};
    steps.forEach((step,i)=>{const box=make('input');box.type='checkbox';box.checked=done.has(i);const label=make('label',undefined,'lab-check');label.append(box,document.createTextNode(' '+step));box.addEventListener('change',()=>{if(box.checked)done.add(i);else done.delete(i);update();if(!write('checklist-'+key,[...done]))status.textContent+=' · Progress not saved';});parent.append(label);});parent.append(status);update();
  }
  function workshop(){
    title('V2.0','Complete application workshop','Follow a small project from requirements through design, implementation, testing and release.');
    const c=card('Workshop: artwork profit application');
    c.append(make('p','Download a complete four-file starter project. Its calculation logic is separate from the command-line interface, uses Decimal for money and includes four unit tests.'),link('Download workshop ZIP','/downloads/art-profit.zip'));
    const files=make('pre','profit.py       Calculation and validation\nmain.py         User interface\ntest_profit.py  Automated tests\nREADME.md       Requirements and instructions');c.append(files);
    const plan=card('Development checklist');checklist(plan,'workshop',['Define the requirements and expected results.','Extract the workshop into a new folder; inspect each source file.','Run the app: enter 250, 45, 50 and check £155.00.','Run the unit tests, including negative and invalid input.','Extend the requirements with packaging costs and update code/tests.','Update the README and record what changed.']);
    codeBlock(plan,'python main.py\npython -m unittest -v');
    const next=card('Design your own application');const prompt=make('textarea',undefined,'code-editor');prompt.rows=10;prompt.maxLength=12000;prompt.setAttribute('aria-label','Your application plan');const initial='Project name:\nProblem to solve:\nInputs:\nOutputs:\nValidation:\nThree acceptance tests:\nFiles and modules:\nNext development step:';prompt.value=read('project-plan',initial);const status=make('p','Your plan is saved in this browser.','muted');prompt.addEventListener('input',()=>{if(!write('project-plan',prompt.value))status.textContent='Unable to save; download your plan.';});next.append(prompt,btn('Download project plan',()=>download('project-plan.txt',prompt.value),'button'),status);
  }
  function git(){
    title('V2.1','Git and GitHub training','Learn how to maintain a project safely, with a hands-on practice sequence and knowledge check.');
    const c=card('Create a separate practice repository');
    c.append(make('p','Do this in a NEW folder named git-practice, not in the Academy repository. Git for Windows must be installed. Use GitHub Desktop if you prefer graphical controls.'));
    codeBlock(c,'mkdir git-practice\ncd git-practice\ngit init\ngit status');
    const stages=card('Practise version control');
    checklist(stages,'git',['Create README.md with Notepad and save it in the new folder.','Review the new file with git status.','Stage and commit the README. If prompted, configure your own Git author identity.','Edit the README, review git diff, then stage and commit again.','Open History in GitHub Desktop or inspect git log.','Optionally add the folder to GitHub Desktop and publish it as a new repository; review privacy settings first.']);
    codeBlock(stages,'git status\ngit add README.md\ngit commit -m "Initial practice commit"\ngit diff\ngit log --oneline');
    const updates=card('Update an existing Academy clone');list(updates,['Stop the Python server before pulling updates.','In GitHub Desktop choose Fetch origin, then Pull origin.','If you have uncommitted changes, review and commit or set them aside first.','Restart START_ACADEMY.bat and refresh the browser.'],true);
    codeBlock(updates,'git status\ngit pull --ff-only');updates.append(make('p','Run the pull command only inside the intended clone, after checking its status. The Academy does not run Git commands or alter your repositories.','muted'));
    const q=card('Knowledge check');const questions=[['Which command lists changed files?',['git status','git log','git init'],0],['What does git add do?',['Uploads to GitHub','Stages changes','Deletes a file'],1],['What is a commit?',['A new Python installation','A remote branch only','A recorded snapshot'],2],['Which command displays unstaged tracked changes?',['git diff','git add','git pull'],0],['When should you stop the running Academy server?',['Never','Before pulling and restarting an update','Only when Git is uninstalled'],1]];
    const answers=new Map();const result=make('p','Answer all five questions.','grade-summary');questions.forEach(([question,options,correct],i)=>{const item=make('div',undefined,'reference-entry');item.append(make('h3',(i+1)+'. '+question));const feedback=make('p','','muted');options.forEach((option,j)=>item.append(btn(option,()=>{answers.set(i,j===correct);feedback.textContent=j===correct?'Correct.':'Not quite. Try another answer.';if(answers.size===questions.length){const score=[...answers.values()].filter(Boolean).length;result.textContent=score+' / '+questions.length+' correct';write('git-score',score);}},'quiz-option')));item.append(feedback);q.append(item);});q.append(result);
  }
  const defaults=[
    {name:'Python Learning Academy',url:'http://127.0.0.1:8790/',note:'Start START_ACADEMY.bat first.'},
    {name:'Pitcall',url:'http://127.0.0.1:8787/',note:'Start Pitcall separately. Paper trading only.'},
    {name:'Streamlit apps',url:'http://localhost:8501/',note:'Start your own Streamlit application first.'},
    {name:'Academy GitHub repository',url:'https://github.com/alanbannon/Python-Learning-Academy',note:'Source code and updates.'}
  ];
  function safeUrl(raw){try{const url=new URL(raw);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return null;return url.href;}catch(e){return null;}}
  function centre(){
    title('V3.0','Personal command centre','Keep your learning tools, websites and GitHub projects in one browser-local dashboard. This is a link organiser, not a remote-control or AI agent.');
    const c=card('My applications and resources');
    const stored=read('links',defaults);let items=Array.isArray(stored)?stored.filter(x=>x&&typeof x.name==='string'&&typeof x.note==='string'&&safeUrl(x.url)).slice(0,100):defaults.slice();
    const grid=make('div',undefined,'lab-grid');const status=make('p','Links are saved on this browser only.','muted');
    const form=make('form',undefined,'lab-form');
    const name=make('input'),url=make('input'),note=make('input');name.required=url.required=true;name.maxLength=100;url.maxLength=2000;note.maxLength=250;url.type='url';name.placeholder='e.g. ArtStudio Manager';url.placeholder='https://… or http://127.0.0.1:…';note.placeholder='Optional launch instructions';[name,url,note].forEach(x=>x.className='lab-input');name.setAttribute('aria-label','Application name');url.setAttribute('aria-label','Web address');note.setAttribute('aria-label','Notes');
    let editing=-1;
    const submit=make('button','Add application','button');submit.type='submit';
    const cancel=btn('Cancel edit',()=>{editing=-1;form.reset();submit.textContent='Add application';});
    function persist(){if(!write('links',items))status.textContent='Unable to save links. Keep a separate copy.';else status.textContent='Links saved in this browser.';show();}
    function show(){grid.replaceChildren();items.forEach((item,i)=>{const tile=make('article',undefined,'centre-tile');tile.append(make('h3',item.name),make('p',item.note||item.url,'muted'));const row=make('div',undefined,'row');const open=link('Open ↗',safeUrl(item.url));open.target='_blank';open.rel='noopener noreferrer';row.append(open,btn('Edit',()=>{editing=i;name.value=item.name;url.value=item.url;note.value=item.note;submit.textContent='Save changes';name.focus();}),btn('Remove',()=>{if(confirm('Remove this link?')){items.splice(i,1);editing=-1;form.reset();submit.textContent='Add application';persist();}}));tile.append(row);grid.append(tile);});}
    form.addEventListener('submit',e=>{e.preventDefault();const address=safeUrl(url.value.trim());if(!address||!name.value.trim()){status.textContent='Enter a name and a valid HTTP or HTTPS address.';return;}if(editing<0&&items.length>=100){status.textContent='Limit: 100 links.';return;}const item={name:name.value.trim(),url:address,note:note.value.trim()};if(editing>=0)items[editing]=item;else items.push(item);editing=-1;form.reset();submit.textContent='Add application';persist();});
    form.append(name,url,note,submit,cancel);c.append(grid,make('h3','Add or edit a resource'),form,status,btn('Export links (JSON)',()=>download('academy-links.json',JSON.stringify(items,null,2))),make('p','Add the actual web addresses for Spanish Learning Assistant, ArtStudio Manager, AI Academy, your research portal or other tools. A local service must already be running before opening it. The dashboard never starts processes, trades, checks private accounts or connects to files automatically.','notice'));show();
  }
  function render(){navigation();progress();main.replaceChildren();if(section==='projects'||section==='debug')challenge(section);else if(section==='reference')reference();else if(section==='streamlit'||section==='desktop')templates(section);else if(section==='workshop')workshop();else if(section==='git')git();else centre();}
  if(!data){main.textContent='Laboratory data could not load. Restart the Academy and refresh.';return;}
  render();
  Promise.all([fetch('/api/editor').then(r=>{if(!r.ok)throw Error();return r.json();}),fetch('/api/status').then(r=>{if(!r.ok)throw Error();return r.json();})]).then(([session,info])=>{token=session.token||'';$('lab-status').textContent=info.version==='3.0'&&info.assessment_available?'Server V3.0 · '+(token?'Editor ready':'Editor disabled'):'Server version mismatch. Stop the old Academy and relaunch.';}).catch(()=>{$('lab-status').textContent='Server not verified. Restart START_ACADEMY.bat.';});
})();
