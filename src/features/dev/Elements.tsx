import { useState } from 'react';
import {
  Avatar,
  Button,
  Chip,
  Choice,
  Icon,
  IconButton,
  ICON_NAMES,
  Input,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Textarea,
  TextLink,
  type ButtonVariant,
} from '../../components';
import { Section, Specimen } from './Specimen';
import styles from './ComponentsScreen.module.css';

const VARIANTS: Array<[ButtonVariant, string, string]> = [
  ['scan', 'scan · Honey', 'Scan pickup code'],
  ['primary', 'primary · Clay', 'Confirm handoff'],
  ['secondary', 'secondary · Mist', 'Ready →'],
  ['outline', 'outline', 'Back to pickup'],
  ['plain', 'plain', 'View details'],
];

export function Elements() {
  const [loading, setLoading] = useState(false);
  return (
    <>
      <Section
        title="Button"
        intro="Main controls are 56 px high, compact (“SmallButton”) 48 px. Pressing takes 120 ms: the shadow turns inset and the content moves down 4 px."
      >
        {VARIANTS.map(([variant, name, label]) => (
          <Specimen key={variant} title={name}>
            <Stack gap={12} align="start">
              <Button variant={variant} icon={variant === 'scan' ? 'scan' : undefined}>
                {label}
              </Button>
              <Button variant={variant} pressed>
                Pressed
              </Button>
              <Button variant={variant} disabled>
                Disabled
              </Button>
              <Button variant={variant} loading loadingLabel="Saving…">
                {label}
              </Button>
              <Button variant={variant} size="compact">
                Compact
              </Button>
            </Stack>
          </Specimen>
        ))}
        <Specimen title="Loading · live" note="Loading blocks duplicate submissions.">
          <Button
            variant="secondary"
            loading={loading}
            loadingLabel="Saving…"
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1000);
            }}
          >
            Try loading state
          </Button>
        </Specimen>
      </Section>

      <Section
        title="TextLink & IconButton"
        intro="Text actions and icon buttons keep a 48 px target. An icon button always has an accessible name."
      >
        <Specimen title="TextLink">
          <TextLink>Running late?</TextLink>
          <TextLink to="/dev/components">As a route link</TextLink>
        </Specimen>
        <Specimen title="IconButton">
          <Stack direction="row" gap={12}>
            <IconButton icon="close" label="Close example" />
            <IconButton icon="back" label="Go back" />
            <IconButton icon="menu" label="Open menu" />
          </Stack>
        </Specimen>
      </Section>

      <Section title="Icon" intro="24 px frame. Decorative by default; never the only state cue.">
        <div className={`${styles.icons} ${styles.wide}`}>
          {ICON_NAMES.map((name) => (
            <div key={name}>
              <Icon name={name} />
              {name}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Chip, Avatar, Spinner, Skeleton">
        <Specimen title="Chip">
          <Stack direction="row" gap={8} wrap>
            <Chip>No update</Chip>
            <Chip tone="successSoft">Handoff recorded</Chip>
            <Chip tone="attention">Pass expired</Chip>
            <Chip tone="warning">Please wait</Chip>
            <Chip tone="info">On the way</Chip>
          </Stack>
        </Specimen>
        <Specimen
          title="Avatar · 40 px"
          note="Initials when there is no photo. The visible name is the real identifier."
        >
          <Stack direction="row" gap={12}>
            <Avatar initials="JH" />
            <Avatar initials="SR" tone="blush" />
            <Avatar initials="NK" tone="honey" />
            <Avatar initials="MC" tone="sky" />
          </Stack>
        </Specimen>
        <Specimen title="Spinner">
          <Spinner />
        </Specimen>
        <Specimen title="Skeleton" phone note="First load only, in the shape of the content.">
          <Skeleton shape="tile" count={3} />
          <Skeleton shape="card" />
          <Skeleton shape="row" count={2} />
        </Specimen>
      </Section>

      <Section
        title="Form controls"
        intro="Bare controls. Wrap them in Field for a label, help text and error wiring."
      >
        <Specimen title="Input" phone>
          <Input placeholder="Placeholder" aria-label="Example input" />
          <Input defaultValue="Justin H. · Grade 2" disabled aria-label="Disabled input" />
          <Input defaultValue="Needs correcting" aria-invalid aria-label="Invalid input" />
        </Specimen>
        <Specimen title="Textarea" phone>
          <Textarea placeholder="Message Ms. Chen…" aria-label="Example textarea" />
        </Specimen>
        <Specimen title="Select" phone>
          <Select aria-label="Example select" defaultValue="20">
            <option value="10">10 minutes</option>
            <option value="20">20 minutes</option>
            <option value="30">30 minutes</option>
          </Select>
        </Specimen>
        <Specimen title="Choice">
          <Choice type="radio" name="sg-method" defaultChecked>
            Share for this pickup
          </Choice>
          <Choice type="radio" name="sg-method">
            Use manual updates
          </Choice>
          <Choice>Go offline</Choice>
        </Specimen>
      </Section>
    </>
  );
}
