import { useState } from 'react';
import {
  AppHeader,
  ApproachingResponse,
  ArrivalQueue,
  BottomSheet,
  Button,
  CampusMap,
  CountSelector,
  Field,
  GuardianMatch,
  JourneyScene,
  ParentNav,
  PickupPass,
  ReplyDialog,
  Scanner,
  Select,
  Stack,
  SummaryCard,
  TeacherNav,
  Text,
  TextLink,
  type CountKind,
  type JourneyState,
  type ParentTab,
  type ScannerState,
  type TeacherTab,
} from '../../components';
import { Section, Specimen } from './Specimen';

const JOURNEY: JourneyState[] = ['start', 'moving', 'near', 'atGate', 'complete', 'manual'];
const TEACHER_TABS: TeacherTab[] = ['Map', 'Pickup', 'Chat', 'Alerts'];
const PARENT_TABS: ParentTab[] = ['Pickup', 'Chat', 'My code'];
const student = { name: 'Justin H.', initials: 'JH', detail: 'Grade 2' };
const guardian = { name: 'David Han', initials: 'DH', detail: 'Dad · Authorized' };

export function Sections() {
  const [count, setCount] = useState<CountKind>('attention');
  const [approach, setApproach] = useState<'prompt' | 'ready' | 'wait'>('prompt');
  const [matched, setMatched] = useState(false);
  const [matchNote, setMatchNote] = useState('Swipe the pair, or use the buttons.');
  const [journey, setJourney] = useState<JourneyState>('start');
  const [scanner, setScanner] = useState<ScannerState>('ready');
  const [selected, setSelected] = useState(false);
  const [sheet, setSheet] = useState<'confirm' | 'bottom' | 'reply' | null>(null);
  const [source, setSource] = useState('Select a source link.');

  return (
    <>
      <Section
        title="AppHeader & navigation"
        intro="Teacher: Map · Pickup · Chat · Alerts. Parent: Pickup · Chat · My code. The order is fixed and one destination is current."
      >
        <Specimen title="AppHeader · teacher" phone>
          <AppHeader
            trailing={
              <>
                <Button variant="outline" size="compact">
                  Grade 2 ⌄
                </Button>
                <TextLink>Demo</TextLink>
              </>
            }
          />
        </Specimen>
        <Specimen title="AppHeader · parent" phone>
          <AppHeader
            trailing={
              <Text as="span" variant="label" uppercase muted>
                Parent
              </Text>
            }
          />
        </Specimen>
        {TEACHER_TABS.map((t) => (
          <Specimen key={t} title={`TeacherNav · ${t}`} phone>
            <TeacherNav current={t} />
          </Specimen>
        ))}
        {PARENT_TABS.map((t) => (
          <Specimen key={t} title={`ParentNav · ${t}`} phone>
            <ParentNav current={t} />
          </Specimen>
        ))}
      </Section>

      <Section
        title="CountSelector & ArrivalQueue"
        intro="Picked up + Remaining = class size (12 + 8 = 20). Attention is a subset of Remaining."
      >
        <Specimen title={`CountSelector · ${count} selected`} phone>
          <CountSelector
            counts={{ attention: 2, pickedUp: 12, remaining: 8 }}
            selected={count}
            onSelect={setCount}
          />
        </Specimen>
        <Specimen title="ArrivalQueue" phone note="Ordered by check-in time, never by ETA.">
          <ArrivalQueue
            entries={[
              {
                id: '1',
                position: 1,
                studentName: 'Justin H.',
                detail: 'David Han · Dad · 3:12 PM',
              },
              {
                id: '2',
                position: 2,
                studentName: 'Noah K.',
                detail: 'Jordan Kim · Mom · 3:13 PM',
              },
              { id: '3', position: 3, studentName: 'Emma L.', detail: 'Alex Li · Dad · 3:14 PM' },
            ]}
          />
        </Specimen>
      </Section>

      <Section
        title="ApproachingResponse"
        intro="prompt (cream), ready (mist), wait (honey). Replying is preparation, not a recorded handoff."
      >
        <Specimen title={`Live · ${approach}`} phone>
          {approach === 'prompt' ? (
            <ApproachingResponse
              state="prompt"
              eyebrow="Parent approaching"
              title="Justin’s dad is almost here."
              footnote="Your reply goes straight to David."
              onReady={() => setApproach('ready')}
              onWait={() => setApproach('wait')}
            >
              <Text>
                David Han · Dad
                <br />
                About 2 min · North gate
              </Text>
              <Text variant="strong">Can you get Justin ready?</Text>
            </ApproachingResponse>
          ) : approach === 'ready' ? (
            <ApproachingResponse state="ready" title="Getting Justin ready.">
              <Text variant="strong">David has been notified.</Text>
              <Text muted>Justin stays in your care.</Text>
            </ApproachingResponse>
          ) : (
            <ApproachingResponse state="wait" title="A little more time.">
              <Text variant="strong">David has been notified.</Text>
              <Text muted>Please wait about 5 minutes.</Text>
            </ApproachingResponse>
          )}
          {approach !== 'prompt' && (
            <Button variant="outline" size="compact" onClick={() => setApproach('prompt')}>
              Reset prompt
            </Button>
          )}
        </Specimen>
      </Section>

      <Section
        title="Scanner, GuardianMatch, PickupPass"
        intro="A scan is not authorization and a matched identity is not a handoff. Only “Confirm handoff” records a pickup."
      >
        <Specimen title="Scanner" phone>
          <Field label="Scanner state">
            {(p) => (
              <Select
                {...p}
                value={scanner}
                onChange={(e) => setScanner(e.target.value as ScannerState)}
              >
                <option value="ready">ready</option>
                <option value="captured">captured</option>
                <option value="invalid">invalid</option>
              </Select>
            )}
          </Field>
          <Scanner state={scanner} />
        </Specimen>
        <Specimen
          title={`GuardianMatch · ${matched ? 'matched' : 'default'}`}
          phone
          note={matchNote}
        >
          <GuardianMatch
            student={student}
            guardian={guardian}
            matched={matched}
            onMatch={() => {
              setMatched(true);
              setMatchNote('Matched. No handoff recorded.');
            }}
            onMismatch={() => setMatchNote('Doesn’t match. No handoff recorded.')}
          />
          {matched && (
            <Button
              variant="outline"
              size="compact"
              onClick={() => {
                setMatched(false);
                setMatchNote('Swipe the pair, or use the buttons.');
              }}
            >
              Reset
            </Button>
          )}
        </Specimen>
        <Specimen title="PickupPass · active" phone>
          <PickupPass
            guardianLabel="David Han · Dad"
            approval="On Justin’s approved pickup list"
            code="KD-DAV-JUS-1"
            status="active"
          />
        </Specimen>
        <Specimen title="PickupPass · expired" phone>
          <PickupPass
            guardianLabel="David Han · Dad"
            approval="On Justin’s approved pickup list"
            code="KD-DAV-JUS-1"
            status="expired"
          />
        </Specimen>
      </Section>

      <Section
        title="JourneyScene"
        intro="Parent Pickup hero. Illustrative progress, not a live map; the manual path stays distinct."
      >
        <Specimen title={`Live · ${journey}`} phone>
          <JourneyScene
            state={journey}
            title={
              journey === 'atGate'
                ? 'You’re here.'
                : journey === 'complete'
                  ? 'Together.'
                  : journey === 'manual'
                    ? 'Your own pace.'
                    : 'A little closer.'
            }
            subtitle="North gate"
            etaMinutes={journey === 'moving' ? 8 : journey === 'near' ? 2 : null}
            etaLabel="min to North gate"
          />
          <Stack direction="row" gap={8} wrap>
            {JOURNEY.map((s) => (
              <Button
                key={s}
                variant={s === journey ? 'secondary' : 'outline'}
                size="compact"
                aria-pressed={s === journey}
                onClick={() => setJourney(s)}
              >
                {s}
              </Button>
            ))}
          </Stack>
        </Specimen>
      </Section>

      <Section title="CampusMap & SummaryCard">
        <Specimen title={`CampusMap · ${selected ? 'selected' : 'overview'}`} phone>
          <CampusMap
            areas={[
              { id: 'c', name: 'Classrooms', count: 4 },
              { id: 'l', name: 'Library', count: 1 },
              { id: 'g', name: 'Gym', count: 0 },
              { id: 'p', name: 'Playground', count: 3 },
            ]}
            selected={
              selected ? { name: 'Justin H.', initials: 'JH', location: 'Playground' } : null
            }
            source="Reported at 3:14 PM · Not a live GPS location"
          />
          <Button variant="outline" size="compact" onClick={() => setSelected((s) => !s)}>
            {selected ? 'Clear selection' : 'Select Justin H.'}
          </Button>
        </Specimen>
        <Specimen title="SummaryCard" phone note={source}>
          <SummaryCard
            title="Pickup, at a glance"
            onOpenSource={(id) => setSource(`Open source message: ${id}`)}
            disclaimer="AI summaries never change pickup authorization."
            items={[
              {
                id: 'sofia',
                title: 'Sofia R. · 20 minutes late',
                detail: 'Elena will arrive at about 3:35 PM.',
                sourceLabel: 'Source: Elena · 3:01 PM →',
              },
              {
                id: 'noah',
                title: 'Noah K. · Bring his coat',
                detail: 'Jordan asked for Noah’s blue coat.',
                sourceLabel: 'Source: Jordan · 2:58 PM →',
              },
            ]}
          />
        </Specimen>
      </Section>

      <Section
        title="BottomSheet & ReplyDialog"
        intro="28% scrim. Focus enters the sheet and returns to the trigger. Escape and the safe action dismiss without changing data."
      >
        <Specimen title="center · confirmation">
          <Button variant="primary" onClick={() => setSheet('confirm')}>
            Preview confirmation
          </Button>
        </Specimen>
        <Specimen title="bottom · sheet">
          <Button variant="outline" onClick={() => setSheet('bottom')}>
            Open sheet
          </Button>
        </Specimen>
        <Specimen title="ReplyDialog">
          <Button variant="secondary" onClick={() => setSheet('reply')}>
            Reply about Sofia
          </Button>
        </Specimen>
      </Section>

      <BottomSheet
        open={sheet === 'confirm'}
        onClose={() => setSheet(null)}
        title="End this pickup trip?"
        placement="center"
      >
        <Text>Justin H. is still at school. Location sharing will stop.</Text>
        <Button variant="outline" onClick={() => setSheet(null)}>
          Keep trip active
        </Button>
        <Button variant="primary" onClick={() => setSheet(null)}>
          End trip
        </Button>
      </BottomSheet>
      <BottomSheet
        open={sheet === 'bottom'}
        onClose={() => setSheet(null)}
        title="Trip options"
        closeLabel="Close trip options"
      >
        <Button variant="outline" size="compact" onClick={() => setSheet(null)}>
          Message Ms. Chen
        </Button>
        <Button variant="outline" size="compact" onClick={() => setSheet(null)}>
          Pickup history
        </Button>
      </BottomSheet>
      <ReplyDialog
        open={sheet === 'reply'}
        onClose={() => setSheet(null)}
        childName="Sofia R."
        onSend={() => new Promise((r) => setTimeout(r, 600))}
        describeError={() => 'Your reply didn’t send.'}
        quickReplies={[{ label: 'Got it', text: 'Got it, thank you for letting me know.' }]}
      />
    </>
  );
}
