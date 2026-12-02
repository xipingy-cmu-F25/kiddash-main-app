import { useCallback, useState, type ReactNode } from 'react';
import { figmaFrame } from '../../app/routes';
import {
  AppHeader,
  AttentionCard,
  Avatar,
  BottomSheet,
  CampusMap,
  DragSheet,
  type CampusMapArea,
  type SheetSnap,
  Button,
  Chip,
  Composer,
  GuardianMatch,
  LateCard,
  RingingBanner,
  CountTiles,
  Icon,
  ICON_NAMES,
  IdentityPair,
  JourneyScene,
  type JourneyState,
  List,
  ListRow,
  Logo,
  MenuButton,
  MessageBubble,
  Notice,
  OpenRow,
  ParentNav,
  PickupPass,
  Scanner,
  SearchField,
  DurationPicker,
  TimePicker,
  SlideToConfirm,
  Toast,
  SegmentedControl,
  Skeleton,
  SummaryCard,
  TeacherNav,
  TextLink,
  type CountKind,
} from '../../components';
import styles from './ComponentsScreen.module.css';

function Specimen({
  name,
  frame,
  children,
}: {
  name: string;
  frame?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.specimen} aria-labelledby={`c-${name}`}>
      <h2 id={`c-${name}`} className={styles.name}>
        {name}
        {frame && (
          <a className={styles.frame} href={figmaFrame(frame)} target="_blank" rel="noreferrer">
            Figma {frame}
          </a>
        )}
      </h2>
      <div className={styles.stage}>{children}</div>
    </section>
  );
}

const noop = () => undefined;

const JUSTIN = { name: 'Justin H.', initials: 'JH', detail: 'Grade 2' };
const DAVID = { name: 'David Han', initials: 'DH', detail: 'Dad · Authorized' };
const person = (
  id: string,
  initials: string,
  extra: { stale?: boolean; familyHere?: boolean } = {},
) => ({
  id,
  name: initials,
  initials,
  ...extra,
});
const AREAS: CampusMapArea[] = [
  {
    id: 'loc_classroom',
    name: 'Classrooms',
    count: 4,
    people: [
      person('ava', 'AW'),
      person('mia', 'MT'),
      person('oliver', 'OM'),
      person('sofia', 'SR'),
    ],
  },
  { id: 'loc_library', name: 'Library', count: 1, people: [person('lucas', 'LP')] },
  {
    id: 'loc_playground',
    name: 'Playground',
    count: 3,
    oldestMinutes: 13,
    people: [
      person('emma', 'EL', { stale: true, familyHere: true }),
      person('justin', 'JH', { stale: true, familyHere: true }),
      person('noah', 'NK', { stale: true }),
    ],
  },
  { id: 'loc_gym', name: 'Gym', count: 0, people: [] },
];
const GATE = {
  id: 'loc_north_gate',
  name: 'North gate',
  count: 2,
  people: [
    { id: 'g1', initials: 'DH' },
    { id: 'g2', initials: 'AL' },
  ],
};

/**
 * `/dev/components` — every shared component in every state, with demo copy from the spec.
 * Compare with the Figma component library (402-226) at 402 × 874.
 */
