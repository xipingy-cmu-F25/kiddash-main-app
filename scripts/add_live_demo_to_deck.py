"""Adds the live demo layer to the Kiddash story deck, brings its speaker notes in line with the app, and replaces the slide 7 placeholder with the landing page analytics (two slides). Usage: python3 -I inject.py <source.html> <out.html>"""
import re
import base64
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
/* Title slide: the “on air” dot after the vision's last word. */
.live-dot{display:inline-block;width:.2em;height:.2em;margin-left:.16em;border-radius:50%;background:#DE7462;vertical-align:.1em;animation:livePulse 1.6s ease-in-out infinite}
@keyframes livePulse{0%{box-shadow:0 0 0 0 #DE746288}70%{box-shadow:0 0 0 .22em #DE746200}100%{box-shadow:0 0 0 0 #DE746200}}
body.still .live-dot{animation:none}
@media(prefers-reduced-motion:reduce){.live-dot{animation:none}}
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
            "NARRATOR: Delivered. And notice what did not happen: sending a delay did not switch on location sharing. David shares nothing he did not choose to.\n"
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
            "NARRATOR: That is Kiddash. A change of plan that never got lost, and a child who left only when the teacher said so."),
        'cues': ("点顶部的 → 进入这一幕：老师手机直接打开扫码页，家长手机显示取件码。\n"
                 "扫码展示 30 秒，身份核对 35 秒，异常分支说明 15 秒，确认交接和结果 40 秒。\n"
                 "同一块屏幕上相机扫不了另一台“手机”，所以用 Use demo code for Justin；它只对 Justin 有效，家长保持 David Han。"
                 "老师手机可能先弹出相机权限提示，点不允许也不影响演示码。\n"
                 "统一说 pickup code，不说 pickup pass。取件码是模拟凭证。屏幕上的时间是演示时钟，不按真实经过时间解释。"),
        'sources': APP_SOURCE + ' Screens: teacher Scan (T05), identity check and Confirm handoff, handoff recorded (T07); parent “Together again.” (P09). Explicit confirmation is required. No biometric identification or proven safety improvement is claimed.' + GCC,
    },
}

# The competitor slide's notes are written at the end of the slide changes, with the analytics slide's.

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
    # On one line: starts further left, so it fits up to the right margin at the same size.
    ('left:420px;top:250px;width:790px;height:80px;font-size:28px;font-weight:400;color:#3E322A;--delay:0ms">'
     'Pickup changes, notifications and dismissal records',
     'left:380px;top:250px;width:836px;height:42px;font-size:28px;font-weight:400;color:#3E322A;white-space:nowrap;'
     '--delay:0ms">Runs dismissal for the whole school: changes, notifications, records'),
    # Larger (40px, the size of the step numbers under it) and moved up to keep the gap above them.
    ('top:363px;width:1100px;height:45px;font-size:29px;font-weight:700;color:#5F7F68;--delay:0ms">Kiddash’s demonstrated workflow',
     'top:340px;width:1100px;height:52px;font-size:40px;font-weight:700;color:#5F7F68;--delay:0ms">Kiddash · one teacher’s next step for one child'),
    ('Kiddash focuses on the teacher’s<br>next decision about one child.',
     'Kiddash offers simplified solutions<br>designed for simpler dismissal.'),
    # No source line on this slide.
    ('<div class="el copy" style="left:64px;top:666px;width:1110px;height:28px;font-size:16px;font-weight:400;'
     'color:#6B5A4C;--delay:0ms">Pikmykid: official FAQ and parent page · UX advantage remains a hypothesis.</div>', ''),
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

# ---- Landing page analytics. The generated slide 7 is a placeholder (“Not yet supplied”). It is
# replaced by one slide with the Google Analytics results: what visitors did, how long they stayed,
# where they were, who we sell to first and what we don't know yet. It goes after the competitor
# slide, as slide 8. Nine slides, 12 minutes.
# Numbers: KidDash property (Google Analytics 4), Nov 1 – 28, 2026.
INK, SAGE, MUTED = '#3E322A', '#5F7F68', '#6B5A4C'


def text(x, y, w, h, size, weight, color, content, extra=''):
    return (f'<div class="el copy" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;'
            f'font-size:{size}px;font-weight:{weight};color:{color};{extra}--delay:0ms">{content}</div>')


def footer(content):
    return text(64, 666, 1110, 28, 16, 400, MUTED, content)


def section(background, elements):
    # Number and page are placeholders: every slide is renumbered below.
    return (f'<section class="slide" aria-label="Slide 0" aria-hidden="true" style="background:{background}">'
            + ''.join(elements) + '<span class="page">00 / 00</span></section>')


# ---- Title slide: the vision as a very large headline, the hook under it, how big “every” is in
# three numbers, and the reunion picture. The five-step track built here is used on slide 3
# (the solution), where it shows what a live status is. The comparison is to delivery apps in general: no other
# company's name, logo or colours are used.
HONEY = '#F6C35A'


def piece(x, y, w, h, delay, style, content=''):
    return (f'<div class="el copy" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{style}'
            f'--delay:{delay}ms">{content}</div>')


def person(alt):
    # The generated deck's SVG characters, reused wherever a slide needs a picture.
    found = re.search(r'<img class="paper-person[^"]*" alt="' + alt + r'" src="([^"]+)"', s)
    assert found, 'character not found in the deck: ' + alt
    return found.group(1)


def figure(alt, x, y, h, delay, ratio=0.5):
    return (f'<img class="el art" alt="" src="{PEOPLE[alt]}" style="left:{x}px;top:{y}px;'
            f'width:{round(h * ratio)}px;height:{h}px;--delay:{delay}ms">')


