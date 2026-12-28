const test=require("node:test"),assert=require("node:assert/strict");
const {Turns,retrieve}=require("./turns");
const fresh=()=>new Turns(()=>0,()=>{});
test("sources",()=>{
 for(const [q,k] of [["lost badge","P-14"],["return my laptop","P-21"],["book a room","P-35"]])
 assert.equal(retrieve(q).source,k);
});
test("ambiguous, unsupported and negated requests",()=>{
 for(const q of ["book room lost badge","bonus","don't return laptop","never book room"])
 assert.equal(retrieve(q).source,null);
});
test("stale recognition cannot start a request",()=>{
 const t=fresh(),a=t.begin();t.begin();assert.equal(t.final(a),false);
});
test("duplicate finals cannot double speak",()=>{
 const t=fresh(),a=t.begin();assert.ok(t.final(a));assert.ok(!t.final(a));assert.ok(t.accept(a));assert.ok(!t.accept(a));
});
test("interrupt invalidates delayed retrieval",()=>{
 const t=fresh();
 for(let i=0;i<100;i++){const id=t.begin();t.final(id);t.interrupt();assert.ok(!t.accept(id));}
});
test("audio callbacks from a previous turn are ignored",()=>{
 let now=10,stops=0;
 const t=new Turns(()=>now,()=>stops++);
 const a=t.begin();t.final(a);t.accept(a);now+=150;
 const b=t.begin();assert.equal(stops,2);assert.ok(!t.finish(a));assert.equal(t.state,"listening");
 assert.ok(t.final(b));assert.ok(t.accept(b));assert.ok(t.finish(b));
 assert.equal(t.events.find(e=>e.state==="cancelled").ms,150);
});
test("UI adapter cancels a pending response without playing stale audio",()=>{
 const vm=require("node:vm"),fs=require("node:fs");
 const nodes=Object.fromEntries(["form","q","reply","state","mic","voice","log","stop"].map(k=>[k,{}]));
 const pending=[],spoken=[];
 const sandbox=vm.createContext({
   document:{getElementById:id=>nodes[id],querySelector:id=>nodes[id]},
   performance:{now:()=>0},setTimeout:f=>pending.push(f),
   window:{speechSynthesis:{speak:u=>spoken.push(u),cancel:()=>{}}},
   SpeechSynthesisUtterance:class {constructor(text){this.text=text;}}
 });
 for(const file of ["turns.js","app.js"]) vm.runInContext(fs.readFileSync(__dirname+"/"+file,"utf8"),sandbox);
 nodes.voice.checked=true;
 for(const q of ["lost badge","return laptop"]){
   nodes.q.value=q; nodes.form.onsubmit({preventDefault(){}});
 }
 pending.forEach(f=>f());
 assert.equal(spoken.length,1);
 assert.match(nodes.reply.textContent,/P-21/);
 nodes.stop.onclick();spoken[0].onend();
 assert.equal(nodes.reply.textContent,"Interrupted.");
});
