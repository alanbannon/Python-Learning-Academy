'use strict';
// V1.4: browser speech, short utterances, no automatic playback.
(function(){
  const KEY='python-academy-narration-v1';
  let cleanup=null;
  window.stopAcademyNarration=function(){if(cleanup){cleanup();cleanup=null;}};
  function chunks(text){
    const result=[];
    for(const paragraph of String(text||'').split(/\n+/)){
      const sentences=paragraph.trim().match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)||[paragraph];
      for(const sentence of sentences){
        let rest=sentence.trim();
        while(rest.length>170){
          let cut=rest.lastIndexOf(' ',170);
          if(cut<40)cut=170;
          result.push(rest.slice(0,cut).trim());rest=rest.slice(cut).trim();
        }
        if(rest)result.push(rest);
      }
    }
    return result.filter(Boolean);
  }
  // Avoid reading raw code punctuation by default; narrate lesson prose and task.
  window.mountNarration=function(section,lesson){
    window.stopAcademyNarration();
    const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
    const panel=make('section',undefined,'narration-panel');
    panel.append(make('h2','Listen to this lesson'),make('p','Listen to the explanation or exercise instructions at your preferred pace.','muted'));
    section.append(panel);
    const synth=window.speechSynthesis, Utterance=window.SpeechSynthesisUtterance;
    if(!synth||!Utterance){panel.append(make('p','Speech is not supported in this browser. Try Microsoft Edge or Chrome; you can still read every lesson.','notice'));return;}
    let settings={voice:'',rate:0.85};
    try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');if(typeof saved.voice==='string')settings.voice=saved.voice;if(typeof saved.rate==='number'&&saved.rate>=0.6&&saved.rate<=1.2)settings.rate=saved.rate;}catch(e){}
    const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(settings));}catch(e){}};
    const voice=make('select');voice.id='narration-voice';
    const speed=make('select');speed.id='narration-speed';
    for(const [rate,label] of [[0.6,'Very slow (0.60×)'],[0.75,'Slow (0.75×)'],[0.85,'Gentle (0.85×)'],[1,'Normal (1.00×)'],[1.2,'Faster (1.20×)']]){
      const o=make('option',label);o.value=String(rate);speed.append(o);
    }
    speed.value=String(settings.rate);
    const source=make('select');source.id='narration-source';
    for(const [value,label] of [['lesson','Lesson explanation'],['task','Exercise instructions'],['all','Explanation and exercise']]){
      const o=make('option',label);o.value=value;source.append(o);
    }
    const field=(name,control)=>{const label=make('label',name);label.htmlFor=control.id;const wrap=make('div',undefined,'narration-field');wrap.append(label,control);return wrap;};
    const fields=make('div',undefined,'narration-fields');fields.append(field('English voice',voice),field('Speaking speed',speed),field('Read aloud',source));panel.append(fields);
    const notice=make('p','','muted');const status=make('p','Ready to listen.','narration-status');status.setAttribute('aria-live','polite');
    const progress=make('progress');progress.max=1;progress.value=0;progress.setAttribute('aria-label','Narration progress');
    const reading=make('p','', 'narration-reading');reading.setAttribute('aria-label','Current spoken segment');
    const row=make('div',undefined,'row');
    let voices=[],parts=[],position=0,state='idle',generation=0,active=null,timer=null,disposed=false;
    const textFor=()=>source.value==='task'?'Exercise. '+lesson.task:source.value==='all'?[lesson.title,lesson.goal,...lesson.body,'Exercise. '+lesson.task].join('\n'):[lesson.title,lesson.goal,...lesson.body].join('\n');
    function populate(){
      if(disposed)return;
      voices=synth.getVoices().filter(v=>/^en(?:-|_|$)/i.test(v.lang));
      voices.sort((a,b)=>Number(!a.localService)-Number(!b.localService)||Number(!/^en[-_]GB/i.test(a.lang))-Number(!/^en[-_]GB/i.test(b.lang))||a.name.localeCompare(b.name));
      voice.replaceChildren();
      const auto=make('option','Automatic — local English voice');auto.value='';voice.append(auto);
      voices.forEach(v=>{const option=make('option',v.name+' · '+v.lang+(v.localService?' · local':' · online'));option.value=v.voiceURI;voice.append(option);});
      voice.value=voices.some(v=>v.voiceURI===settings.voice)?settings.voice:'';
      notice.textContent=voices.some(v=>v.localService)?'Local voices are preferred. Choose a different voice by name to compare sound quality. Online voices may use an internet speech service.':'No local English voice is currently listed. Choose an available online voice or install an English speech voice in Windows. Voice availability depends on your device.';
    }
    const selected=()=>voices.find(v=>v.voiceURI===voice.value)||voices.find(v=>v.localService&&/^en[-_]GB/i.test(v.lang))||voices.find(v=>v.localService);
    function controls(){
      play.disabled=state==='playing'||state==='paused';
      pause.disabled=state!=='playing';resume.disabled=state!=='paused';
      repeat.disabled=!parts.length;stop.disabled=state==='idle';
      sample.disabled=state==='playing'||state==='paused';
      progress.max=Math.max(1,parts.length);progress.value=state==='done'?parts.length:position;
    }
    function cancel(){
      generation++;if(timer!==null){clearTimeout(timer);timer=null;}
      synth.cancel();active=null;
    }
    function finish(message,next='idle'){
      cancel();state=next;status.textContent=message;controls();
    }
    function speak(){
      if(disposed||state!=='playing')return;
      if(position>=parts.length){finish('Finished reading.','done');reading.textContent='';return;}
      const chosen=selected();
      if(!chosen){finish('No local English voice is available. Select an online voice explicitly or install an English voice in Windows.');return;}
      const id=generation;
      const utterance=new Utterance(parts[position]);
      utterance.voice=chosen;utterance.lang=chosen.lang;utterance.rate=settings.rate;utterance.pitch=1;utterance.volume=1;
      active=utterance;reading.textContent=parts[position];
      status.textContent='Reading part '+(position+1)+' of '+parts.length+' · '+chosen.name;
      controls();
      utterance.onend=()=>{if(disposed||generation!==id||state!=='playing')return;active=null;position++;timer=setTimeout(()=>{timer=null;speak();},100);};
      utterance.onerror=e=>{if(disposed||generation!==id||state!=='playing')return;finish('Speech interrupted ('+(e.error||'unknown error')+'). Try another voice or use Repeat part.','paused');};
      try{synth.speak(utterance);}catch(e){finish('Unable to start speech. Try another voice or browser.','paused');}
    }
    function permit(){
      const chosen=selected();
      if(!chosen){status.textContent='Select an available English voice first.';return false;}
      return chosen.localService||window.confirm('This voice may send the lesson text to an online speech service. Continue?');
    }
    function begin(sampleOnly=false){
      if(!permit())return;
      cancel();parts=chunks(sampleOnly?'Hello. This is your Python Learning Academy. Choose a voice and a comfortable speaking speed.':textFor());position=0;state='playing';speak();
    }
    function halt(){finish('Stopped. Select Play lesson to start again.');position=0;parts=[];reading.textContent='';controls();}
    const button=(label,action,cls='button secondary')=>{const b=make('button',label,cls);b.type='button';b.addEventListener('click',action);return b;};
    const play=button('▶ Play lesson',()=>begin(),'button');
    // Cancel and resume the current short segment instead of native pause,
    // which can stall some browser speech engines.
    const pause=button('Pause',()=>{finish('Paused. Resume will repeat the current short part.','paused');});
    const resume=button('Resume',()=>{if(state!=='paused'||!permit())return;cancel();state='playing';speak();},'button');
    const repeat=button('Repeat part',()=>{if(!parts.length||!permit())return;cancel();position=Math.min(position,parts.length-1);state='playing';speak();});
    const stop=button('Stop',halt);
    const sample=button('Test voice',()=>begin(true));
    row.append(play,pause,resume,repeat,stop,sample);panel.append(row,progress,status,reading,notice);
    function changed(){
      if(state==='playing'||state==='paused'){finish('Voice or speed changed. Select Resume to hear this part with the new setting.','paused');}
    }
    voice.addEventListener('change',()=>{settings.voice=voice.value;save();changed();});
    speed.addEventListener('change',()=>{settings.rate=Number(speed.value);save();changed();});
    source.addEventListener('change',()=>{halt();status.textContent='Reading selection changed. Select Play lesson.';});
    const onVoices=()=>populate();
    if(typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',onVoices);
    populate();controls();
    cleanup=()=>{disposed=true;cancel();if(typeof synth.removeEventListener==='function')synth.removeEventListener('voiceschanged',onVoices);};
  };
  window.addEventListener('pagehide',()=>window.stopAcademyNarration());
})();
