"""Adds the live demo layer to the Kiddash story deck and brings its speaker notes in line with the app. Usage: python3 -I inject.py <source.html> <out.html>"""
import sys

src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

css = r'''<style id="live-demo-style">
/* ---- Live demo layer: the real Kiddash app, embedded twice (added for the published deck) ---- */
#liveOpen{position:absolute;right:92px;bottom:14px;z-index:3;display:none;padding:9px 18px;border:2px solid #3E322A;border-radius:999px;background:#F6C35A;color:#3E322A;font:700 17px/1.2 Nunito,Arial,sans-serif;box-shadow:3px 3px 0 #3E322A;cursor:pointer}
#liveOpen:hover{background:#ffd27a}
body.demo-slide #liveOpen{display:block}
body.live #liveOpen{display:none}
#live{position:absolute;inset:0;z-index:4;display:none;background:#FFFBF4;color:#3E322A;font-family:Nunito,Arial,sans-serif}
body.live #live{display:block}
#liveBar{position:absolute;left:24px;right:24px;top:10px;height:44px;display:flex;align-items:center;justify-content:space-between;gap:12px}
#liveTitle{font-size:20px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#liveBar div{display:flex;gap:8px;align-items:center}
#liveClock{font-size:14px;font-weight:700;color:#5F7F68;white-space:nowrap;margin-right:6px}
#liveClock.late{padding:6px 12px;border-radius:999px;background:#F79A8B;color:#3E322A}
#live button,#live a.btn{padding:7px 14px;border:2px solid #3E322A;border-radius:999px;background:#fff;color:#3E322A;font:700 14px/1.2 Nunito,Arial,sans-serif;text-decoration:none;cursor:pointer}
#live button:hover,#live a.btn:hover{background:#E2EADE}
#live button[aria-pressed="true"]{background:#E2EADE}
#live button:disabled{opacity:.35;cursor:default}
#livePhones{position:absolute;left:0;right:0;top:62px;display:flex;justify-content:center;gap:34px}
/* The app keeps its real 402 x 874 layout and is scaled as a whole to fit the 720px stage. */
.live-phone{--k:.7;margin:0;display:flex;flex-direction:column;align-items:center;gap:5px}
.live-phone[hidden],#liveGuide[hidden]{display:none}
.live-phone figcaption{font-size:14px;font-weight:700;color:#5F7F68;letter-spacing:.04em}
.live-screen{width:calc(402px*var(--k));height:calc(874px*var(--k));overflow:hidden;border:2px solid #3E322A;border-radius:26px;background:#fff;box-shadow:4px 4px 0 #3E322A}
.live-screen iframe{width:402px;height:874px;border:0;transform:scale(var(--k));transform-origin:0 0}
#liveGuide{width:calc(402px*.7);align-self:center;font-size:19px;line-height:1.45}
#liveGuide b.h{display:block;margin-bottom:10px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#5F7F68}
#liveGuide ol{margin:0;padding-left:22px}
#liveGuide li{margin-bottom:9px}
#liveGuide i{font-style:normal;font-weight:700;color:#5F7F68}
#liveGuide #liveJump{margin-top:6px;background:#F6C35A;font-size:16px;padding:9px 16px;box-shadow:3px 3px 0 #3E322A}
#liveGuide small{display:block;margin-top:14px;font-size:13px;line-height:1.4;color:#6B5A4C}
#liveOffline{position:absolute;inset:80px 120px;display:grid;place-items:center;text-align:center;font-size:24px;line-height:1.5}
#liveOffline code{background:#E2EADE;border-radius:6px;padding:2px 8px;font-size:20px}
body.blank #live{visibility:hidden}
@media print{#live,#liveOpen{display:none!important}}
</style>'''

