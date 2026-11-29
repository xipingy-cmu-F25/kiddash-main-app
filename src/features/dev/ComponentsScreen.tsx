import { useState, type ReactNode } from 'react';
import { figmaFrame } from '../../app/routes';
import {
  AppHeader,
  AttentionCard,
  Avatar,
  BottomSheet,
  Button,
  Chip,
  Composer,
  CountTiles,
  Icon,
  ICON_NAMES,
  List,
  ListRow,
  Logo,
  MenuButton,
  MessageBubble,
  Notice,
  ParentNav,
  SearchField,
  SegmentedControl,
  Skeleton,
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

/**
 * `/dev/components` — every shared component in every state, with demo copy from the spec.
 * Compare with the Figma component library (402-226) at 402 × 874.
 */
export function ComponentsScreen() {
  const [count, setCount] = useState<CountKind>('attention');
  const [query, setQuery] = useState('Jus');
  const [draft, setDraft] = useState('I’ll be 20 minutes late today.');
  const [sheet, setSheet] = useState(false);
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
          <Chip tone="warning">Pass expired</Chip>
          <Chip tone="info">AI summary</Chip>
        </div>
      </Specimen>

      <Specimen name="Avatar" frame="17-242">
        <div className={styles.row}>
          <Avatar initials="JH" />
          <Avatar initials="DH" />
          <Avatar initials="MC" />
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
          <p>Parent is waiting. Verify their pickup pass before the handoff.</p>
        </Notice>
        <Notice tone="warning" title="Pass expired">
          <p>Ask the parent to refresh their pickup pass.</p>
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
          <AppHeader title="Scan pickup pass" leading={<Icon name="close" alt="Close" />} />
        </div>
      </Specimen>

      <Specimen name="TeacherNav · ParentNav" frame="14-265">
        <div className={styles.frameBox}>
          <TeacherNav current="Pickup" />
        </div>
        <div className={styles.frameBox}>
          <ParentNav current="My code" />
        </div>
      </Specimen>
    </main>
  );
}
