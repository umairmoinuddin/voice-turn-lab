"use strict";
const el=id=>document.getElementById(id);
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
let mic=null;
el("mic").disabled=!Speech;
el("voice").disabled=!window.speechSynthesis;
const turns=new Turns(()=>performance.now(),()=>{
  if(mic){mic.abort();mic=null;}
  window.speechSynthesis?.cancel();
});
function show(message) {
  el("state").textContent=turns.state.toUpperCase();
  if(message)el("reply").textContent=message;
  el("log").textContent=turns.events.slice(-10).map(e=>"Turn "+e.turn+"   "+Math.round(e.ms)+" ms   "+e.state).join("\n");
}
function submit(id,text) {
  if(!turns.final(id))return;
  show("Checking the policy cards…");
  setTimeout(()=>{
    if(!turns.accept(id))return;
    const result=retrieve(text);
    show(result.answer+(result.source?" ["+result.source+"]":""));
    const done=()=>{if(turns.finish(id))show();};
    if(!el("voice").checked){done();return;}
    const utterance=new SpeechSynthesisUtterance(result.answer);
    utterance.onend=done;
    utterance.onerror=()=>{if(turns.finish(id))show("Audio unavailable. "+el("reply").textContent);};
    window.speechSynthesis.speak(utterance);
  },700);
}
document.querySelector("form").onsubmit=e=>{e.preventDefault();submit(turns.begin(),el("q").value);};
el("stop").onclick=()=>{turns.interrupt();show("Interrupted.");};
el("mic").onclick=()=>{
  const id=turns.begin();
  show("Listening…");
  const fail=()=>{if(id===turns.id&&turns.state==="listening"){turns.interrupt();show("No speech received. Try typing.");}};
  try{
    mic=new Speech();mic.lang="en-US";mic.interimResults=false;
    mic.onresult=e=>{if(id!==turns.id)return;const text=e.results[0][0].transcript;el("q").value=text;submit(id,text);};
    mic.onerror=fail;mic.onend=fail;mic.start();
  }catch{fail();}
};