PEOPLE = {alt: person(alt) for alt in ('parent', 'teacher', 'child', 'child-reaching', 'parent-handoff')}
# The two ready-made scenes are kept for slides 2 and 9 before the title slide gives its one up.
hero = re.search(r'<div class="el art paper-scene compact scene-hero".*?</div>', s, re.S)
assert hero and hero.group(0).count('<img') == 3, 'title slide picture not found'
HERO_SCENE = hero.group(0)
busy = re.search(r'<div class="el art paper-scene scene-busy".*?</div></div>', s, re.S)
assert busy and busy.group(0).count('<img') == 3, 'problem slide picture not found'
BUSY_SCENE = busy.group(0)
s = s[:hero.start()] + s[hero.end():]

# Step 4 has no character of its own, so it gets a small drawing in the same hand as the
# others (ink outline, flat cream, honey and sage): a phone showing a pickup code, with the
# scanner's honey corner marks around it and a sage tick.
SCAN_PHONE = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 140">'
    '<rect x="16" y="6" width="64" height="128" rx="13" fill="#3E322A" opacity=".12" transform="translate(3 4)"/>'
    '<rect x="16" y="6" width="64" height="128" rx="13" fill="#FFFBF4" stroke="#3E322A" stroke-width="4"/>'
    '<rect x="38" y="15" width="20" height="4" rx="2" fill="#3E322A"/>'
    '<rect x="28" y="38" width="40" height="40" rx="4" fill="#FFFFFF" stroke="#3E322A" stroke-width="2.5"/>'
    '<g fill="#3E322A">'
    '<rect x="32" y="42" width="11" height="11" rx="1.5"/><rect x="53" y="42" width="11" height="11" rx="1.5"/>'
    '<rect x="32" y="63" width="11" height="11" rx="1.5"/>'
    '<rect x="46" y="44" width="4" height="4"/><rect x="46" y="52" width="4" height="4"/>'
    '<rect x="46" y="60" width="4" height="4"/><rect x="53" y="57" width="4" height="4"/>'
    '<rect x="60" y="57" width="4" height="4"/><rect x="53" y="64" width="4" height="4"/>'
    '<rect x="60" y="70" width="4" height="4"/><rect x="46" y="69" width="4" height="4"/>'
    '</g>'
    '<g fill="#FFFFFF"><rect x="35" y="45" width="5" height="5"/><rect x="56" y="45" width="5" height="5"/>'
    '<rect x="35" y="66" width="5" height="5"/></g>'
    '<g fill="none" stroke="#F6C35A" stroke-width="4" stroke-linecap="round">'
    '<path d="M22 44V32h12"/><path d="M74 44V32H62"/><path d="M22 72v12h12"/><path d="M74 72v12H62"/></g>'
    '<circle cx="48" cy="108" r="13" fill="#5F7F68" stroke="#3E322A" stroke-width="2.5"/>'
    '<path d="M42 108l4.5 4.5L55 104" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
    '</svg>')
SCAN_PHONE_SRC = 'data:image/svg+xml;base64,' + base64.b64encode(SCAN_PHONE.encode('utf-8')).decode('ascii')

# Step 2 is “the teacher got the message”: a message bubble with a sage tick, drawn the same way,
# sits by the teacher's head.
GOT_IT = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 70">'
    '<path d="M16 6h52a12 12 0 0 1 12 12v20a12 12 0 0 1-12 12H34L18 64l3-14h-5A12 12 0 0 1 4 38V18A12 12 0 0 1 16 6z" '
    'fill="#3E322A" opacity=".12" transform="translate(3 3)"/>'
    '<path d="M16 6h52a12 12 0 0 1 12 12v20a12 12 0 0 1-12 12H34L18 64l3-14h-5A12 12 0 0 1 4 38V18A12 12 0 0 1 16 6z" '
    'fill="#FFFBF4" stroke="#3E322A" stroke-width="3.5" stroke-linejoin="round"/>'
    '<g stroke="#3E322A" stroke-width="4" stroke-linecap="round"><path d="M18 22h28"/><path d="M18 34h18"/></g>'
    '<circle cx="62" cy="34" r="12" fill="#5F7F68" stroke="#3E322A" stroke-width="2.5"/>'
    '<path d="M56 34l4 4 8-8.5" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
    '</svg>')
GOT_IT_SRC = 'data:image/svg+xml;base64,' + base64.b64encode(GOT_IT.encode('utf-8')).decode('ascii')

STEPS = ['Running late', 'Got it', 'At the gate', 'Code scanned', 'Handed over']
tracker = [
    (f'<img class="el art" alt="" src="{SCAN_PHONE_SRC}" style="left:842px;top:372px;width:86px;height:126px;'
     '--delay:2460ms">'),
    # One picture per step, appearing as its step lights up:
    # 1 the parent sets off · 2 the teacher gets the message · 3 the teacher waits at the gate
    # with the child · 4 the code is scanned · 5 the child is back with the parent.
    figure('parent', 104, 312, 186, 500),
    figure('teacher', 340, 312, 186, 1420),
    (f'<img class="el art" alt="" src="{GOT_IT_SRC}" style="left:420px;top:296px;width:78px;height:65px;'
     '--delay:1620ms">'),
    figure('teacher', 560, 312, 186, 1940),
    figure('child', 652, 372, 126, 1940, 0.6),
    figure('child-reaching', 1000, 354, 144, 2980, 0.64),
    figure('parent-handoff', 1086, 312, 186, 2980),
]
for i, label in enumerate(STEPS):
    cx, at_ms, last = 150 + i * 245, 900 + i * 520, i == len(STEPS) - 1
    if i:
        # The line reaches a step just before it lights up.
        tracker.append(piece(cx - 215, 530, 185, 5, at_ms - 260,
                             f'background:{SAGE};border-radius:3px;font-size:1px;'))
    tracker += [
        piece(cx - 26, 506, 52, 52, at_ms,
              'border-radius:50%;text-align:center;line-height:48px;font-size:24px;font-weight:700;'
              + (f'background:{HONEY};color:{INK};border:2px solid {INK};box-shadow:3px 3px 0 {INK};' if last
                 else f'background:{SAGE};color:#FFFFFF;border:2px solid {SAGE};'),
              '✓' if last else str(i + 1)),
        piece(cx - 115, 572, 230, 30, at_ms + 80,
              f'text-align:center;font-size:24px;font-weight:700;color:{INK};', label),
    ]

