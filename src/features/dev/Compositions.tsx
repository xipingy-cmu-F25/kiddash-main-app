import { useState } from 'react';
import {
  ArrivalStatus,
  AttentionCard,
  Avatar,
  Chip,
  CountTile,
  EmptyState,
  Field,
  Icon,
  IdentityPair,
  Input,
  List,
  ListRow,
  MenuButton,
  MessageBubble,
  Notice,
  OpenRow,
  ProgressSteps,
  SearchField,
  SearchResult,
  Stack,
  Textarea,
  TextLink,
} from '../../components';
import { Section, Specimen } from './Specimen';
import styles from './ComponentsScreen.module.css';

export function Compositions() {
  const [query, setQuery] = useState('');
  const [grade, setGrade] = useState('g2');
  const [opened, setOpened] = useState(0);
  return (
    <>
      <Section
        title="Field & SearchField"
        intro="Labels stay visible. Validate after a submit attempt, keep what was typed, and say what to correct."
      >
        <Specimen title="Field · help" phone>
          <Field
            label="Pickup pass code"
            help="The code is printed under the QR on the parent’s pass."
          >
            {(p) => <Input {...p} defaultValue="KD-DAV-JUS-1" />}
          </Field>
        </Specimen>
        <Specimen title="Field · error" phone>
          <Field label="Your reply" error="Write a reply or choose a quick response.">
            {(p) => <Textarea {...p} />}
          </Field>
        </Specimen>
        <Specimen
          title="SearchField"
          phone
          note={query ? `Typed: ${query}` : 'Focus shows a 3 px ink ring.'}
        >
          <SearchField
            label="Find a student"
            placeholder="Find a student"
            value={query}
            onChange={setQuery}
          />
        </Specimen>
        <Specimen title="SearchField · disabled" phone>
          <SearchField
            label="Find a student"
            placeholder="Find a student"
            value=""
            onChange={() => {}}
            disabled
          />
        </Specimen>
      </Section>

      <Section
        title="CountTile"
        intro="48 px numeral, 12 px label. A button that opens or filters its list; the selected tile is inset."
      >
        <Specimen title="attention · selected">
          <CountTile kind="attention" label="Attention" count={2} selected />
        </Specimen>
        <Specimen title="pickedUp">
          <CountTile kind="pickedUp" label="Picked up" count={12} />
        </Specimen>
        <Specimen title="remaining">
          <CountTile kind="remaining" label="Remaining" count={8} />
        </Specimen>
      </Section>

      <Section title="ListRow" intro="Line separator, no shadow. Names and messages wrap.">
        <Specimen title="default · roster" phone>
          <List label="Roster example">
            <ListRow
              leading={<Avatar initials="JH" />}
              title="Justin H."
              subtitle="Playground · Parent here"
            />
          </List>
        </Specimen>
        <Specimen title="arrival · ordered" phone>
          <List ordered label="Arrival example">
            <ListRow order={1} title="Justin H." subtitle="David Han · Dad · 3:12 PM" />
          </List>
        </Specimen>
        <Specimen title="history" phone>
          <List label="History example">
            <ListRow
              leading={<Avatar initials="BL" />}
              title="Ben L."
              subtitle="Mom · Vivian Lee · 3:11 PM"
              trailing={<Icon name="check" alt="Handoff confirmed" />}
            />
          </List>
        </Specimen>
        <Specimen title="compact" phone>
          <List label="Compact example">
            <ListRow
              compact
              title="Sofia R."
              subtitle="Grade 2"
              trailing={<Chip tone="attention">New message</Chip>}
            />
          </List>
        </Specimen>
      </Section>

      <Section
        title="AttentionCard & MessageBubble"
        intro="The whole card is one button. Bubbles are content; their actions are named separately."
      >
        <Specimen
          title="AttentionCard · arrived"
          phone
          note={opened ? `Opened ${opened}×` : 'Tap anywhere on the card.'}
        >
          <AttentionCard
            name="Justin H."
            initials="JH"
            status="Dad arrived · Just now"
            onOpen={() => setOpened((n) => n + 1)}
          >
            “I’m at the North gate.”
          </AttentionCard>
        </Specimen>
        <Specimen title="AttentionCard · message" phone>
          <AttentionCard
            name="Sofia R."
            initials="SR"
            status="New message · 2 min ago"
            onOpen={() => setOpened((n) => n + 1)}
          >
            “I’ll be 20 minutes late today.”
          </AttentionCard>
        </Specimen>
        <Specimen title="MessageBubble" phone>
          <Stack gap={12}>
            <MessageBubble
              meta="David Han · 3:12 PM"
              actions={<TextLink flush>Reply to David</TextLink>}
            >
              I’m at the North gate.
            </MessageBubble>
            <MessageBubble kind="outgoing" meta="You · 3:13 PM">
              Got it, thank you.
            </MessageBubble>
            <MessageBubble kind="ready" meta="Ms. Chen · Just now">
              I’m bringing Justin to the North gate.
            </MessageBubble>
            <MessageBubble kind="wait" meta="Ms. Chen · Just now">
              Justin needs about 5 more minutes. Please wait at North gate.
            </MessageBubble>
          </Stack>
        </Specimen>
      </Section>

      <Section title="Rows & states">
        <Specimen title="OpenRow" phone>
          <OpenRow title="Start pickup" subtitle="Let Ms. Chen know you’re on your way" />
        </Specimen>
        <Specimen title="OpenRow · disabled" phone>
          <OpenRow
            title="I’m at the North gate"
            subtitle="Tap when you have actually arrived"
            disabled
          />
        </Specimen>
        <Specimen title="ArrivalStatus" phone>
          <ArrivalStatus state="off" />
          <ArrivalStatus state="sharing" />
          <ArrivalStatus state="manual" />
        </Specimen>
        <Specimen title="SearchResult" phone>
          <SearchResult
            name="Justin H."
            initials="JH"
            detail="Playground · With Ms. Chen"
            onSelect={() => {}}
          />
        </Specimen>
        <Specimen title="EmptyState" phone>
          <EmptyState
            title="You’re all caught up."
            actions={<TextLink>View remaining students</TextLink>}
          >
            No updates need a reply. Children remain in your care until handoff.
          </EmptyState>
        </Specimen>
      </Section>

      <Section title="Notice, MenuButton, ProgressSteps, IdentityPair">
        <Specimen title="Notice" phone>
          <Notice title="Next: Justin H.">
            Parent is waiting. Verify their pickup pass before the handoff.
          </Notice>
          <Notice kind="warning" title="Keep Justin with you">
            Ask the school office to verify this person before releasing Justin.
          </Notice>
          <Notice kind="info" title="Your message">
            I’ll be 20 minutes late today.
          </Notice>
        </Specimen>
        <Specimen title="MenuButton" note="Arrow keys move, Enter selects, Escape closes.">
          <div className={styles.tall}>
            <MenuButton
              label="Choose a class"
              value={grade}
              onChange={setGrade}
              options={[
                { value: 'g1', label: 'Grade 1' },
                { value: 'g2', label: 'Grade 2' },
              ]}
              actions={[{ label: 'Sign out', onSelect: () => {} }]}
            />
          </div>
        </Specimen>
        <Specimen title="ProgressSteps" phone>
          <ProgressSteps label="Pickup steps" steps={['Pass', 'Identity', 'Handoff']} current={1} />
        </Specimen>
        <Specimen title="IdentityPair" phone>
          <IdentityPair
            student={{ name: 'Justin H.', initials: 'JH', detail: 'Grade 2' }}
            guardian={{ name: 'David Han', initials: 'DH', detail: 'Dad · Authorized' }}
          />
        </Specimen>
      </Section>
    </>
  );
}