export function ComponentsScreen() {
  const [count, setCount] = useState<CountKind>('attention');
  const [journey, setJourney] = useState<JourneyState>('moving');
  const [query, setQuery] = useState('Jus');
  const [draft, setDraft] = useState('I’ll be 20 minutes late today.');
  const [wait, setWait] = useState(10);
  const [arrival, setArrival] = useState('2026-12-01T15:35:00');
  const [toast, setToast] = useState<string | null>(null);
  const clearToast = useCallback(() => setToast(null), []);
  const [sheet, setSheet] = useState(false);
  const [sheetSnap, setSheetSnap] = useState<SheetSnap>('half');
  const [sheetOpen, setSheetOpen] = useState(true);
  const [role, setRole] = useState<'teacher' | 'parent'>('teacher');
  const [klass, setKlass] = useState('Grade 2');

  return (
    <main className={styles.page}>
      <TextLink to="/dev">‹ Demo controls</TextLink>
      <h1 className={styles.title}>Components</h1>
      <p className={styles.help}>
        Every shared component in <code>src/components/</code>. Need a new state? Add it here in the
        same PR.
      </p>

      <Specimen name="Logo · Icon" frame="14-5">
        <Logo />
        <div className={styles.row}>
          {ICON_NAMES.map((name) => (
            <span key={name} className={styles.iconCell}>
              <Icon name={name} />
              <code>{name}</code>
            </span>
          ))}
        </div>
      </Specimen>

      <Specimen name="Button" frame="14-72">
        <Button variant="scan" icon="scan" fullWidth>
          Scan pickup code
        </Button>
        <Button variant="primary" fullWidth>
          Confirm handoff
        </Button>
        <Button variant="secondary" fullWidth>
          Back to pickup
        </Button>
        <Button variant="outline" fullWidth>
          Write a different reply
        </Button>
        <Button variant="plain">Can’t scan? Get help</Button>
        <Button variant="primary" fullWidth disabled>
          Confirm handoff
        </Button>
        <Button variant="primary" fullWidth loading loadingLabel="Checking…">
          Confirm handoff
        </Button>
        <div className={styles.row}>
          <Button variant="secondary" size="compact">
            ← Wait
          </Button>
          <Button variant="secondary" size="compact">
            Ready →
          </Button>
          <Button variant="outline" size="compact">
            Outline
          </Button>
          <Button variant="plain" size="compact">
            Plain
          </Button>
        </div>
      </Specimen>

      <Specimen name="CountTile" frame="199-1229">
        <CountTiles
          counts={{ attention: 2, pickedUp: 12, remaining: 8 }}
          selected={count}
          onSelect={setCount}
        />
      </Specimen>

      <Specimen name="SearchField" frame="14-158">
        <SearchField
          label="Find a student"
          hideLabel
          placeholder="Find a student"
          value=""
          onChange={noop}
        />
        <SearchField label="Find a student" hideLabel value={query} onChange={setQuery} />
        <SearchField
          label="Find a student"
          hideLabel
          placeholder="Find a student"
          value=""
          onChange={noop}
          disabled
        />
      </Specimen>

      <Specimen name="Chip" frame="14-183">
        <div className={styles.row}>
          <Chip>Picked up</Chip>
          <Chip tone="successSoft">Identity checked</Chip>
          <Chip tone="attention">New message</Chip>
          <Chip tone="warning">Code expired</Chip>
          <Chip tone="info">AI summary</Chip>
        </div>
      </Specimen>

      <Specimen name="Avatar" frame="17-242">
        <div className={styles.row}>
          <Avatar initials="JH" />
          <Avatar initials="DH" />
          <Avatar initials="MC" />
          <Avatar size="small" initials="NK" />
          <Avatar size="large" initials="JH" />
        </div>
      </Specimen>

      <Specimen name="AttentionCard" frame="14-193">
        <AttentionCard
          kind="arrived"
          name="Justin H."
          initials="JH"
          status="Dad arrived · Just now"
          quote="I’m at the North gate."
          onOpen={noop}
        />
        <AttentionCard
          kind="message"
          name="Sofia R."
          initials="SR"
          status="New message · 2 min ago"
          quote="I’ll be 20 minutes late today."
          onOpen={noop}
        />
      </Specimen>

      <Specimen name="ListRow" frame="14-211">
        <List label="Default">
          <ListRow
            leading={<Avatar initials="NK" />}
            title="Noah K."
            subtitle="Playground · Parent here"
            to="/dev/components"
          />
        </List>
        <List ordered label="Arrival">
          <ListRow
            variant="arrival"
            order={1}
            title="Justin H."
            subtitle="David Han · Dad · 3:12 PM"
            to="/dev/components"
          />
          <ListRow
            variant="arrival"
            order={2}
            title="Noah K."
            subtitle="Jordan Kim · Mom · 3:13 PM"
            to="/dev/components"
          />
        </List>
        <List label="History">
          <ListRow
            variant="history"
            leading={<Avatar initials="EL" />}
            title="Emma L."
            subtitle="Mom · Vivian Lee · 3:11 PM"
          />
        </List>
        <List label="Compact">
          <ListRow variant="compact" title="Grade 2 Dismissal" subtitle="18 families" />
        </List>
      </Specimen>

      <Specimen name="Notice">
        <Notice title="Next: Justin H.">
          <p>Parent is waiting. Verify their pickup code before the handoff.</p>
        </Notice>
        <Notice tone="warning" title="Code expired">
          <p>Ask the parent to refresh their pickup code.</p>
        </Notice>
        <Notice tone="info" title="AI summary">
          <p>AI summaries never change pickup authorization.</p>
        </Notice>
      </Specimen>

      <Specimen name="MessageBubble" frame="14-772">
        <MessageBubble sender="David Han" time="3:12 PM">
          <p>I’m at the North gate.</p>
        </MessageBubble>
        <MessageBubble sender="Ms. Chen" time="3:13 PM" outgoing>
          <p>Got it! I’m getting Justin ready for you.</p>
        </MessageBubble>
        <MessageBubble sender="David Han" time="3:14 PM" outgoing failed onRetry={noop}>
          <p>I’ll be 20 minutes late today.</p>
        </MessageBubble>
      </Specimen>

      <Specimen name="Composer">
        <Composer label="Message to Ms. Chen" value={draft} onChange={setDraft} onSend={noop} />
        <Composer
          label="Message to Ms. Chen"
          value={draft}
          onChange={setDraft}
          onSend={noop}
          sending
        />
      </Specimen>

      <Specimen name="BottomSheet" frame="43-497">
        <Button variant="secondary" onClick={() => setSheet(true)}>
          Open sheet
        </Button>
        <BottomSheet
          open={sheet}
          onClose={() => setSheet(false)}
          title="Justin’s dad is about 2 min away"
          closeLabel="Close"
        >
          <p>Your reply goes straight to David.</p>
          <div className={styles.row}>
            <Button variant="secondary" size="compact" onClick={() => setSheet(false)}>
              ← Wait
            </Button>
            <Button variant="secondary" size="compact" onClick={() => setSheet(false)}>
              Ready →
            </Button>
          </div>
        </BottomSheet>
      </Specimen>

      <Specimen name="Skeleton">
        <Skeleton inline shapes={['tile', 'tile', 'tile']} label="Loading counts" />
        <Skeleton shapes={['title', 'card', 'row', 'row']} label="Loading list" />
      </Specimen>

      <Specimen name="DurationPicker · TimePicker">
        <DurationPicker label="How much more time?" value={wait} onChange={setWait} />
        <TimePicker
          label="When will you arrive?"
          value={arrival}
          onChange={setArrival}
          from="2026-12-01T15:00:00"
        />
      </Specimen>

      <Specimen name="SegmentedControl · MenuButton">
        <SegmentedControl
          label="Sign in as"
          value={role}
          onChange={setRole}
          options={[
            { value: 'teacher', label: 'Teacher' },
            { value: 'parent', label: 'Parent' },
          ]}
        />
        <MenuButton
          label="Class and account"
          trigger={klass}
          items={[
            {
              key: 'g1',
              label: 'Grade 1',
              checked: klass === 'Grade 1',
              onSelect: () => setKlass('Grade 1'),
            },
            {
              key: 'g2',
              label: 'Grade 2',
              checked: klass === 'Grade 2',
              onSelect: () => setKlass('Grade 2'),
            },
            { key: 'out', label: 'Sign out', separated: true, onSelect: noop },
          ]}
        />
      </Specimen>

      <Specimen name="AppHeader">
        <div className={styles.frameBox}>
          <AppHeader trailing={<Chip tone="warning">Demo</Chip>} />
        </div>
        <div className={styles.frameBox}>
          <AppHeader title="Scan pickup code" leading={<Icon name="close" alt="Close" />} />
        </div>
      </Specimen>

      <Specimen name="TeacherNav · ParentNav" frame="14-265">
        <div className={styles.frameBox}>
          <TeacherNav current="Pickup" />
        </div>
        <div className={styles.frameBox}>
          <ParentNav current="Chat" />
        </div>
      </Specimen>
      <Specimen name="IdentityPair">
        <IdentityPair student={JUSTIN} guardian={DAVID} />
      </Specimen>

      <Specimen name="GuardianMatch" frame="43-557">
        <GuardianMatch student={JUSTIN} guardian={DAVID} onMatch={noop} onMismatch={noop} />
      </Specimen>

      <Specimen name="LateCard">
        <div className={styles.stack}>
          <LateCard
            name="Sofia R."
            initials="SR"
            status="Late pickup · Expected 3:35 PM"
            detail="Rings at 3:35 PM"
            quote="I’ll be 20 minutes late today. I expect to arrive at 3:35 PM."
            replied
            ringing={false}
            onOpen={noop}
            onReady={noop}
            onSnooze={noop}
          />
          <LateCard
            name="Sofia R."
            initials="SR"
            status="Sofia R.’s mom is due now · North gate"
            detail="Expected 3:35 PM"
            ringing
            onOpen={noop}
            onReady={noop}
            onSnooze={noop}
          />
        </div>
      </Specimen>

      <Specimen name="RingingBanner">
        <RingingBanner text="2 late pickups now: Sofia R., Oliver M." />
      </Specimen>

      <Specimen name="Scanner" frame="14-448">
        {/* inactive: the gallery never turns the camera on */}
        <Scanner active={false} onRead={noop} />
        <Scanner active={false} onRead={noop} state="captured" />
        <Scanner active={false} onRead={noop} state="invalid" />
      </Specimen>

      <Specimen name="CampusMap" frame="17-246">
        <div className={styles.mapBox}>
          <CampusMap areas={AREAS} gate={GATE} onSelect={noop} />
        </div>
        <div className={styles.mapBox}>
          <CampusMap
            areas={AREAS}
            gate={GATE}
            found={{ personId: 'justin', title: 'Justin H.', detail: '3:02 PM · 13 min ago' }}
          />
        </div>
      </Specimen>

      <Specimen name="DragSheet">
        <div className={styles.sheetBox}>
          <Button variant="outline" size="compact" onClick={() => setSheetOpen(true)}>
            Open sheet
          </Button>
          {sheetOpen && (
            <DragSheet
              snap={sheetSnap}
              onSnapChange={setSheetSnap}
              onClose={() => setSheetOpen(false)}
              labelledBy="dragsheet-demo"
            >
              <h3 id="dragsheet-demo" tabIndex={-1}>
                Playground · 3
              </h3>
              <p>
                Drag the handle (down past half closes), press it for half ↔ full, or press Escape.
              </p>
            </DragSheet>
          )}
        </div>
      </Specimen>

      <Specimen name="SummaryCard">
        <SummaryCard
          title="Pickup, at a glance"
          meta="AI summary · Updated at 3:14 PM"
          items={[
            {
              id: 'sofia',
              title: 'Sofia R. · 20 minutes late',
              detail: 'Elena will arrive at about 3:35 PM.',
              sourceLabel: 'Source: Elena · 3:01 PM',
              sourceTo: '/dev/components',
            },
          ]}
          footer="AI summaries never change pickup authorization."
        />
      </Specimen>

      <Specimen name="JourneyScene" frame="93-1154">
        <SegmentedControl
          label="Journey state"
          options={(['start', 'moving', 'near', 'atGate', 'complete', 'manual'] as const).map(
            (value) => ({ value, label: value }),
          )}
          value={journey}
          onChange={setJourney}
        />
        <JourneyScene
          state={journey}
          title="A little closer."
          subtitle="Justin is at school"
          etaMinutes={journey === 'moving' ? 8 : journey === 'near' ? 2 : null}
          etaLabel="min to North gate"
          status={journey === 'manual' ? <Chip>Location not shared</Chip> : undefined}
          traveller={{ initials: 'DH' }}
          child={{ initials: 'JH' }}
        />
      </Specimen>

      <Specimen name="OpenRow" frame="199-1270">
        <OpenRow title="Start today’s pickup" subtitle="Choose sharing or manual updates" />
        <OpenRow title="Show pickup code" subtitle="Ms. Chen scans it at the gate" icon="qr" />
        <OpenRow title="Sending…" subtitle="Loading state" loading />
        <OpenRow title="Disabled" subtitle="Not available right now" disabled />
      </Specimen>

      <Specimen name="SlideToConfirm · Toast">
        <SlideToConfirm
          title="I’m at school"
          knob={<Avatar initials="DH" src="/portraits/david.jpg" />}
          onConfirm={() => setToast('Delivered · 3:12 PM')}
        />
        <Toast message={toast} onDone={clearToast} />
      </Specimen>

      <Specimen name="PickupPass" frame="14-452">
        <PickupPass
          payload="kiddash-demo://pass/KD-DAV-JUS-1"
          code="KD-DAV-JUS-1"
          guardianLabel="David Han · Dad"
          approval="On Justin’s approved pickup list"
          status="active"
        />
        <PickupPass
          payload="kiddash-demo://pass/KD-DAV-JUS-1"
          code="KD-DAV-JUS-1"
          guardianLabel="David Han · Dad"
          approval="On Justin’s approved pickup list"
          status="expired"
        />
      </Specimen>
    </main>
  );
}
