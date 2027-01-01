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
    return {...q, correct, options:shuffle(q.options.map((v,k)=>({v,correct:k===q.answer,...(q.optionPics?.[k]?{img:q.optionPics[k]}:{})}))),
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
  let mode="", items=[], answers=[], checked=[], revealed=[], flagged=[], i=0, timer=null, started=0, deadline=0, finished=false, owner=null, runId="";
  // Arts is hosted alongside the other subjects on the same origin. Use a subject-specific key,
  // scoped by unit and the selected pupil, and retain the exact shuffled items and option order.
  const pupil=()=>{const s=getStudent();return s&&!s.teacher&&s.name&&s.cls?{name:s.name,cls:s.cls}:null;};
  const same=(a,b)=>!!a&&!!b&&a.name===b.name&&a.cls===b.cls;
  const draftKey=s=>"artsTestRun_"+String(D.unit)+"_"+encodeURIComponent(String(s.name))+"|"+encodeURIComponent(String(s.cls));
  const newId=()=>typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);
  const readDraft=s=>s?store.get(draftKey(s),null):null;
  function valid(d,s) {
    return d&&d.v===1&&String(d.unit)===String(D.unit)&&same(d.owner,s)&&typeof d.id==="string"&&
      (d.status==="active"||d.status==="submitted")&&Array.isArray(d.items)&&d.items.length>0&&d.items.length<=15&&
      d.items.every(q=>q&&q.q&&Array.isArray(q.options)&&q.options.length>=2&&q.options.filter(o=>o?.correct).length===1)&&
      Array.isArray(d.answers)&&d.answers.length===d.items.length&&Array.isArray(d.flagged)&&d.flagged.length===d.items.length&&
      Number.isFinite(d.started)&&Number.isFinite(d.deadline)&&d.deadline>=d.started&&
      Number.isInteger(d.i)&&d.i>=0&&d.i<d.items.length;
  }
  function persist(status="active",replace=false) {
    if(mode!=="test"||!owner||!items.length||!runId)return false;
    const old=readDraft(owner);
    if(!replace&&old&&(old.id!==runId||old.status==="submitted"))return false;
    store.set(draftKey(owner),{v:1,unit:D.unit,id:runId,owner,status,items,answers,flagged,i,started,deadline});
    return true;
  }
  function restore(d,s) {
    stop();owner=s;mode="test";runId=d.id;items=d.items;answers=d.answers;flagged=d.flagged;
    checked=new Array(items.length).fill(false);revealed=new Array(items.length).fill(false);
    i=d.i;started=d.started;deadline=d.deadline;finished=d.status==="submitted";
    if(finished){result();return;}
    if(deadline<=Date.now()){finish();return;}
    draw();timer=setInterval(tick,1000);
  }
  function guarded() {
    if(same(pupil(),owner))return true;
    stop();if(typeof go==="function"){go(0);}else intro();
    return false;
  }
  const stop=()=>{if(timer)clearInterval(timer);timer=null;};
  cleanup=()=>{if(!finished)persist();stop();};
  const answered=k=>answers[k]!==null && answers[k]!==undefined && String(answers[k]).trim()!=="";
  const qState=k=>(flagged[k]?"⚑ ":"")+(answered(k)?"✓ "+b("Answered","ตอบแล้ว"):"· "+b("Not answered","ยังไม่ตอบ"));
  const flagList=()=>flagged.flatMap((yes,k)=>yes?[k]:[]);
  function intro(){
    stop();const s=pupil(),d=readDraft(s);if(valid(d,s)){restore(d,s);return;}setHash(0);
    const count=Math.min(15,pool.length);
    view().innerHTML='<div class="panel"><h2>'+b("Unit test","แบบทดสอบ")+'</h2><p>'+b("A new set of questions from your unit. Type short answers or choose from the options when a question needs a picture or a list.","โจทย์ชุดใหม่จากหน่วยนี้ พิมพ์คำตอบสั้น ๆ หรือเลือกคำตอบเมื่อมีรูปภาพหรือตัวเลือก")+'</p><p>'+b(count+" questions · "+count+" minutes · Change answers before submitting.",count+" ข้อ · "+count+" นาที · เปลี่ยนคำตอบได้ก่อนส่ง")+'</p><div class="btnrow"><button class="bigbtn green" id="artStartTest">'+b("Start test","เริ่มทำแบบทดสอบ")+'</button><button class="bigbtn grey" id="artStartPractice">'+b("Practise first","ฝึกก่อนทำแบบทดสอบ")+'</button></div></div>';
    on("artStartTest",()=>begin("test"));on("artStartPractice",()=>begin("practice"));
  }
  function begin(which){
    const s=pupil();if(!s){if(!getStudent())askName(true);return;}
    const old=readDraft(s);if(which==="test"&&valid(old,s)&&old.status==="active"){restore(old,s);return;}
    stop();owner=s;mode=which;finished=false;runId=newId();
    items=shuffle(pool).slice(0,which==="test"?15:10).map(make);
    answers=new Array(items.length).fill(null);checked=new Array(items.length).fill(false);revealed=new Array(items.length).fill(false);flagged=new Array(items.length).fill(false);
    i=0;started=Date.now();deadline=started+items.length*60000;persist("active",true);draw();alignSourceArt();timer=setInterval(tick,1000);
  }
  function tick(){
    if(finished||!guarded()||mode!=="test")return;
    const left=Math.max(0,Math.ceil((deadline-Date.now())/1000)),el=document.getElementById("artTime");
    if(el)el.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
    if(!left)finish();
  }
  const btn=(id,cls,label,th,disabled=false)=>'<button type="button" class="bigbtn '+cls+'" id="'+id+'" '+(disabled?"disabled":"")+'>'+b(label,th)+'</button>';
  function draw(){
    if(!guarded())return;const q=items[i];if(!q)return intro();
    const practice=mode==="practice",locked=practice&&(checked[i]||revealed[i]);setHash(i);
    const input=q.typed?'<label for="artTyped">'+b("Type your answer","พิมพ์คำตอบ")+'</label><input id="artTyped" type="text" autocomplete="off" maxlength="160" class="art-answer" value="'+esc(answers[i]||"")+'" '+(locked?"disabled":"")+'>':
      '<div class="opts'+(q.options.some(o=>o.img)?" art-option-grid":"")+'" role="group" aria-label="Answer choices">'+q.options.map((o,k)=>'<button type="button" data-art-opt="'+k+'" aria-pressed="'+(answers[i]===k)+'" class="opt '+(o.img?'pic ':'')+'c'+k+' '+(locked?(o.correct?"right":"dim"):(answers[i]===k?"chosen":""))+'" '+(locked?"disabled":"")+'><span class="let">'+"ABCD"[k]+'</span><span>'+(o.img?assetImage(o.img,'',true,'art-option-img'):'')+opt(o.v)+'</span></button>').join("")+'</div>';
    const feedback=locked?'<div class="answer-box">'+b(match(q,answers[i])&&!revealed[i]?"Correct!":"Correct answer:","คำตอบที่ถูกต้อง:")+' <span class="final">'+opt(q.correct)+'</span>'+(q.why?B(q.why):"")+'</div>':"";
    const media=q.img?'<div class="q-fig">'+(q.img==="img/unit5/q-storyboards.svg"?assetImage(q.img,"Question picture",true)+'<a class="picture-zoom" href="img/unit5/q-storyboards.svg?v=20270102p101" target="_blank" rel="noopener">'+B(["🔍 Open picture big","ดูภาพใหญ่"])+'</a>':'<img src="'+esc(q.img)+'" alt="Question picture">')+'</div>':q.fig?'<div class="q-fig">'+Art.fig(q.fig)+'</div>':"";
    const flags=flagList();
    const tools=practice?"":'<div class="art-flagbar"><button type="button" class="bigbtn '+(flagged[i]?'green':'grey')+'" id="artFlag" aria-pressed="'+!!flagged[i]+'">'+b(flagged[i]?"⚑ Flagged: remove flag":"⚐ Flag for review",flagged[i]?"ยกเลิกธง":"ทำเครื่องหมายไว้ทบทวน")+'</button><div class="art-flaglist">'+b("Flagged questions: "+flags.length,"ข้อที่ทำเครื่องหมาย: "+flags.length)+(flags.length?'<div class="art-flagchips">'+flags.map(k=>'<button type="button" data-art-flag-jump="'+k+'" aria-label="Go to flagged question '+(k+1)+'">'+(k+1)+'</button>').join("")+'</div>':"")+'</div></div>';
    const body='<div class="q-card"><div class="q-head"><span>'+b(practice?"Practise":"Unit test",practice?"ฝึกฝน":"แบบทดสอบ")+' · '+(i+1)+'/'+items.length+'</span>'+(practice?"":'<b id="artTime" aria-label="Time remaining"></b>')+'</div><div class="q-body"><div class="q-text">'+B(q.q)+'</div>'+media+input+(practice?'<div class="btnrow">'+btn("artCheck","green","Check answer","ตรวจคำตอบ",locked)+btn("artReveal","grey","Show answer","ดูคำตอบ",locked)+'</div>'+feedback:"")+'<p id="artNotice" role="status"></p></div></div>'+tools+'<div class="nav">'+btn("artPrev","grey","Back","ย้อนกลับ",i===0)+'<span class="dots">'+(i+1)+' / '+items.length+'</span>'+btn("artNext","","Next","ถัดไป",i===items.length-1)+'</div><div class="btnrow">'+btn("artFinish","green",practice?"Finish practice":"Submit test",practice?"จบการฝึก":"ส่งคำตอบ")+'</div>';
    view().innerHTML=withSide(body,sideList(b("Questions","ข้อคำถาม"),items.map((_,k)=>qState(k)),i));
    const field=document.getElementById("artTyped");if(field)field.oninput=()=>{if(!guarded())return;answers[i]=field.value;persist();const item=view().querySelector('.jump-options button[data-j="'+i+'"] span:last-child');if(item)item.innerHTML=qState(i);};
    view().querySelectorAll("[data-art-opt]").forEach(x=>x.onclick=()=>{if(!guarded())return;answers[i]=+x.dataset.artOpt;persist();draw();});
    on("artFlag",()=>{if(!guarded())return;flagged[i]=!flagged[i];persist();draw();document.getElementById("artFlag")?.focus();});
    view().querySelectorAll("[data-art-flag-jump]").forEach(x=>x.onclick=()=>goQuestion(+x.dataset.artFlagJump));
    on("artPrev",()=>goQuestion(i-1));on("artNext",()=>goQuestion(i+1));onJump(goQuestion);
    on("artCheck",()=>{if(!guarded())return;if(!answered(i)){document.getElementById("artNotice").textContent="Enter an answer first. / กรุณาตอบก่อน";return;}checked[i]=true;draw();});
    on("artReveal",()=>{if(!guarded())return;revealed[i]=true;draw();});
    on("artFinish",()=>{if(!guarded())return;const missing=items.filter((_,k)=>!answered(k)&&!revealed[k]).length,count=flagList().length;
      if(!(missing||count)||confirm(missing+" unanswered, "+count+" flagged. Finish now? / ยังไม่ได้ตอบ "+missing+" ข้อ ทำเครื่องหมาย "+count+" ข้อ ต้องการส่งตอนนี้ไหม"))finish();});
    if(!practice)tick();
  }
  function goQuestion(k){if(!guarded()||k<0||k>=items.length)return;i=k;persist();draw();if(items[i].img==="img/unit5/q-storyboards.svg")requestAnimationFrame(scrollToStoryboard);alignSourceArt();}
  function finish(){
    if(finished||!items.length||!guarded())return;finished=true;stop();
    // Mark the same local run submitted before queuing its result, so refresh and another tab
    // cannot submit an already-completed run again. Keep the established score row schema.
    const shouldScore=mode!=="test"||persist("submitted");
    if(mode==="test"&&!shouldScore){const saved=readDraft(owner);if(valid(saved,owner)){restore(saved,owner);return;}}
    const score=items.reduce((n,q,k)=>n+(!revealed[k]&&match(q,answers[k])?1:0),0),s=getStudent();
    if(shouldScore&&s&&!s.teacher&&same(pupil(),owner))saveScore({unit:Number(D.unit),section:"Arts: "+(mode==="test"?"Unit test":"Practice"),activity:mode==="test"?"Unit Test":"Typed practice",score,total:items.length,time:Math.max(0,Math.min(items.length*60,Math.round((Date.now()-started)/1000)))});
    result();
  }
  function result(){
    const score=items.reduce((n,q,k)=>n+(!revealed[k]&&match(q,answers[k])?1:0),0);
    view().innerHTML='<div class="panel"><h2>'+b("Your result","ผลคะแนน")+': '+score+'/'+items.length+'</h2><p>'+b("Review the correct answers below. Revealed answers are not counted as points.","ทบทวนคำตอบที่ถูกต้องด้านล่าง ข้อที่เปิดดูคำตอบไม่นับคะแนน")+'</p>'+items.map((q,k)=>'<details class="art-review"><summary>'+(k+1)+'. '+(match(q,answers[k])&&!revealed[k]?"✓":"○")+' '+B(q.q)+'</summary><p>'+b("Correct answer","คำตอบที่ถูกต้อง")+': '+opt(q.correct)+'</p>'+(q.why?'<p>'+B(q.why)+'</p>':"")+'</details>').join("")+'<div class="btnrow">'+btn("artRetry","green","Try again","ลองอีกครั้ง")+btn("artOther","grey",mode==="test"?"Practise":"Start test",mode==="test"?"ฝึกฝน":"เริ่มทดสอบ")+'</div></div>';
    on("artRetry",()=>begin(mode));on("artOther",()=>begin(mode==="test"?"practice":"test"));
  }
  intro();
}
