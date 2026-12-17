'use strict';
window.mountTutor=function(section,lesson,index){
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
  const box=el('section',undefined,'tutor-panel');
  box.append(el('h2','Programming tutor'),el('p','Ask for help with this lesson or your current code. No code is executed by the tutor.','muted'));
  const provider=el('select');provider.setAttribute('aria-label','Tutor mode');const offline=el('option','Offline coach — free');offline.value='offline';provider.append(offline);
  const online=el('option','Online AI — optional, API charges apply');online.value='online';online.disabled=true;provider.append(online);
  const config=el('p','Offline coach available; checking optional online AI…','muted');
  const question=el('textarea',undefined,'practice-input');question.rows=3;question.maxLength=2000;question.placeholder='Example: Why does Python need indentation?';question.setAttribute('aria-label','Your Python question');
  const includeCode=el('input');includeCode.type='checkbox';includeCode.checked=true;
  const includeError=el('input');includeError.type='checkbox';
  const consent=el('input');consent.type='checkbox';
  function labelled(input,text){const l=el('label',undefined,'trust-check');l.append(input,document.createTextNode(' '+text));return l;}
  const consentLabel=labelled(consent,'I agree to send the selected context and question to OpenAI for this request.');
  consentLabel.hidden=true;
  const privacy=el('p','Offline help stays on this computer. Online AI sends lesson context, your question and any selected code/error text to OpenAI. Remove API keys and private information first. API charges may apply.','notice');
  const answer=el('pre','Choose a tutor action to get started.','tutor-answer');answer.setAttribute('aria-live','polite');
  const status=el('p','','muted');status.setAttribute('aria-live','polite');
  const row=el('div',undefined,'row');let busy=false,token='',configured=false;const buttons=[];
  function refresh(){const cloud=provider.value==='online';consentLabel.hidden=!cloud;for(const b of buttons)b.disabled=busy||(cloud&&(!consent.checked||!configured||!token));}
  provider.addEventListener('change',()=>{consent.checked=false;refresh();});consent.addEventListener('change',refresh);
  for(const field of [question,includeCode,includeError])field.addEventListener('input',()=>{consent.checked=false;refresh();});
  async function ask(mode){
    if(busy)return;
    const cloud=provider.value==='online';
    if(cloud&&(!configured||!token||!consent.checked))return;
    if(mode==='question'&&!question.value.trim()){status.textContent='Enter a question first.';question.focus();return;}
    const draft=document.getElementById('practice-code');
    const errorNode=document.getElementById('practice-output');
    const code=includeCode.checked?(draft?draft.value:lesson.code):'';
    const error=includeError.checked&&errorNode&&errorNode.classList.contains('error')?errorNode.textContent.slice(-4000):'';
    // A final confirmation captures the exact context selected at send time.
    if(cloud&&!confirm('Send this lesson context, question'+(code?', current code':'')+(error?', and last error':'')+' to OpenAI? API charges may apply.')){consent.checked=false;refresh();return;}
    busy=true;refresh();status.textContent=cloud?'Waiting for online AI…':'Preparing offline guidance…';answer.textContent='Working…';
    try{
      const response=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json','X-Academy-Token':token},body:JSON.stringify({lesson:index,mode,provider:provider.value,question:mode==='question'?question.value:'',code,error,consent:cloud&&consent.checked})});
      const data=await response.json();
      if(!response.ok)throw Error(data.error||'Tutor request failed.');
      answer.textContent=data.answer;status.textContent=data.provider==='online'?'Online AI response — verify suggestions before using them.':'Offline guidance — rule-based, not generative AI.';
    }catch(e){answer.textContent='Tutor unavailable: '+e.message;status.textContent='Try offline mode or restart the Academy.';}
    finally{busy=false;consent.checked=false;refresh();}
  }
  for(const [label,mode] of [['Explain this lesson','explain'],['Give me a hint','hint'],['Help with an error','debug'],['Review my code','review'],['Ask my question','question']]){
    const b=el('button',label,mode==='question'?'button':'button secondary');b.type='button';b.addEventListener('click',()=>ask(mode));buttons.push(b);row.append(b);
  }
  box.append(provider,config,question,labelled(includeCode,'Include current editor code'),labelled(includeError,'Include last error (if available)'),consentLabel,privacy,row,answer,status);
  section.append(box);refresh();
  Promise.all([fetch('/api/tutor/config').then(r=>{if(!r.ok)throw Error();return r.json();}),fetch('/api/editor').then(r=>r.json())]).then(([settings,session])=>{
    configured=Boolean(settings.cloud_enabled);token=session.token||'';online.disabled=!configured||!token;config.textContent=configured&&token?'Online AI configured: '+settings.model+'. Offline mode remains the default.':'Offline coach ready. Online AI requires a separately configured API key; see the handbook.';refresh();
  }).catch(()=>{config.textContent='Offline mode selected. If tutor requests fail, restart the updated server.';refresh();});
};
