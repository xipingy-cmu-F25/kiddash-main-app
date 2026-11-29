import { useState } from 'react';
import { Button, Select } from '@/components/atoms';
import { Field, type CountTone } from '@/components/molecules';
import { AppHeader, ApproachingResponse, ArrivalQueue, BottomNav, CampusMap, CountSelector, Dialog, GuardianMatch, JourneyScene, PickupPass, ReplyDialog, Scanner, SummaryCard, type JourneyState, type ScannerState } from '@/components/organisms';
import { Section, Specimen } from './Specimen';

const JOURNEY: JourneyState[] = ['start', 'moving', 'near', 'atGate', 'complete', 'manual'];
const student = { name: 'Justin H.', initials: 'JH', detail: 'Grade 2' };
const guardian = { name: 'David Han', initials: 'DH', detail: 'Dad · Authorized' };

export function Organisms() {
  const [count, setCount] = useState<CountTone>('attention');
  const [teacherTab, setTeacherTab] = useState('pickup');
  const [parentTab, setParentTab] = useState('pickup');
  const [approach, setApproach] = useState<'prompt' | 'ready' | 'wait'>('prompt');
  const [matched, setMatched] = useState(false);
  const [matchNote, setMatchNote] = useState('Swipe the card, or use the buttons.');
  const [journey, setJourney] = useState<JourneyState>('start');
  const [scanner, setScanner] = useState<ScannerState>('ready');
  const [selected, setSelected] = useState(false);
  const [dialog, setDialog] = useState<'confirm' | 'sheet' | 'reply' | null>(null);
  const [source, setSource] = useState('Select a source link.');

  return (
    <>
      <Section title="Navigation & header" intro="Teacher: Map, Pickup, Chat, Alerts. Parent: Pickup, Chat, My code. The order is fixed and one destination is current.">
        <Specimen title="AppHeader" phone><AppHeader trailing={<Button variant="outline" size="compact">Grade 2</Button>} /></Specimen>
        <Specimen title={`BottomNav / teacher · ${teacherTab}`} phone><BottomNav role="teacher" current={teacherTab} hrefFor={() => '#/styleguide'} onNavigate={setTeacherTab} /></Specimen>
        <Specimen title={`BottomNav / parent · ${parentTab}`} phone><BottomNav role="parent" current={parentTab} hrefFor={() => '#/styleguide'} onNavigate={setParentTab} /></Specimen>
      </Section>

      <Section title="CountSelector & ArrivalQueue" intro="Attention is part of Remaining: 12 + 8 = 20, not 22.">
        <Specimen title={`CountSelector · ${count} selected`} phone><CountSelector counts={{ attention: 2, pickedUp: 12, remaining: 8 }} selected={count} onSelect={setCount} /></Specimen>
        <Specimen title="ArrivalQueue" phone>
          <ArrivalQueue entries={[
            { id: '1', position: 1, studentName: 'Justin H.', detail: 'David Han · North gate · 3:14 PM', status: 'Arrived' },
            { id: '2', position: 2, studentName: 'Noah K.', detail: 'Jordan K. · North gate · 3:15 PM', status: 'Getting ready', tone: 'waiting' },
            { id: '3', position: 3, studentName: 'Emma L.', detail: 'Alex L. · North gate · 3:16 PM', status: 'Arrived' },
          ]} />
        </Specimen>
      </Section>

      <Section title="ApproachingResponse" intro="Prompt, Ready and Wait. Replying is preparation, not a recorded handoff.">
        <Specimen title={`Live · ${approach}`} phone>
          {approach === 'prompt' ? (
            <ApproachingResponse state="prompt" chip="Parent approaching" title="Justin’s dad is almost here." onReady={() => setApproach('ready')} onWait={() => setApproach('wait')}>David Han · North gate<br />Can you get Justin ready?</ApproachingResponse>
          ) : approach === 'ready' ? (
            <ApproachingResponse state="ready" title="Getting Justin ready." note="This is preparation, not a recorded handoff.">David has been notified.</ApproachingResponse>
          ) : (
            <ApproachingResponse state="wait" title="A little more time.">David knows to wait at the North gate.</ApproachingResponse>
          )}
          {approach !== 'prompt' && <Button variant="outline" size="compact" onClick={() => setApproach('prompt')}>Reset prompt</Button>}
        </Specimen>
      </Section>

      <Section title="Scanner, GuardianMatch, PickupPass" intro="Pass → Identity → Handoff are three separate steps. A scan or a swipe never releases a child.">
        <Specimen title="Scanner" phone>
          <Field label="Scanner state">{(p) => <Select {...p} value={scanner} onChange={(e) => setScanner(e.target.value as ScannerState)}><option value="ready">Ready</option><option value="captured">Captured</option><option value="invalid">Invalid / expired</option></Select>}</Field>
          <Scanner state={scanner} />
        </Specimen>
        <Specimen title="GuardianMatch" phone note={matchNote}>
          <GuardianMatch student={student} guardian={guardian} matched={matched} onMatch={() => { setMatched(true); setMatchNote('Matched. No handoff recorded.'); }} onMismatch={() => setMatchNote('Check: doesn’t match. No handoff recorded.')} />
          {matched && <Button variant="outline" size="compact" onClick={() => { setMatched(false); setMatchNote('Swipe the card, or use the buttons.'); }}>Reset</Button>}
        </Specimen>
        <Specimen title="PickupPass" phone><PickupPass studentName="Justin H." guardianName="David Han" code="KD-DAV-JUS-1" status="active" /></Specimen>
        <Specimen title="PickupPass / expired" phone><PickupPass studentName="Justin H." guardianName="David Han" code="KD-DAV-JUS-1" status="expired" /></Specimen>
      </Section>

      <Section title="JourneyScene" intro="A simplified shared scene. Progress follows an explicit state; the manual path stays distinct.">
        <Specimen title={`Live · ${journey}`} phone>
          <JourneyScene state={journey} />
          <div className="kd-row wrap">{JOURNEY.map((s) => <Button key={s} variant="outline" size="compact" aria-pressed={s === journey} onClick={() => setJourney(s)}>{s}</Button>)}</div>
        </Specimen>
      </Section>

      <Section title="CampusMap & SummaryCard">
        <Specimen title={`CampusMap · ${selected ? 'selected' : 'overview'}`} phone note={selected ? 'Justin H. · Playground · With Ms. Chen · Staff update (sample).' : 'Overview · no selected location.'}>
          <CampusMap areas={[{ id: 'c', name: 'Classrooms' }, { id: 'l', name: 'Library' }, { id: 'g', name: 'Gym' }]} selected={selected ? { name: 'Justin H.', initials: 'JH', location: 'Playground' } : null} />
          <Button variant="outline" size="compact" onClick={() => setSelected((s) => !s)}>{selected ? 'Clear selection' : 'Select Justin H.'}</Button>
        </Specimen>
        <Specimen title="SummaryCard" phone note={source}>
          <SummaryCard title="Pickup changes" onOpenSource={(id) => setSource(`Open source message: ${id}`)} footer="Verify the source when a decision affects handoff."
            items={[
              { id: 'sofia', title: 'Sofia’s pickup is 20 minutes later.', sourceLabel: 'Read Elena’s message · 2:48 PM' },
              { id: 'justin', title: 'Justin’s dad is at the North gate.', sourceLabel: 'Read David’s message · 3:14 PM' },
            ]} />
        </Specimen>
      </Section>

      <Section title="Dialog, sheet, ReplyDialog" intro="Focus enters the dialog and returns to the trigger. Escape and the safe action dismiss without changing data.">
        <Specimen title="Confirmation"><Button variant="decision" onClick={() => setDialog('confirm')}>Preview confirmation</Button></Specimen>
        <Specimen title="Sheet"><Button variant="outline" onClick={() => setDialog('sheet')}>Open pickup options</Button></Specimen>
        <Specimen title="ReplyDialog"><Button variant="secondary" onClick={() => setDialog('reply')}>Reply about Sofia</Button></Specimen>
      </Section>

      <Dialog open={dialog === 'confirm'} onClose={() => setDialog(null)} title="End this pickup trip?">
        <p>Arrival sharing will stop. Your child stays in the school’s care, and the teacher will be informed.</p>
        <div className="kd-stack">
          <Button variant="outline" onClick={() => setDialog(null)}>Keep trip active</Button>
          <Button variant="decision" onClick={() => setDialog(null)}>End trip</Button>
        </div>
      </Dialog>
      <Dialog open={dialog === 'sheet'} onClose={() => setDialog(null)} title="Pickup options" variant="sheet" closeLabel="Close pickup options">
        <div className="kd-stack">
          <Button variant="outline" size="compact" onClick={() => setDialog(null)}>Send arrival update</Button>
          <Button variant="outline" size="compact" onClick={() => setDialog(null)}>View pickup pass</Button>
        </div>
      </Dialog>
      <ReplyDialog open={dialog === 'reply'} onClose={() => setDialog(null)} childName="Sofia R." onSend={() => new Promise((r) => setTimeout(r, 600))}
        quickReplies={[{ label: 'Getting ready', text: 'Getting ready. Please wait at the North gate.' }, { label: 'A little more time', text: 'I need a little more time. I’ll update you here.' }]} />
    </>
  );
}