markup = r'''<button id="liveOpen" type="button">▶ Live demo <span aria-hidden="true">(D)</span></button><div id="live" role="region" aria-label="Live demo" aria-hidden="true"><div id="liveBar"><span id="liveTitle"></span><div><span id="liveClock" title="The demo clock runs in real time from 2:50 PM"></span><button type="button" id="livePrev" aria-label="Previous slide">←</button><button type="button" id="liveNext" aria-label="Next slide">→</button><button type="button" id="liveReset">Reset demo</button><button type="button" id="liveDirector" aria-pressed="false">Director</button><button type="button" id="liveReload">Reload phones</button><button type="button" id="liveClose">Back to slide</button></div></div><div id="livePhones"></div></div>'''

js = r'''<script>
/* Live demo layer. On the three demo slides, "Live demo" (or D) covers the stage with the real
   app: the teacher's phone and the parent's phone, side by side. Both frames are the same site
   in the same browser, so they share the app's data and update each other with no server.
   The frames are created the first time the layer opens and kept, so the demo carries on from
   one act to the next. */
(()=>{
 // slide index → the act: where each phone starts, and what to do (kept short for the room).
 const ACTS={
  3:{title:'Live demo 01 · A parent says they’ll be late',teacher:'teacher',parent:'parent/late',
     steps:['<i>Parent</i>: choose a time on the wheels, then <b>Send update</b>.','<i>Teacher</i>: the late card appears under <b>Needs attention</b>.','<i>Teacher</i>: open the card and send a preset reply.']},
  4:{title:'Live demo 02 · The late pickup rings, then the parent arrives',teacher:'teacher',parent:'parent',jump:'Jump to 3:35 PM',
     steps:['Tap <b>Jump to 3:35 PM</b> below: Justin’s card rings.','<i>Teacher</i>: tap <b>I’m ready →</b>.','<i>Parent</i>: slide <b>I’m at school</b> to the end.','<i>Teacher</i>: <b>Arrived</b> goes up and Justin joins the list.']},
  5:{title:'Live demo 03 · Scan, check, confirm',teacher:'teacher/scan',parent:'parent/pass',
     steps:['<i>Teacher</i>: <b>Use demo code for Justin</b> (or scan with a camera).','<i>Teacher</i>: check the pair, then <b>Matches →</b>.','<i>Teacher</i>: <b>Confirm handoff</b>. <i>Parent</i>: “Together again.”']}
 };
 const APP='../';                      // the app is published one level above /slides/
 const layer=$('live'), phones=$('livePhones');
 const served=location.protocol==='http:'||location.protocol==='https:';
 let frames=null, shownAct=-1, director=false;

 function phone(label,title,allow){
  const fig=document.createElement('figure');fig.className='live-phone';
  const cap=document.createElement('figcaption');cap.textContent=label;
  const box=document.createElement('div');box.className='live-screen';
  const frame=document.createElement('iframe');frame.title=title;if(allow)frame.allow=allow;
  box.append(frame);fig.append(cap,box);return {fig,frame};
 }
 function build(){
  if(!served){
   const note=document.createElement('p');note.id='liveOffline';
   note.innerHTML='The live demo needs the app next to the deck.<br>Open the published site, or run <code>npm run dev</code> and open <code>/slides/index.html</code>.';
   phones.replaceWith(note);frames={};return;
  }
  const t=phone('TEACHER · MS. CHEN','Kiddash, teacher side','camera');
  const d=phone('DEMO DIRECTOR','Kiddash demo director');
  const p=phone('PARENT · DAVID HAN','Kiddash, parent side');
  const guide=document.createElement('div');guide.id='liveGuide';
  d.fig.hidden=true;
  phones.append(t.fig,guide,d.fig,p.fig);
  frames={teacher:t.frame,parent:p.frame,director:d,guide};
 }
 function showAct(i){
  const act=ACTS[i];if(!act)return;
  $('liveTitle').textContent=act.title;
  if(!frames.teacher)return;
  frames.guide.innerHTML='<b class="h">What to do</b><ol>'+act.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+(act.jump?'<button type="button" id="liveJump">'+act.jump+'</button>':'')+'<small>Keys typed in a phone go to the app. Use ← → above to change slide.</small>';
  const jump=$('liveJump');if(jump)jump.onclick=()=>pressDirector(act.jump,jump);
  if(i!==shownAct){frames.teacher.src=APP+act.teacher;frames.parent.src=APP+act.parent;shownAct=i;}
 }
 // The demo director page is on the same site, so the deck can press its buttons for the
 // presenter: it loads the director in its (hidden) frame and clicks the button with that name.
 function pressDirector(name,from){
  const frame=frames.director.frame;
  const press=(tries)=>{
   const doc=frame.contentDocument;
   const button=doc&&Array.from(doc.querySelectorAll('button')).find(b=>b.textContent.trim().startsWith(name));
   if(button){button.click();if(from){const label=from.dataset.label||(from.dataset.label=from.textContent);from.textContent='✓ Done';setTimeout(()=>{from.textContent=label},1500)}}
   else if(tries>0)setTimeout(()=>press(tries-1),250);
   else if(from)from.textContent='Open Director and tap it there';
  };
  if(!frame.getAttribute('src'))frame.src=APP+'dev';
  press(24);
 }
 function open(){if(!ACTS[at])return;if(!frames)build();showAct(at);document.body.classList.add('live');layer.setAttribute('aria-hidden','false');$('liveClose').focus();}
 function close(){document.body.classList.remove('live');layer.setAttribute('aria-hidden','true');}
 function toggleDirector(){
  if(!frames||!frames.director)return;
  director=!director;$('liveDirector').setAttribute('aria-pressed',String(director));
  frames.director.fig.hidden=!director;frames.guide.hidden=director;
  if(director&&!frames.director.frame.getAttribute('src'))frames.director.frame.src=APP+'dev';
 }

 // Follow the deck: the button shows on demo slides, and the layer follows 4 → 5 → 6.
 const deckRender=render;
 render=function(){
  deckRender();
  const demo=Boolean(ACTS[at]);
  document.body.classList.toggle('demo-slide',demo);
  if(document.body.classList.contains('live')){if(demo)showAct(at);else close();}
  $('livePrev').disabled=at===0;$('liveNext').disabled=at===ss.length-1;
 };

 // The app's demo clock starts at 2:50 PM and runs in real time, so a deck left open for a long
 // rehearsal drifts: past 4:30 PM pickup codes expire. Show the time, and say so when it is late.
 function demoTime(){
  try{
   const db=JSON.parse(localStorage.getItem('kiddash:mock-db')), c=db&&db.clock;
   if(!c)return null;
   return new Date(new Date(c.demoAnchor).getTime()+(Date.now()-c.realAnchor));
  }catch{return null}
 }
 function tickClock(){
  const el=$('liveClock'), t=demoTime();
  if(!t||!document.body.classList.contains('live')){el.textContent='';return}
  const late=t.getHours()*60+t.getMinutes()>=16*60;
  el.classList.toggle('late',late);
  el.textContent=(late?'Demo time ':'Demo time ')+t.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+(late?' · press Reset demo':'');
 }
 setInterval(tickClock,1000);

 $('liveOpen').onclick=open;$('liveClose').onclick=close;
 $('livePrev').onclick=()=>go(at-1);$('liveNext').onclick=()=>go(at+1);
 $('liveDirector').onclick=toggleDirector;
 $('liveReset').onclick=()=>{if(!frames||!frames.director)return;pressDirector('Reset to the official demo',$('liveReset'));shownAct=-1;setTimeout(()=>showAct(at),900);};
 $('liveReload').onclick=()=>{if(!frames||!frames.teacher)return;const act=ACTS[at];frames.teacher.src=APP+act.teacher;frames.parent.src=APP+act.parent;};
 document.addEventListener('keydown',e=>{
  if(e.target.closest?.('textarea,input,select,[contenteditable="true"]')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key.toLowerCase()==='d'){document.body.classList.contains('live')?close():open();}
  else if(e.key==='Escape')close();
 });
 render();
})();
</script>'''

