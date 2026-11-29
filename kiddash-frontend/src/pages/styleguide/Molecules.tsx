import { useState } from 'react';
import { Avatar, Chip, Icon, Input, Textarea, TextLink } from '@/components/atoms';
import { ArrivalStatus, AttentionCard, CountTile, EmptyState, Field, IdentityPair, List, ListRow, MenuButton, MessageBubble, Notice, OpenRow, ProgressSteps, SearchField, SearchResult } from '@/components/molecules';
import { Section, Specimen } from './Specimen';

export function Molecules() {
  const [query, setQuery] = useState('');
  const [grade, setGrade] = useState('g2');
  const [opened, setOpened] = useState(0);
  return (
    <>
      <Section title="Field & SearchField" intro="Labels stay visible. Validate after a submit attempt, keep what was typed, and say what to correct.">
        <Specimen title="Field · help" phone><Field label="Child" help="Include anything the teacher needs to know today.">{(p) => <Input {...p} defaultValue="Justin H." />}</Field></Specimen>
        <Specimen title="Field · error" phone><Field label="Message (required)" error="Enter a message so the teacher knows what changed.">{(p) => <Textarea {...p} />}</Field></Specimen>
        <Specimen title="SearchField" phone note={query ? `Typed: ${query}` : 'Focus shows a 3 px ink outline.'}><SearchField label="Find a student" placeholder="Search by name" value={query} onChange={setQuery} /></Specimen>
        <Specimen title="SearchField · disabled" phone note="Available after a class is selected."><SearchField label="Find a student" placeholder="Search by name" value="" onChange={() => {}} disabled /></Specimen>
      </Section>

      <Section title="CountTile" intro="48 px number, 12 px label. The selected tile is inset.">
        <Specimen title="Attention / selected"><CountTile tone="attention" label="Attention" value={2} selected /></Specimen>
        <Specimen title="Picked up"><CountTile tone="pickedUp" label="Picked up" value={12} /></Specimen>
        <Specimen title="Remaining"><CountTile tone="remaining" label="Remaining" value={8} /></Specimen>
      </Section>

      <Section title="ListRow" intro="Full-width rows. Names and messages wrap.">
        <Specimen title="Default / roster" phone><List><ListRow leading={<Avatar initials="JH" />} title="Justin H." subtitle="Grade 2 · In school’s care" /></List></Specimen>
        <Specimen title="Arrival / ordered" phone><List ordered><ListRow order={1} title="Justin H." subtitle="David Han · North gate · 3:14 PM" trailing={<Chip tone="success">Arrived</Chip>} /></List></Specimen>
        <Specimen title="History / completed" phone><List><ListRow leading={<Avatar initials="BL" />} title="Ben L." subtitle="Mom · Vivian Lee · 3:11 PM" trailing={<Icon name="check" alt="Completed" />} /></List></Specimen>
        <Specimen title="Compact" phone><List><ListRow compact title="Sofia R." subtitle="Grade 2" trailing={<Chip tone="attention">Message</Chip>} /></List></Specimen>
      </Section>

      <Section title="AttentionCard & MessageBubble" intro="The whole card is one button. Bubbles are content; their actions are named separately.">
        <Specimen title="AttentionCard" phone note={opened ? `Opened ${opened}×` : 'Tap anywhere on the card.'}>
          <AttentionCard name="Sofia R." initials="SR" meta="New message · 2 min ago" cue="Read & reply" onOpen={() => setOpened((n) => n + 1)}>“Could you bring Sofia’s jacket? I left it by the classroom door this morning.”</AttentionCard>
        </Specimen>
        <Specimen title="MessageBubble · incoming / outgoing" phone>
          <div className="kd-stack tight">
            <MessageBubble sender="David Han · Justin’s dad" meta="3:14 PM · Received" actions={<TextLink>Reply to David</TextLink>}>I’m at the North gate.</MessageBubble>
            <MessageBubble sender="Ms. Chen" meta="3:15 PM · Sent" outgoing>I’m getting Justin ready.</MessageBubble>
          </div>
        </Specimen>
      </Section>

      <Section title="Arrival & search rows">
        <Specimen title="OpenRow" phone><OpenRow icon="pickup" title="Start today’s pickup" subtitle="Choose sharing or manual updates" /></Specimen>
        <Specimen title="ArrivalStatus / off" phone><ArrivalStatus>Arrival sharing is off.</ArrivalStatus></Specimen>
        <Specimen title="SearchResult" phone><SearchResult name="Justin H." initials="JH" detail="Grade 2 · Playground" /></Specimen>
        <Specimen title="EmptyState" phone><EmptyState title="No matching student">Check the spelling or use a different name.</EmptyState></Specimen>
      </Section>

      <Section title="Feedback, menu, progress, identity">
        <Specimen title="Notice" phone><div className="kd-stack tight"><Notice>David has been notified.</Notice><Notice tone="warning">Your update didn’t send. Your text is still here.</Notice></div></Specimen>
        <Specimen title="MenuButton" note="Arrow keys move, Enter selects, Escape closes.">
          <div style={{ minHeight: '13rem' }}><MenuButton label="Choose a class" value={grade} onChange={setGrade} options={[{ value: 'g1', label: 'Grade 1' }, { value: 'g2', label: 'Grade 2' }, { value: 'g3', label: 'Grade 3' }, { value: 'x', label: 'Manage classes · unavailable', disabled: true }]} /></div>
        </Specimen>
        <Specimen title="ProgressSteps" phone><ProgressSteps label="Pickup steps" steps={['Pass', 'Identity', 'Handoff']} current={1} /></Specimen>
        <Specimen title="IdentityPair" phone><IdentityPair student={{ name: 'Justin H.', initials: 'JH', detail: 'Grade 2' }} guardian={{ name: 'David Han', initials: 'DH', detail: 'Dad · Authorized' }} /></Specimen>
      </Section>
    </>
  );
}