for old, new in [
    # The headline box moves up and gets room for one very large line.
    ('left:64px;top:160px;width:1150px;height:150px;font-size:52px', 'left:64px;top:146px;width:1190px;height:104px;font-size:52px'),
    # The vision IS the headline: four words, the largest type in the deck, with “live” marked in
    # honey and a pulsing dot after it (the “on air” light of a live status). The takeout line,
    # the hook, sits under it and is the first thing said aloud.
    ('font-size:52px;font-weight:700;color:#3E322A;--delay:0ms">Kiddash connects families and teachers<br>through every pickup.</div>',
     "font-size:86px;font-family:Georgia,'Times New Roman',serif;line-height:1.1;letter-spacing:-.035em;white-space:nowrap;"
     'font-weight:700;color:#3E322A;--delay:0ms">Every school pickup, '
     f'<span style="background:linear-gradient(transparent 58%,{HONEY} 58%,{HONEY} 92%,transparent 92%);padding:0 6px">live</span>.'
     '<span class="live-dot" aria-hidden="true"></span></div>'
     + piece(68, 118, 400, 26, 0, f'font-size:18px;font-weight:700;color:{SAGE};letter-spacing:.14em;', 'OUR VISION')
     # The vision statement: one full sentence under the four-word headline. It carries the
     # delivery comparison, so the “takeout” hook is spoken, not written.
     + piece(68, 258, 1150, 84, 450, f'font-size:29px;font-weight:700;color:{SAGE};line-height:1.3;letter-spacing:-.01em;',
             # The name, used: a dash joins two things. Kiddash is the dash in “school — home”.
             f'We are the dash between school <span style="color:{INK}">—</span> and home: every family and every teacher<br>'
             'can see each pickup, from “running late” to “handed over.”')
     # How big “every” is: the national figures, large enough to read from the back of the room.
     + ''.join(
         piece(68, 372 + i * 86, 560, 54, 700 + i * 300, f'font-size:46px;font-weight:700;color:{INK};', big)
         + piece(68, 372 + i * 86 + 50, 560, 28, 700 + i * 300,
                 f'font-size:21px;font-weight:400;color:{MUTED};letter-spacing:0;', small)
         for i, (big, small) in enumerate([
             ('49 million', 'students go home from school'),
             ('99,000', 'public schools'),
             ('Every afternoon', 'and none of it has a live status.'),
         ]))
     # Where every pickup should end: the teacher hands the child back to the parent.
     + HERO_SCENE.replace('left:700px;top:315px', 'left:690px;top:318px').replace('--delay:180ms', '--delay:900ms')),
    # The ask is spoken and has its own slide; here it is one short line in the footer.
    ('<div class="el copy" style="left:68px;top:488px;width:650px;height:50px;font-size:31px;font-weight:700;color:#5F7F68;--delay:0ms">A $30,000 pilot proposal</div>',
     ''),
    ('Design prototype · Intended impact: a calmer end to the school day',
     'A $30,000 pilot proposal · Working prototype · U.S. figures: NCES, public schools'),
]:
    assert s.count(old) == 1, 'title slide text not found: ' + old[:60]
    s = s.replace(old, new)

start = s.index('const notes=') + len('const notes=')
notes, length = json.JSONDecoder().raw_decode(s[start:])
notes[0].update({
    'script': (
        "Last night I ordered dinner. I knew when it was being made, when it left the restaurant, and the minute it "
        "reached my door. This afternoon, somewhere, a parent is running twenty minutes late to pick up a "
        "seven-year-old, and nobody at the school knows. We follow a burrito more closely than a school pickup.\n"
        "Our vision fits in four words: every school pickup, live. We want to be the dash between school and "
        "home, so that every family and every teacher can see each pickup, from running late to handed over. That is "
        "forty-nine million students in ninety-nine thousand public schools, every afternoon, and today none of "
        "it has a live status.\n"
        "We start small: today, a live prototype, and a thirty-thousand-dollar ask to pilot it in two schools. "
        "First, meet the family at the center of our story."),
    'cues': ('页面上字很少，内容靠你讲：钩子、愿景、数字和请求都在讲稿里。\n'
             '愿景要说得大：不是“给两所学校做个 app”，而是“全美每一次放学接送都有实时状态”，然后马上落回“我们从小处开始”。'
             '4900 万学生、9.9 万所公立学校是 NCES 的全国数字，说明愿景的规模，不是我们的用户数。它们在页面左侧依次出现，讲到 “forty-nine million students” 时正好对着念。'
             '注意是 4900 万“学生”，不是“家庭”：没有“1 亿家庭”这样的数据，不要这样说。\n'
             '页面最大的一行就是愿景：Every school pickup, live.（四个词）。讲到 “Our vision fits in four words” 时指着它，说完停一秒。\n'
             '开场是钩子，不要先介绍产品：先讲“昨晚点外卖”的对比，说完 “a burrito more closely than a school pickup” 停一秒。\n'
             '标题下面那句完整的话是愿景陈述（vision statement），要完整念出来，不要改词。它用了我们名字里的 dash：破折号把两样东西连起来，Kiddash 就是“学校 — 家”中间那一横。念到 “the dash between school and home” 时可以用手比一下“连接”。五步状态轨道在第 3 页，这一页不讲步骤。\n'
             '只说“外卖 / delivery apps”，不要点名某一家公司，页面上也没有用别家的名字和标志。\n'
             '“没人知道家长迟到”是一个设想的情景，不是统计数据，不要说成“调查显示”。\n'
             '明确目前是可运行的原型，捐款用于开发与验证试点。不要说已经部署或已证明安全性。'),
    'sources': (notes[0]['sources'] + ' National scale: about 49.4 million public elementary and secondary students '
                '(fall 2024) and about 99,000 public schools, NCES, https://nces.ed.gov/fastfacts/display.asp?id=372. '
                'These size the vision; they are not Kiddash users.'),
})
s = s[:start] + json.dumps(notes, ensure_ascii=False) + s[start + length:]