# ---- Speaker notes for the solution slide and the three demo acts, rewritten for the app as it
# is now (the generated deck's notes describe the older Figma prototype). Keys are slide numbers
# counted from 0. `script` is what is said and done; `cues` are the presenters' own reminders.
APP_SOURCE = ('Kiddash web prototype in this repository (the embedded live demo), running on mock data '
              'in the browser. Steps: USER_FLOW.md. People and data are fictional.')
GCC = ('\nAssertion–evidence guidance: CMU Global Communication Center, Designing Effective Slide '
       'Presentations, https://www.youtube.com/watch?v=kbdO7adBRFE (4:40–6:15).')
NOTES = {
    2: {
        'script': (
            "Our value proposition is simple: parents know their update was received, and teachers know which "
            "child needs them next. Kiddash does that with one shared pickup journey. For David, the interface keeps the next "
            "action visible: send a delay, say he is at school, or show his pickup code. A regular pickup needs no "
            "location sharing at all. For Ms. Chen, the home screen puts the children who need attention at the top, "
            "above three counts: not arrived, arrived and picked up. The child stays at the center of the message and "
            "the handoff. Our design keeps arrival, identity checking and final confirmation as separate steps. The "
            "intended value is less coordination work for adults and a more understandable experience for families. "
            "We will now demonstrate those decisions through David and Ms. Chen, using the working prototype."),
        'cues': ("下一页开始是内嵌的真实 app，不再切换到 Figma。在第 4、5、6 页按 D（或点右下角 Live demo）打开两台手机："
                 "左边老师、右边家长。三名角色：Narrator、David（家长）、Ms. Chen（老师）。只有两人时 Narrator 兼任老师。"
                 "开讲前：在演示层点 Director → Reset to the official demo。"),
        'sources': APP_SOURCE + ' Diagrams illustrate design behavior, not measured outcomes.',
    },
    3: {
        'title': 'Demo act 1: delay and reply',
        'script': (
            "NARRATOR: David is still at work, and he is going to be late. This is where pickup usually goes wrong: "
            "the message goes somewhere, Ms. Chen stands at the gate with Justin, and nobody knows whether to wait. "
            "Watch what happens instead.\n"
            "DAVID: I am going to be twenty minutes late. I need Ms. Chen to know before she starts looking for me.\n"
            "[Parent phone, Running late: the wheels already show 20 min. Scroll them once, tap 20 min. Pause on the new time, 3:15 to 3:35 PM, and the message preview.]\n"
            "DAVID: I can see exactly what I am sending, which child it concerns, and that only Ms. Chen gets it.\n"
            "[Tap Send update. The screen says “Update delivered.”]\n"
            "NARRATOR: The update is delivered. The screen does not claim the teacher has read it, and it says plainly that sending this message does not turn on location sharing.\n"
            "MS. CHEN: A card for Justin has appeared under Needs attention, with his new time. I will answer with one tap.\n"
            "[Teacher phone: open Justin's late card, tap “Got it, see you at 3:35 PM.”]\n"
            "NARRATOR: The reply is attached to Justin's pickup, so Ms. Chen never has to match a loose message to a family.\n"
            "[Parent phone, Pickup tab: Ms. Chen's reply is shown under the picture.]"),
        'cues': ("按 D 打开演示层。家长手机已停在迟到页，老师手机在 Pickup。\n"
                 "用满 2 分钟：开场 20 秒，选时间并读预览 35 秒，发送并说明送达状态 25 秒，老师端看卡片并回复 30 秒，回家长端看到回复 10 秒。\n"
                 "家长端看回复：点手机底部的 Pickup。两台手机在同一个浏览器里共享模拟数据，所以会实时互相更新；"
                 "这不是联网后端，不要说成“服务器实时同步”。时间是演示时钟（2:50 PM 起），不是真实时间。\n"
                 "不要再说“start pickup / manual updates”，现在的主流程没有这一步。"),
        'sources': APP_SOURCE + ' Screens: parent Running late (P20), Update delivered (P21); teacher Pickup (T01) late card and private chat presets.' + GCC,
    },
    4: {
        'title': 'Demo act 2: the late pickup rings, then arrival',
        'script': (
            "NARRATOR: Twenty minutes later it is 3:35, the time David gave. Ms. Chen has nineteen other children and has not been watching the clock.\n"
            "[Middle column: tap Jump to 3:35 PM. On the teacher phone Justin's card moves to the top and rings, with a banner: “Justin H.’s dad is due now · North gate”.]\n"
            "MS. CHEN: I did not have to remember who was late. Kiddash tells me the moment Justin's dad is due, and it is about Justin, not a loose message.\n"
            "[Teacher phone: tap I’m ready → (or swipe the card right). The card clears.]\n"
            "NARRATOR: Ms. Chen brings Justin to the gate exactly when he is needed. He is not left waiting, and she is not left guessing.\n"
            "DAVID: I am at the North gate now.\n"
            "[Parent phone: slide I’m at school to the end. David's pin rides the road to the gate, then his pickup code opens.]\n"
            "MS. CHEN: Arrived just went from zero to one, and Justin is in the list with his dad's name.\n"
            "NARRATOR: Notice the distinction. The parent has arrived, but pickup is not complete. Nothing is recorded until the teacher checks the adult and confirms the handoff."),
        'cues': ("演示层里点顶部的 → 进入这一幕。两台手机会自动回到各自的 Pickup。\n"
                 "这是“saves the day”的一幕：先点中间栏的 Jump to 3:35 PM，老师手机上 Justin 的卡片开始响铃。\n"
                 "跳时间并讲解 30 秒，老师点 I’m ready 20 秒，家长滑动签到并出示取件码 40 秒，老师端 Arrived 15 秒，收尾 15 秒。\n"
                 "响铃只是屏幕上的跳动和发光，手机不会真的响，不要说“老师手机响了”。时间是演示时钟，由我们手动跳到 3:35。\n"
                 "点 I’m ready 不会给家长发消息；想展示“再等 5 分钟”的消息就点 ← 5 more minutes，但要多花 20 秒。\n"
                 "响铃时点卡片本身可以打开聊天回复。滑动签到滑到一半松手会弹回。"),
        'sources': APP_SOURCE + ' Screens: teacher Pickup (T01) ringing late card and banner, Arrived queue; parent Pickup (P01) slide to check in, pickup code (P08). The ring is on-screen only; the clock is a demo clock moved by the presenter.' + GCC,
    },
    5: {
        'script': (
            "DAVID: Here is my pickup code.\n"
            "MS. CHEN: I will scan it, then compare the person in front of me with the pickup record.\n"
            "[Teacher phone, Scan pickup code: tap Use demo code for Justin. Pause on the pair: Justin H., and David Han, Dad, Authorized.]\n"
            "NARRATOR: The code gives the teacher a record to check. It does not release the child.\n"
            "MS. CHEN: This is David, Justin's authorized pickup adult. They match.\n"
            "[Tap Matches. Stop on “Hand Justin to David, then confirm below.”]\n"
            "NARRATOR: If the person did not match, Ms. Chen would choose Doesn't match, keep Justin with her and ask the school office. Here she completes the physical handoff first.\n"
            "MS. CHEN: Justin is now with David. I will confirm the handoff.\n"
            "[Tap Confirm handoff. Teacher: “Justin is picked up.” and Picked up is now 1. Parent, Pickup tab: “Together again.”]\n"
            "DAVID: We are together again.\n"
            "NARRATOR: That is the experience we want to test: a change of plan handled in context, with a deliberate final confirmation."),
        'cues': ("点顶部的 → 进入这一幕：老师手机直接打开扫码页，家长手机显示取件码。\n"
                 "扫码展示 30 秒，身份核对 35 秒，异常分支说明 15 秒，确认交接和结果 40 秒。\n"
                 "同一块屏幕上相机扫不了另一台“手机”，所以用 Use demo code for Justin；它只对 Justin 有效，家长保持 David Han。"
                 "老师手机可能先弹出相机权限提示，点不允许也不影响演示码。\n"
                 "统一说 pickup code，不说 pickup pass。取件码是模拟凭证。屏幕上的时间是演示时钟，不按真实经过时间解释。"),
        'sources': APP_SOURCE + ' Screens: teacher Scan (T05), identity check and Confirm handoff, handoff recorded (T07); parent “Together again.” (P09). Explicit confirmation is required. No biometric identification or proven safety improvement is claimed.' + GCC,
    },
}

