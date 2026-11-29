import { Logo, Text, TYPE_SCALE } from '@/components/atoms';
import { Section, Specimen } from './Specimen';

const COLORS: Array<[name: string, token: string, hex: string, role: string]> = [
  ['Ink', '--kd-ink', '#3E322A', 'Primary text'],
  ['Cocoa', '--kd-cocoa', '#6B5A4C', 'Secondary text'],
  ['White', '--kd-white', '#FFFFFF', 'App canvas'],
  ['Honey', '--kd-honey', '#F6C35A', 'Primary action'],
  ['Blush', '--kd-blush', '#F79A8B', 'Needs attention'],
  ['Clay', '--kd-clay', '#DE7462', 'Deliberate decision'],
  ['Mist', '--kd-mist', '#E2EADE', 'Remaining / support'],
  ['Sage', '--kd-sage', '#5F7F68', 'Large accents'],
  ['Sky', '--kd-sky', '#DCE7E5', 'Summary surface'],
  ['Line', '--kd-line', '#D8CFC0', 'Subtle separators'],
  ['Paper', '--kd-paper', '#FBF5EA', 'Reference surface'],
  ['Cream', '--kd-cream', '#FFFBF4', 'Reference surface'],
  ['Neutral 50', '--kd-neutral-50', '#F7F7F6', 'Subtle surface'],
  ['Neutral 100', '--kd-neutral-100', '#ECECEB', 'Picked up'],
];

const TYPE_SPEC: Record<(typeof TYPE_SCALE)[number], string> = {
  count: '48 / 56 · 700', display: '32 / 40 · 700', heading: '28 / 36 · 700', title: '24 / 32 · 700',
  button: '20 / 28 · 700', strong: '16 / 24 · 700', body: '16 / 24 · 400', caption: '12 / 16 · 400',
};

const SPACE = [4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64];
const RADIUS: Array<[string, string]> = [['sm', '8 px'], ['md', '16 px'], ['lg', '24 px'], ['pill', '32 px']];
const SHADOWS = ['raised', 'raised-small', 'pressed', 'selected'];

export function Foundations() {
  return (
    <>
      <Section title="Brand" intro="Use the supplied SVG on white. Keep 2048 : 636, a minimum width of 128 px and clear space of at least a quarter of its height.">
        <Specimen title="Logo · 160 px"><Logo width={160} /></Specimen>
        <Specimen title="Logo · 128 px minimum"><Logo width={128} /></Specimen>
      </Section>

      <Section title="Color tokens" intro="Ink is for normal text. Sage is for large accents only. Color never carries status by itself.">
        <div className="sg-swatches">
          {COLORS.map(([name, token, hex, role]) => (
            <div key={token} className="sg-swatch">
              <div style={{ background: `var(${token})` }} />
              <strong>{name}</strong>
              <code>{token}</code>
              <small>{hex} · {role}</small>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography" intro="Nunito Sans. Body stays at 16 / 24. Use 12 px only for secondary metadata. Text wraps; identity is never truncated.">
        <div className="sg-wide">
          {TYPE_SCALE.map((v) => (
            <div key={v} className="sg-type-row">
              <div><strong>{v}</strong><small>{TYPE_SPEC[v]}<br />.kd-type-{v}</small></div>
              <Text variant={v}>Student name · Pickup status</Text>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Spacing" intro="A 4 px scale. 4–8 inside tight groups, 12–16 inside components, 24–32 between sections.">
        <div className="sg-wide">
          {SPACE.map((n) => (
            <div key={n} className="sg-space-row"><span>{n} px</span><i style={{ width: `var(--kd-space-${n})` }} /><code>--kd-space-{n}</code></div>
          ))}
        </div>
      </Section>

      <Section title="Radius & elevation">
        {RADIUS.map(([key, px]) => (
          <Specimen key={key} title={`--kd-radius-${key} · ${px}`}><div className="sg-box" style={{ borderRadius: `var(--kd-radius-${key})` }} /></Specimen>
        ))}
        {SHADOWS.map((key) => (
          <Specimen key={key} title={`--kd-${key}`}><div className="sg-box" style={{ boxShadow: `var(--kd-${key})`, background: 'var(--kd-white)' }} /></Specimen>
        ))}
      </Section>
    </>
  );
}