# ---- The solution (slide 3): what a “live status” is. The value proposition in two lines, then
# the five-step track with the characters on it (built above), lighting up from the parent on the
# left to the reunion on the right. These are the steps the live demo walks through next.
solution = [
    text(64, 60, 1150, 142, 52, 700, INK, 'Kiddash gives every pickup<br>a live status, in five steps.'),
    text(70, 216, 1140, 76, 28, 700, SAGE,
         'Parents know their update was received.<br>Teachers know which child needs them next.', 'line-height:1.3;'),
] + tracker + [
    footer('Working prototype · The following live demo shows each step.'),
]
old3 = re.search(r'<section class="slide" aria-label="Slide 3".*?</section>', s, re.S)
assert old3 and 'Kiddash links each pickup update' in old3.group(0), 'slide 3 is no longer the solution slide'
s = s[:old3.start()] + section('#FFFFFF', solution) + s[old3.end():]
s = s.replace('aria-label="Slide 0"', 'aria-label="Slide 3"').replace('<span class="page">00 / 00</span>',
                                                                      '<span class="page">03 / 09</span>')

start = s.index('const notes=') + len('const notes=')
notes, length = json.JSONDecoder().raw_decode(s[start:])
assert notes[2]['title'].startswith('Solution')
notes[2].update({
    'script': (
        "Our value proposition is simple: parents know their update was received, and teachers know which child "
        "needs them next. Kiddash does that by giving every pickup a live status, in five steps.\n"
        "One, running late: the parent tells the school, and it lands on the right child. Two, got it: the teacher "
        "replies with one tap. Three, at the gate: the parent checks in, with no location sharing. Four, code "
        "scanned: the teacher checks the adult against the pickup record. Five, handed over: the teacher confirms, "
        "and only then is the child picked up.\n"
        "Arrival, checking the adult and the final confirmation stay three separate steps, on purpose. Now watch "
        "David and Ms. Chen go through all five, on the working prototype."),
    'cues': ('这一页就是那条五步状态轨道：人物从左到右依次出现（约 3 秒），照着一、二、三、四、五讲，每步一句，不要展开，细节在后面的 demo 里。\n'
             '讲到第五步强调：只有老师确认之后才算接走。到达、核对、确认是三个分开的步骤，这是设计上故意的。\n'
             '下一页开始是内嵌的真实 app，不再切换到 Figma。在第 4、5、6 页按 D（或点右下角 Live demo）打开两台手机：'
             '左边老师、右边家长。三名角色：Narrator、David（家长）、Ms. Chen（老师）。只有两人时 Narrator 兼任老师。'
             '开讲前：在演示层点 Reset demo。'),
})
s = s[:start] + json.dumps(notes, ensure_ascii=False) + s[start + length:]

# Drawn in the style of the rebuilt slides: green section headings and thick rounded bars.
# Analytics counts people per event, so the slide says "8 opened, 8 finished" and never "all 8".
PALE, CORAL = '#B7C8AE', '#F79A8B'


def bar(x, y, w, h, color, delay):
    # Square at the baseline, rounded at the data end.
    return (f'<div class="el" aria-hidden="true" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;'
            f'background:{color};border-radius:0 6px 6px 0;--delay:{delay}ms"></div>')


def heading(x, y, w, content):
    return text(x, y, w, 30, 22, 700, SAGE, content)


# Slide 8: what visitors chose (headline) and the numbers behind it (subtitle), where they were
# (left), then who we sell to first and what we don't know yet (right). 1m 12s is Analytics' average
# engagement time per active user, so the subtitle gives it to all visitors, not to the 8 who
# finished the demo.
summary = [
    text(64, 60, 1150, 142, 52, 700, INK, 'Visitors chose to try Kiddash,<br>not to watch it.'),
    text(64, 198, 1150, 34, 28, 400, INK,
         '8 of 22 opened the demo, 8 finished it, and visitors stayed 1m 12s on average.', 'white-space:nowrap;'),
    heading(70, 270, 560, 'Active users by city'),
]
for i, (city, n) in enumerate([('Mountain View', 7), ('Menlo Park', 6), ('Santa Clara', 3), ('Des Moines', 2),
                               ('Atherton', 1), ('Las Vegas Valley', 1), ('San Carlos', 1)]):
    y, w = 312 + i * 42, round(n / 7 * 250)
    summary += [
        text(70, y, 210, 28, 22, 400, INK, city),
        bar(290, y + 1, w, 26, SAGE, 150 + i * 50),
        text(290 + w + 12, y, 50, 28, 22, 700, INK, str(n)),
    ]