NOTES[7] = {
    'script': (
        "Our top competitor is Pikmykid. It already runs school dismissal: pickup changes, notifications and records, "
        "for the whole school at once. We are not presenting those as inventions. Kiddash is different in one way: it is "
        "built around a single teacher's next decision about a single child. You just saw it. The late update arrived "
        "attached to Justin, the reminder rang when his dad was due, and the handoff needed a deliberate check and "
        "confirmation. Our hypothesis is that this sequence is easier to follow during a busy pickup. We have not yet run "
        "a head-to-head usability study. The pilot should test task completion, missed steps and perceived teacher "
        "effort, while respecting the incumbent's existing strengths."),
}

# Slide text that described the old prototype. Each pair is (text in the generated deck, new text).
SLIDE_TEXT = [
    ('Live demo 01 · 3:00–5:00 · Delay update and manual departure update',
     'Live demo 01 · 3:00–5:00 · Delay update and the teacher’s reply'),
    ('Teachers can respond to an arrival<br>in the child’s context.',
     'Teachers are prompted at the right moment,<br>in the child’s context.'),
    ('Justin’s dad has arrived.', '3:35 PM · Justin’s dad is due.'),
    ('Ms. Chen replies:<br>“I’m getting Justin ready.”',
     'Ms. Chen taps “I’m ready”<br>and brings Justin to the gate.'),
    ('Live demo 02 · 5:00–7:00 · Arrival update and teacher response',
     'Live demo 02 · 5:00–7:00 · The late pickup rings, then check-in at the gate'),
    # Slide 3: the value proposition, stated on the slide.
    ('font-size:44px;font-weight:700;color:#5F7F68;--delay:0ms">Justin’s pickup</div>',
     'font-size:31px;line-height:1.25;font-weight:700;color:#5F7F68;--delay:0ms">Parents know their update was received.<br>Teachers know which child needs them next.</div>'),
    # Slide 8: say the difference in so many words.
    ('Pickup changes, notifications and dismissal records',
     'Runs dismissal for the whole school: changes, notifications, records'),
    ('Kiddash’s demonstrated workflow', 'Kiddash · one teacher’s next step for one child'),
    ('Prototype workflow · The following live demo shows each step.',
     'Working prototype · The following live demo shows each step.'),
]

import json

start = s.index('const notes=') + len('const notes=')
notes, length = json.JSONDecoder().raw_decode(s[start:])
assert len(notes) == 9, 'the deck no longer has nine slides: check NOTES, SLIDE_TEXT and ACTS'
for index, change in NOTES.items():
    notes[index].update(change)
s = s[:start] + json.dumps(notes, ensure_ascii=False) + s[start + length:]
for old, new in SLIDE_TEXT:
    assert old in s, 'slide text not found: ' + old
    s = s.replace(old, new)

# The deck's own script holds a second page (the presenter window) as a string, so the real
# </head> and </main> are the first ones and the real end of the document is the last one.
i = s.index('</head>')
s = s[:i] + css + s[i:]
i = s.index('</main>')
assert i < s.index('<script>'), 'expected the stage to close before the script'
s = s[:i] + markup + s[i:]
i = s.rindex('</body></html>')
s = s[:i] + js + s[i:]
a = '← → Navigate &nbsp; P Presenter &nbsp; F Fullscreen &nbsp; B Blank'
assert a in s
s = s.replace(a, a + ' &nbsp; D Live demo', 1)
open(out, 'w', encoding='utf-8').write(s)
print('written', len(s))
