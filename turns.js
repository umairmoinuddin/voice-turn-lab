"use strict";
const articles = [
  ["P-14", ["lost", "badge"], "Report the lost badge to the front desk."],
  ["P-21", ["return", "laptop"], "Return your laptop to the equipment desk."],
  ["P-35", ["book", "room"], "Book a room using the workplace calendar."]
];
function retrieve(text) {
  const words = new Set(text.toLowerCase().match(/[a-z]+/g) || []);
  const matches = articles.filter(([,keys]) => keys.every(k=>words.has(k)));
  if(matches.length!==1 || ["not","never","dont","don't","cancel"].some(k=>words.has(k)) || /n['’]t\b/i.test(text))
    return {source:null, answer:"Please ask about one supported topic."};
  return {source:matches[0][0],answer:matches[0][2]};
}
class Turns {
  constructor(clock, stopAudio) {
    this.clock=clock; this.stopAudio=stopAudio; this.id=0;
    this.state="idle"; this.events=[];
  }
  record(state) {
    this.state=state;
    this.events.push({turn:this.id,state,ms:this.clock()-this.startTime});
  }
  interrupt() {
    if(["listening","retrieving","speaking"].includes(this.state)) this.record("cancelled");
    this.id++; this.state="idle"; this.stopAudio();
  }
  begin() {
    this.interrupt(); this.startTime=this.clock(); this.record("listening");return this.id;
  }
  final(id) {
    if(id!==this.id || this.state!=="listening") return false;
    this.record("retrieving");return true;
  }
  accept(id) {
    if(id!==this.id || this.state!=="retrieving") return false;
    this.record("speaking");return true;
  }
  finish(id) {
    if(id!==this.id || this.state!=="speaking") return false;
    this.record("done");return true;
  }
}
if(typeof module!=="undefined") module.exports={Turns,retrieve};