summary += [
    heading(730, 270, 480, 'Who do we sell to first?'),
    text(730, 308, 500, 96, 28, 700, INK,
         'Small institutions and<br>after-school programs that need<br>a simplified dismissal app.', 'white-space:nowrap;'),
    heading(730, 474, 480, 'What don’t we know yet?'),
    text(730, 512, 500, 70, 28, 700, INK, 'Who responds most: teachers,<br>parents or school leaders.'),
    footer('Google Analytics · KidDash landing page · Nov 1 – 28, 2026 · 22 visitors is a small sample; '
           'sign-ups and visitor roles were not tracked.'),
]

# ---- The problem (slide 2): a picture, two national numbers, and what the team heard in its own
# interviews. Few words on the slide; the rest is spoken.
#   - The national figures are published statistics (references in the notes). They show how many
#     families the pickup moment touches, not what Kiddash fixes.
#   - The three findings come from the team's interview debrief notes (Miro board “Early Education
#     Logistic”, affinity themes 01–04; 5 interviewees). They are the team's PARAPHRASED notes, so
#     they are shown as findings without quotation marks, and without interviewees' names.
problem = [
    text(64, 60, 1150, 142, 52, 700, INK, 'Millions of families do pickup.<br>It still runs on guesswork.'),
    BUSY_SCENE.replace('left:45px;top:240px', 'left:50px;top:232px'),
]
for i, (big, small) in enumerate([
    ('54%', 'of U.S. schoolchildren<br>are driven to school.'),
    ('1 in 3', 'parents have missed work<br>for the school run.'),
]):
    x = 640 + i * 290
    problem += [
        # 50px, not 52: the deck sets 52px text in its serif headline face.
        text(x, 232, 270, 62, 50, 700, INK, big),
        text(x, 296, 280, 52, 20, 400, MUTED, small, 'line-height:1.3;letter-spacing:0;'),
    ]
problem.append(text(640, 382, 570, 30, 22, 700, SAGE, 'What we heard in 5 interviews'))
for i, (who, finding) in enumerate([
    ('School staff', 'Late parent? Someone waits with the child.'),
    ('School staff', 'Several lists, not always in sync.'),
    ('Parents', 'A changed plan means an email or a call.'),
]):
    y = 420 + i * 70
    problem += [
        piece(640, y, 150, 28, 300 + i * 200, f'font-size:17px;font-weight:700;color:{SAGE};letter-spacing:.04em;', who.upper()),
        piece(640, y + 24, 590, 34, 300 + i * 200,
              f'font-size:24px;font-weight:700;color:{INK};letter-spacing:-.01em;white-space:nowrap;', finding),
    ]
problem.append(footer('U.S. figures: FHWA NHTS 2017; AP-NORC / HopSkipDrive 2025 · Interview findings: our notes from 5 interviews, paraphrased.'))
old2 = re.search(r'<section class="slide" aria-label="Slide 2".*?</section>', s, re.S)
assert old2 and 'A changed pickup plan leaves adults' in old2.group(0), 'slide 2 is no longer the problem slide'
s = s[:old2.start()] + section('#FFFBF4', problem) + s[old2.end():]
s = s.replace('aria-label="Slide 0"', 'aria-label="Slide 2"').replace('<span class="page">00 / 00</span>',
                                                                      '<span class="page">02 / 09</span>')

start = s.index('const notes=') + len('const notes=')
notes, length = json.JSONDecoder().raw_decode(s[start:])
assert notes[1]['title'] == 'Problem'
notes[1].update({
    'script': (
        "Here is the problem, and it is not a small one. More than half of American schoolchildren are driven to "
        "school, and one parent in three has missed work for the school run. Tens of millions of families do this "
        "every day.\n"
        "And at the moment it matters most, it runs on guesswork. We interviewed school staff and "
        "parents. Staff told us that when a parent is late, someone simply stays behind with the child. They keep "
        "several lists that are not always in sync, so they double-check. Parents told us a changed plan means an "
        "email to the teacher, or a call to the office.\n"
        "So picture David, twenty minutes late for Justin, wondering if his message was seen, and Ms. Chen at the "
        "gate with twenty children, asking who still needs her. That gap is what Kiddash closes."),
    'cues': ('页面上只有一张图、两个数字、三条访谈发现，其余靠讲。顺序：规模（两个全国数字）→ 我们自己听到的（三条访谈）→ David 和 Ms. Chen 的场景，为后面的 demo 立人物。\n'
             '访谈发现来自我们自己的访谈整理（Miro 板 Early Education Logistic 的亲和图，主题 01–04；共 5 位受访者）。'
             '页面上的三句是我们记录的转述，不是受访者的原话，所以没有加引号，也没有写受访者的名字。讲的时候说 “staff told us…”，不要说成逐字引用。\n'
             '如果被问到细节，还可以补充访谈里的两条：孩子有时会直接跑向家长、跳过签退；学校日常用邮件，紧急情况打电话。\n'
             '两个全国数字说明“接送影响了多少家庭、有多重”，不是 Kiddash 能解决的东西：我们不缩短车程，也不减少排队。'
             '我们解决的是访谈里说的那个缺口：谁迟到了、消息有没有送到、孩子交给了谁。\n'
             '出处：54% 来自美国联邦公路管理局 2017 年全国家庭出行调查（5–17 岁、通常由私家车接送）；'
             '“三分之一请过假”来自 AP-NORC 与 HopSkipDrive 2025 年对 838 位家长的调查，委托方 HopSkipDrive 是一家学生接送公司。'
             '“tens of millions of families” 是推算的量级，不是公开统计。5 个访谈是小样本，说明的是现象，不代表所有学校。'),
    'sources': ('National figures. 54.2% of children aged 5–17 usually travel to school by private vehicle (33.2% school bus, '
                '10.4% walk): FHWA, 2017 National Household Travel Survey brief “Children’s Travel to School”, '
                'https://nhts.ornl.gov/assets/FHWA_NHTS_%20Brief_Traveltoschool_032519.pdf. About one-third of parents say '
                'taking their kids to school has caused them to miss work (and 70% say traffic congestion during pick-up and '
                'drop-off is a problem): AP-NORC / HopSkipDrive, 2025 State of School Transportation (838 U.S. parents of '
                'school-age children, June 30 – July 11, 2025), https://apnorc.org/projects/2025-state-of-school-transportation/. '
                '“Tens of millions of families” is an order of magnitude from about 49.4 million public school students '
                '(NCES) and that 54%, not a published statistic. These describe school transportation in general, not '
                'outcomes of Kiddash.\nInterview findings. The team’s interview debrief notes and affinity diagram (Miro board '
                '“Early Education Logistic”), 5 interviewees. Draft needs: 01 staff need a shared understanding of each '
                'child’s location, pickup status and who must act next; 02 caregivers and staff need a clear, safe handoff and '
                'an agreed response when arrival or collection differs from the plan; 03 families need enough notice and a '
                'clear way to coordinate changing times, locations and pickup helpers; 04 families and educators need '
                'dependable channels that match urgency. Notes used on the slide: E002 (a staff member stays with a child when '
                'their parent is late), E007 (multiple lists are confusing and sometimes not synced; staff double-check), E025 '
                'and E017 (when pickup plans change, parents email the teacher ahead of time, or call the main office about '
                'last-minute changes). Also: E001 (children sometimes rush to parents and skip sign-out), E016 (email for '
                'routine communication, phone calls for urgent matters). The notes are the team’s paraphrases, not verbatim '
                'quotes; five interviews are a small sample.' + GCC),
})
s = s[:start] + json.dumps(notes, ensure_ascii=False) + s[start + length:]

