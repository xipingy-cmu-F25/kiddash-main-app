import { useState } from 'react';
import { Avatar, Button, Chip, Choice, Icon, IconButton, ICON_NAMES, Input, Select, Spinner, Textarea, TextLink, type ButtonVariant } from '@/components/atoms';
import { Section, Specimen } from './Specimen';

const VARIANTS: Array<[ButtonVariant, string, string]> = [
  ['action', 'Action / Honey', 'Scan pickup code'],
  ['decision', 'Decision / Clay', 'Confirm handoff'],
  ['secondary', 'Secondary / Mist', 'Getting ready'],
  ['outline', 'Tertiary / Outline', 'Go back'],
  ['plain', 'Plain', 'View details'],
];

export function Atoms() {
  const [loading, setLoading] = useState(false);
  return (
    <>
      <Section title="Button" intro="Main controls are 56 px high, compact ones 48 px. Pressing takes 120 ms: the shadow turns inset and the content moves down 4 px.">
        {VARIANTS.map(([variant, name, label]) => (
          <Specimen key={variant} title={name}>
            <div className="kd-stack tight">
              <Button variant={variant} icon={variant === 'action' ? 'scan' : undefined}>{label}</Button>
              <Button variant={variant} data-state="pressed">Pressed</Button>
              <Button variant={variant} disabled>Disabled</Button>
              <Button variant={variant} loading loadingLabel="Saving…">{label}</Button>
              <Button variant={variant} size="compact">Compact</Button>
            </div>
          </Specimen>
        ))}
        <Specimen title="Loading · live" note="Loading blocks duplicate submissions.">
          <Button loading={loading} loadingLabel="Saving…" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1000); }}>Try loading state</Button>
        </Specimen>
      </Section>

      <Section title="TextLink & IconButton" intro="Text actions and icon buttons keep a 48 px target. An icon button always has an accessible name.">
        <Specimen title="TextLink"><TextLink>Cancel</TextLink><TextLink href="#/styleguide">As a link</TextLink></Specimen>
        <Specimen title="IconButton"><div className="kd-row"><IconButton icon="close" label="Close example" /><IconButton icon="back" label="Go back" /><IconButton icon="menu" label="Open menu" /></div></Specimen>
      </Section>

      <Section title="Icon" intro="24 px grid, 1.75 px rounded strokes. Decorative by default; never the only state cue.">
        <div className="sg-icons">
          {ICON_NAMES.map((name) => <div key={name}><Icon name={name} /><small>{name}</small></div>)}
        </div>
      </Section>

      <Section title="Chip, Avatar, Spinner">
        <Specimen title="Chip tones">
          <div className="kd-row wrap">
            <Chip>No update</Chip><Chip tone="success">Ready</Chip><Chip tone="attention">Needs attention</Chip><Chip tone="waiting">Please wait</Chip><Chip tone="info">On the way</Chip>
          </div>
        </Specimen>
        <Specimen title="Avatar · 40 px" note="Initials stand in for the four portraits. The visible name is the real identifier.">
          <div className="kd-row"><Avatar initials="JH" /><Avatar initials="SR" tone="blush" /><Avatar initials="NK" tone="honey" /><Avatar initials="DH" tone="sky" /></div>
        </Specimen>
        <Specimen title="Spinner"><Spinner /></Specimen>
      </Section>

      <Section title="Form controls" intro="Bare controls. Wrap them in the Field molecule for a label, help text and error wiring.">
        <Specimen title="Input"><div className="kd-stack tight"><Input placeholder="Placeholder" aria-label="Example input" /><Input defaultValue="Justin H. · Grade 2" disabled aria-label="Disabled input" /><Input defaultValue="Needs correcting" aria-invalid aria-label="Invalid input" /></div></Specimen>
        <Specimen title="Textarea"><Textarea placeholder="Let Ms. Chen know what changed." aria-label="Example textarea" /></Specimen>
        <Specimen title="Select"><Select aria-label="Example select" defaultValue="20"><option value="10">10 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option></Select></Specimen>
        <Specimen title="Choice">
          <Choice type="radio" name="sg-method" defaultChecked>Share for this pickup</Choice>
          <Choice type="radio" name="sg-method">Use manual updates</Choice>
          <Choice>Keep a copy in pickup history</Choice>
        </Specimen>
      </Section>
    </>
  );
}
