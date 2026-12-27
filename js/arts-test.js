/* Pupil assessment using only the existing book test and quiz bank. Teacher review remains separate. */
function ArtAssessment() {
  const bank = [...(D.test.questions || []), ...(D.quiz || []).map(q => ({...q,answer:0}))];
  const seen = new Set();
  const pool = bank.filter(q => {
    if (!q.q || !q.options?.[q.answer]) return false;
    const id = JSON.stringify([q.q[0],q.options[q.answer],q.img||q.fig||""]);
    if (seen.has(id)) return false;
    seen.add(id); return true;
  });
  const en = a => Array.isArray(a) ? a[0] : a;
  const picture = a => typeof a === "string" && a.startsWith("fig:");
  const opt = a => picture(a) ? Art.fig(a.slice(4)) : Array.isArray(a) ? B(a) : esc(a);
  const b = (a,t) => B([a,t]);
  const make = q => {
    const correct=q.options[q.answer];
    return {...q, correct, options:shuffle(q.options.map((v,k)=>({v,correct:k===q.answer}))),
      typed: !q.img && !q.fig && !q.options.some(picture) && AnswerCheck.typeable(en(q.q),en(correct))};
  };
  function match(q,a) {
    if (!q.typed) return Number.isInteger(a) && !!q.options[a]?.correct;
    const typed=String(a??"");
    // A Thai answer must be compared with the Thai key and Thai distractors,
    // not spelling distance to English choices.
    const lang=/[ก-๙]/.test(typed)&&Array.isArray(q.correct)&&q.correct[1]?1:0;
    const text=v=>Array.isArray(v)?v[lang]:v;
    return AnswerCheck.match(typed,text(q.correct),{wrongs:q.options.filter(x=>!x.correct).map(x=>text(x.v))});
  }
  let mode="", items=[], answers=[], checked=[], revealed=[], i=0, timer=null, started=0, deadline=0, finished=false, owner=null;
  const stop=()=>{if(timer)clearInterval(timer);timer=null;};
  cleanup=stop;
  const answered=k=>answers[k]!==null && String(answers[k]).trim()!=="";
  function intro(){
    stop();setHash(0);
    const count=Math.min(15,pool.length);
    view().innerHTML='<div class="panel"><h2>'+b("Unit test","แบบทดสอบ")+'</h2><p>'+b("A new set of questions from your unit. Type short answers or choose from the options when a question needs a picture or a list.","โจทย์ชุดใหม่จากหน่วยนี้ พิมพ์คำตอบสั้น ๆ หรือเลือกคำตอบเมื่อมีรูปภาพหรือตัวเลือก")+'</p><p>'+b(count+" questions · "+count+" minutes · Change answers before submitting.",count+" ข้อ · "+count+" นาที · เปลี่ยนคำตอบได้ก่อนส่ง")+'</p><div class="btnrow"><button class="bigbtn green" id="artStartTest">'+b("Start test","เริ่มทำแบบทดสอบ")+'</button><button class="bigbtn grey" id="artStartPractice">'+b("Practise first","ฝึกก่อนทำแบบทดสอบ")+'</button></div></div>';
    on("artStartTest",()=>begin("test"));on("artStartPractice",()=>begin("practice"));
  }
  function begin(which){
    const s=getStudent();if(!s||s.teacher){if(!s)askName(true);return;}
    stop();owner={name:s.name,cls:s.cls};mode=which;finished=false;
    items=shuffle(pool).slice(0,which==="test"?15:10).map(make);
    answers=new Array(items.length).fill(null);checked=new Array(items.length).fill(false);revealed=new Array(items.length).fill(false);
    i=0;started=Date.now();deadline=started+items.length*60000;draw();if(mode==="test")timer=setInterval(tick,1000);
  }
  function tick(){
    if(finished||mode!=="test")return;
    const left=Math.max(0,Math.ceil((deadline-Date.now())/1000)),el=document.getElementById("artTime");
    if(el)el.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
    if(!left)finish();
  }
  const btn=(id,cls,label,th,disabled=false)=>'<button type="button" class="bigbtn '+cls+'" id="'+id+'" '+(disabled?"disabled":"")+'>'+b(label,th)+'</button>';
  function draw(){
    const q=items[i];if(!q)return intro();
    const practice=mode==="practice",locked=practice&&(checked[i]||revealed[i]);setHash(i);
    const input=q.typed?'<label for="artTyped">'+b("Type your answer","พิมพ์คำตอบ")+'</label><input id="artTyped" type="text" autocomplete="off" maxlength="160" class="art-answer" value="'+esc(answers[i]||"")+'" '+(locked?"disabled":"")+'>':
      '<div class="opts" role="group" aria-label="Answer choices">'+q.options.map((o,k)=>'<button type="button" data-art-opt="'+k+'" aria-pressed="'+(answers[i]===k)+'" class="opt c'+k+' '+(locked?(o.correct?"right":"dim"):(answers[i]===k?"chosen":""))+'" '+(locked?"disabled":"")+'><span class="let">'+"ABCD"[k]+'</span><span>'+opt(o.v)+'</span></button>').join("")+'</div>';
    const feedback=locked?'<div class="answer-box">'+b(match(q,answers[i])&&!revealed[i]?"Correct!":"Correct answer:","คำตอบที่ถูกต้อง:")+' <span class="final">'+opt(q.correct)+'</span>'+(q.why?B(q.why):"")+'</div>':"";
    const media=q.img?'<div class="q-fig"><img src="'+esc(q.img)+'" alt="Question picture"></div>':q.fig?'<div class="q-fig">'+Art.fig(q.fig)+'</div>':"";
    const body='<div class="q-card"><div class="q-head"><span>'+b(practice?"Practise":"Unit test",practice?"ฝึกฝน":"แบบทดสอบ")+' · '+(i+1)+'/'+items.length+'</span>'+(practice?"":'<b id="artTime" aria-label="Time remaining"></b>')+'</div><div class="q-body"><div class="q-text">'+B(q.q)+'</div>'+media+input+(practice?'<div class="btnrow">'+btn("artCheck","green","Check answer","ตรวจคำตอบ",locked)+btn("artReveal","grey","Show answer","ดูคำตอบ",locked)+'</div>'+feedback:"")+'<p id="artNotice" role="status"></p></div></div><div class="nav">'+btn("artPrev","grey","Back","ย้อนกลับ",i===0)+'<span class="dots">'+(i+1)+' / '+items.length+'</span>'+btn("artNext","","Next","ถัดไป",i===items.length-1)+'</div><div class="btnrow">'+btn("artFinish","green",practice?"Finish practice":"Submit test",practice?"จบการฝึก":"ส่งคำตอบ")+'</div>';
    view().innerHTML=withSide(body,sideList(b("Questions","ข้อคำถาม"),items.map((_,k)=>answered(k)?"✓ "+b("Answered","ตอบแล้ว"):"· "+b("Not answered","ยังไม่ตอบ")),i));
    const field=document.getElementById("artTyped");if(field)field.oninput=()=>{answers[i]=field.value;const item=view().querySelector('.jump-options button[data-j="'+i+'"] span:last-child');if(item)item.innerHTML=answered(i)?"✓ "+b("Answered","ตอบแล้ว"):"· "+b("Not answered","ยังไม่ตอบ");};
    view().querySelectorAll("[data-art-opt]").forEach(x=>x.onclick=()=>{answers[i]=+x.dataset.artOpt;draw();});
    on("artPrev",()=>goQuestion(i-1));on("artNext",()=>goQuestion(i+1));onJump(goQuestion);
    on("artCheck",()=>{if(!answered(i)){document.getElementById("artNotice").textContent="Enter an answer first. / กรุณาตอบก่อน";return;}checked[i]=true;draw();});
    on("artReveal",()=>{revealed[i]=true;draw();});
    on("artFinish",()=>{const missing=items.filter((_,k)=>!answered(k)&&!revealed[k]).length;if(!missing||confirm(missing+" unanswered. Finish now? / ยังไม่ได้ตอบ "+missing+" ข้อ ต้องการส่งตอนนี้ไหม"))finish();});
    if(!practice)tick();
  }
  function goQuestion(k){if(k<0||k>=items.length)return;i=k;draw();}
  function finish(){
    if(finished||!items.length)return;finished=true;stop();
    const score=items.reduce((n,q,k)=>n+(!revealed[k]&&match(q,answers[k])?1:0),0),s=getStudent();
    if(s&&!s.teacher&&s.name===owner?.name&&s.cls===owner?.cls)saveScore({unit:Number(D.unit),section:"Arts: "+(mode==="test"?"Unit test":"Practice"),activity:mode==="test"?"Unit Test":"Typed practice",score,total:items.length,time:Math.min(items.length*60,Math.round((Date.now()-started)/1000))});
    view().innerHTML='<div class="panel"><h2>'+b("Your result","ผลคะแนน")+': '+score+'/'+items.length+'</h2><p>'+b("Review the correct answers below. Revealed answers are not counted as points.","ทบทวนคำตอบที่ถูกต้องด้านล่าง ข้อที่เปิดดูคำตอบไม่นับคะแนน")+'</p>'+items.map((q,k)=>'<details class="art-review"><summary>'+(k+1)+'. '+(match(q,answers[k])&&!revealed[k]?"✓":"○")+' '+B(q.q)+'</summary><p>'+b("Correct answer","คำตอบที่ถูกต้อง")+': '+opt(q.correct)+'</p>'+(q.why?'<p>'+B(q.why)+'</p>':"")+'</details>').join("")+'<div class="btnrow">'+btn("artRetry","green","Try again","ลองอีกครั้ง")+btn("artOther","grey",mode==="test"?"Practise":"Start test",mode==="test"?"ฝึกฝน":"เริ่มทดสอบ")+'</div></div>';
    on("artRetry",()=>begin(mode));on("artOther",()=>begin(mode==="test"?"practice":"test"));
  }
  intro();
}