# ---- The ask (slide 9). The course asks for a call for a DONATION, and a donor gives for impact,
# not for a return. So the slide answers, in order: how many families live with this (national
# figures, each with a source in the notes), what the donation changes first, how the donor will
# know it worked, and where the money goes. The number still comes first.
#
# Two kinds of numbers, kept apart on purpose:
#   - National figures are published statistics about getting children to and from school. They
#     show how many families the pickup moment touches. They are NOT claims about what Kiddash
#     fixes: Kiddash does not shorten the drive or the car line.
#   - 100 families, 2 schools, 12 weeks and $30,000 are the deck's own proposed targets. The
#     impact is what the pilot is meant to do, so it is worded "would". No "safer" claim.
# What the donor gets is a feeling, not a return: being the reason a specific moment goes well.
# So the headline points at the picture (the reunion), the three lines are three people at
# 3:15 PM, and the pilot's size is one small line. 6,000 = 100 families × 60 school days
# (12 weeks × 5), one pickup per family per day: our own target, said so in the footer.
ask = [
    text(64, 60, 1150, 142, 52, 700, INK, 'Be the reason 6,000 school pickups<br>end like this.'),
    HERO_SCENE.replace('left:700px;top:315px', 'left:50px;top:196px').replace('--delay:180ms', '--delay:150ms'),
    text(640, 226, 580, 30, 22, 700, SAGE, 'What your gift makes possible'),
]
for i, (who, line) in enumerate([
    ('A parent', 'who knows the message arrived.'),
    ('A teacher', 'who knows who is at the gate.'),
    ('A child', 'handed back only after the adult is checked.'),
]):
    ask.append(piece(640, 262 + i * 46, 590, 34, 300 + i * 220,
                     f'font-size:23px;font-weight:400;color:{INK};letter-spacing:0;white-space:nowrap;',
                     f'<b>{who}</b> {line}'))
ask += [
    text(640, 424, 590, 30, 22, 700, INK, '$30,000 · 2 schools · 100 families · 12 weeks'),
    text(640, 456, 590, 60, 20, 400, MUTED,
         'You’ll be the first to make it real, and we’ll tell you<br>how it went, including what failed.',
         'line-height:1.3;letter-spacing:0;'),
]
x = 70
for i, (name, thousands, color) in enumerate([
    ('Build + reliability', 12, SAGE), ('School support', 8, HONEY),
    ('Usability testing', 6, CORAL), ('Evaluation', 4, PALE),
]):
    w = round(thousands / 30 * 1140)
    ask += [
        # One bar for the whole $30,000, cut into its four parts.
        (f'<div class="el" aria-hidden="true" style="left:{x}px;top:574px;width:{w - 4}px;height:18px;'
         f'background:{color};border-radius:5px;--delay:{300 + i * 160}ms"></div>'),
        text(x, 598, w, 26, 18, 400, MUTED, f'<b style="color:{INK}">${thousands}K</b> {name}',
             'letter-spacing:0;white-space:nowrap;'),
    ]
    x += w
ask.append(footer('A donation, not equity · 6,000 = 100 families × 60 school days · Proposed targets, not measured results · '
                  'Schools not yet confirmed.'))
old9 = re.search(r'<section class="slide" aria-label="Slide 9".*?</section>', s, re.S)
assert old9 and 'Your $30,000 would fund' in old9.group(0), 'slide 9 is no longer the call for donation'
s = s[:old9.start()] + section('#FFFFFF', ask) + s[old9.end():]
s = s.replace('aria-label="Slide 0"', 'aria-label="Slide 9"').replace('<span class="page">00 / 00</span>',
                                                                      '<span class="page">09 / 09</span>')
assert len(re.findall(r'<section class="slide', s)) == 9

start = s.index('const notes=') + len('const notes=')
notes, length = json.JSONDecoder().raw_decode(s[start:])
assert notes[8]['title'].startswith('Call for donation'), 'notes[8] is not the ask'
notes[8].update({
    'script': (
        "So here is our ask, and I will say the number first: thirty thousand dollars. This is a donation, so I will "
        "not tell you what it returns. I will tell you what it makes you part of.\n"
        "Picture three fifteen on a school afternoon. A dad is running late, and for once he knows the teacher got "
        "his message. A teacher looks at her phone and knows, without guessing, who is at the gate. A "
        "seven-year-old walks out to the right adult, checked and confirmed. Your gift would make that happen six "
        "thousand times: a hundred families, two schools, twelve weeks. And we will come back and tell you how it "
        "went, including what failed.\n"
        "Our vision is every school pickup, live. You would be the first to make it real. Will you be the reason?"),
    'cues': ('这一页要让捐赠人“感受到”他得到什么：不是回报，而是成为某个时刻顺利发生的原因。讲 “Picture three fifteen…” 时放慢，'
             '三个人（爸爸、老师、孩子）一人一句，对着页面上的三行；说 “end like this” 时指向左边团聚的图。\n'
             '6,000 是算出来的目标：100 个家庭 × 60 个上学日（12 周 × 5 天），每家每天一次接送。它不是测量结果，页脚写明了。\n'
             '最后一句 “Will you be the reason?” 说完停住，看着对方，不要再补充。\n'
             '这是捐款，所以重点是 impact：先报数字（$30,000），马上说“这是捐款，我讲它改变什么，而不是回报什么”。\n'
             '不要让“100 个家庭”成为这一页的重点：它是试点的规模，不是影响的上限。讲法是“愿景是 4900 万学生，这 3 万美元是第一步，'
             '它换来的是其他学校都会要的证据”。100 个家庭、2 所学校、12 周是我们自己提出的试点范围，被问到为什么这么小，'
             '回答：先在能到场支持的范围里做扎实，拿到结果再扩大。\n'
             '页面上字很少：一张团聚的图、一行数字、三个对勾。三句 impact 对着三个对勾讲，全部用 would，因为这是试点要做到的事，还没有测量结果。\n'
             '四项指标（接送用时、漏掉的交接步骤、老师的负担、家庭的信心）页面上没有写，要口头说出来。结尾那句外卖的话也只在讲稿里。\n'
             '不要说 safer / 更安全：我们没有证据。可以说“每次交接都要核对并确认”，这是设计本身，不是效果声明。\n'
             '“How you’ll know it worked” 是给捐赠人的交代：四项指标，12 周后报告，包括失败的部分。这句最能建立信任，不要跳过。\n'
             '预算不念，页面上有。预算是建议数；两所学校、100 个家庭是目标，学校尚未确认，被问到要如实说。\n'
             '如果有人问股权：这一轮是捐款，我们用试点结果去换下一轮。\n'
             '最后一句回扣开场的外卖比喻并直接提问，说完停住，不要再加 Thank you。'),
    'sources': ('All costs, participant counts and milestones are proposed planning assumptions for this pitch. Budget '
                'arithmetic: 12,000 + 8,000 + 6,000 + 4,000 = 30,000 USD. No partners, donations or outcomes are '
                'confirmed. The national figures behind “millions of families” are referenced on slide 2.' + GCC),
})
s = s[:start] + json.dumps(notes, ensure_ascii=False) + s[start + length:]

# ---- The analytics slide replaces the slide 7 placeholder and goes after the competitor slide, so
# the competitor comes straight after the demo (slide 7) and the analytics lead into the ask
# (slide 8, then the ask on slide 9).
old7 = re.search(r'<section class="slide" aria-label="Slide 7".*?</section>', s, re.S)
assert old7 and 'We need landing-page evidence' in old7.group(0), 'slide 7 is no longer the analytics placeholder'
s = s[:old7.start()] + s[old7.end():]
competitor = re.search(r'<section class="slide" aria-label="Slide 8".*?</section>', s, re.S)
assert competitor and 'Pikmykid' in competitor.group(0), 'slide 8 is no longer the competitor slide'

# A second competitor row, KidAccount, under Pikmykid. To make room, the two rows start a little
# higher (where the other slides' content starts) and the Kiddash line and the three steps move down.
rival = competitor.group(0)
moves = {247: 236, 250: 239, 340: 400, 430: 490, 459: 519, 500: 560, 575: 635}  # top: old -> new
for top, times in {247: 1, 250: 1, 340: 1, 430: 3, 459: 2, 500: 3, 575: 3}.items():
    assert rival.count(f'top:{top}px') == times, f'competitor slide: expected top:{top}px {times} times'
rival = re.sub(r'top:(\d+)px', lambda m: f'top:{moves.get(int(m.group(1)), int(m.group(1)))}px', rival)
pikmykid = 'Runs dismissal for the whole school: changes, notifications, records</div>'
assert rival.count(pikmykid) == 1, 'competitor slide: the Pikmykid line is missing'
rival = rival.replace(pikmykid, pikmykid
                      + text(70, 292, 300, 52, 34, 700, INK, 'KidAccount')
                      + text(380, 295, 836, 64, 28, 400, INK,
                             'Classroom screen interface that assumes separate staffs at the gate<br>'
                             'and offers a separate interface for the staff at the gate', 'white-space:nowrap;'))
s = s[:competitor.start()] + rival + section('#FFFBF4', summary) + s[competitor.end():]

# The new slide was built with placeholder numbers: renumber every slide, its aria-label and the
# page number in the corner.
total = len(re.findall(r'<section class="slide', s))
assert total == 9, total
numbers = iter(range(1, total + 1))
s = re.sub(r'(<section class="slide[^"]*" aria-label="Slide )\d+(".*?<span class="page">)\d+ / \d+(</span>)',
           lambda m: (lambda n: f'{m.group(1)}{n}{m.group(2)}{n:02d} / {total:02d}{m.group(3)}')(next(numbers)),
           s, flags=re.S)

start = s.index('const notes=') + len('const notes=')
notes, length = json.JSONDecoder().raw_decode(s[start:])
assert notes[6]['title'].startswith('Prospective customers'), 'notes[6] is not the analytics slide'
assert notes[7]['title'].startswith('Differentiation'), 'notes[7] is not the competitor slide'
# Notes follow the slides' new order: the competitors (slide 7), then the analytics (slide 8).
GA = ('Google Analytics 4, KidDash property (the landing page), last 28 days: Nov 1 – 28, 2026. '
      'Reports: Reports snapshot, Traffic overview, Events: Event name; exported Nov 29, 2026.')
notes[6:8] = [
    {
        'title': 'Differentiation from competitors',
        'time': '9:00–10:00',
        'script': (
            "There are good dismissal tools already, and we respect them. Pikmykid runs dismissal for a whole "
            "school: changes, notifications and records. KidAccount gives each classroom a screen, and it assumes "
            "there are separate staff at the gate, with their own interface.\n"
            "Kiddash offers a simpler solution, designed for simpler dismissal. It is one teacher's next step for "
            "one child, and you just saw all three steps. Ms. Chen read David's update and knew Justin needed "
            "attention. She replied in context, and Justin got ready. Then she confirmed the handoff, and Justin "
            "left with David. One teacher, one phone, and no separate staff at the gate.\n"
            "That simplicity is what a small program needs, and that is where we start."),
        'cues': ('先肯定两个对手各自擅长的：Pikmykid 管整所学校的放学；KidAccount 有教室屏幕，并假设门口有专门的工作人员，给他们单独一个界面。\n'
                 '再立住差异：Kiddash 是一位老师、一个孩子的下一步，门口不需要另配人。三步对着页面上的 01、02、03，各指刚才 demo 的一幕。\n'
                 '不要说对手没有身份核验、隐私控制或异常处理，我们没有这样的证据。\n'
                 '被问到是否做过对比测试：还没有，这正是试点要测的。\n'
                 '最后一句接到下一页：先卖给小型机构和课后项目。'),
        'sources': ('Pikmykid: official FAQ and parent page. KidAccount: the team’s description of its classroom screen '
                    'and separate gate-staff interface; add its product page before presenting. Kiddash: the working '
                    'prototype shown in the live demo. No head-to-head usability test has been run.' + GCC),
    },
    {
        'title': 'Landing page analytics: who to target next',
        'time': '10:00–11:00',
        'script': (
            "Here is what we measured. We tracked our landing page with Google Analytics from November 1 to 28. "
            "It is a small sample, 22 visitors, so look at what they did. 8 opened the interactive demo and 8 "
            "finished it, while only 2 pressed play on the video. People chose to try Kiddash, not to watch it. "
            "On average, visitors stayed a minute and twelve seconds.\n"
            "Where were they? Most of them were in the Bay Area: 18 of the 21 visitors we could locate, mostly in "
            "affluent towns like Mountain View, Menlo Park and Atherton. These communities have lots of small "
            "childcare centers and after-school programs, where each teacher needs to handle the whole flow of "
            "dismissal, so that matches who we designed for and thus who we sell to first: small institutions and "
            "after-school programs that need a simplified dismissal app.\n"
            "What we do not know yet is who responds most: teachers, parents or school leaders. We did not track "
            "sign-ups or roles. That is exactly what your funding would let us find out."),
        'cues': ('按页面顺序讲：标题 → 副标题的数字 → 城市 → 先卖给谁 → 还不知道什么。\n'
                 '样本小要自己先说（22 人，且几乎都在 11 月 1–3 日）。不说 traction。\n'
                 '说“8 人打开、8 人完成”，不要说“这 8 个人全部完成”：Analytics 按事件分别统计人数，不能证明是同一批人。'
                 '1 分 12 秒是全部访客的平均参与时间，不只是那 8 个人的。\n'
                 '湾区 18/21 来自城市数据：Mountain View 7、Menlo Park 6、Santa Clara 3、Atherton 1、San Carlos 1。'
                 '“富裕社区、小型托育机构和课后项目多”是我们对这些地区的判断，Analytics 没有测，被问到就这样说。'
                 '城市只说明访客在哪，说明不了他们是谁；访客里可能有我们自己和同学，被问到要如实说。\n'
                 '最后一句接到下一页的捐款请求。'),
        'sources': (GA + ' Active users 22, new users 22, average engagement time per active user 1m 12s. '
                    'demo_tap_in: 22 events, 8 users; demo_complete: 21 events, 8 users; video_start: 4 events, 2 users. '
                    'Active users by city: Mountain View 7, Menlo Park 6, Santa Clara 3, Des Moines 2, Atherton 1, '
                    'Las Vegas Valley 1, San Carlos 1 (21 located; Bay Area 18). Users are counted per event, so the two '
                    'groups of 8 are not proven to be the same people. That these areas are affluent, with many small '
                    'childcare centers and after-school programs, is the team’s own assessment, not an Analytics '
                    'measure. The target segment is a hypothesis, not a measured result.' + GCC),
    },
]
s = s[:start] + json.dumps(notes, ensure_ascii=False) + s[start + length:]

# Notes saved in a browser are matched to slides by position, and earlier versions of this deck
# had other slides in other orders, so start from a clean name.
old = "STORE='kiddash-presenter-notes-v1'"
assert s.count(old) == 1, 'expected once in the deck: ' + old
s = s.replace(old, "STORE='kiddash-presenter-notes-v4'")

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
