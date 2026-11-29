import { color, palette, radius, space, text } from '../../../design/tokens';
import { Logo, Text, TEXT_STYLES } from '../../components';
import { Section, Specimen } from './Specimen';
import styles from './ComponentsScreen.module.css';

// Values come from design/tokens.ts so this page can never drift from the tokens.
const kebab = (name: string) => name.replace(/([a-z])([A-Z0-9])/g, '$1-$2').toLowerCase();
const SHADOWS = ['raised', 'raised-small', 'pressed', 'selected', 'floating'];

export function Foundations() {
  return (
    <>
      <Section
        title="Brand"
        intro="Use the supplied SVG. Keep 2048 : 636 and a minimum width of 128 px; never stretch, shadow or rebuild it in a font."
      >
        <Specimen title="Logo / large · 160 px">
          <Logo size="large" />
        </Specimen>
        <Specimen title="Logo / header · 128 px minimum">
          <Logo />
        </Specimen>
      </Section>

      <Section
        title="Palette"
        intro="Ink is for text. Sage is for large accents only. Paper and cream are reference surfaces, not screen backgrounds."
      >
        <div className={`${styles.swatches} ${styles.wide}`}>
          {Object.entries(palette).map(([name, hex]) => (
            <div key={name} className={styles.swatch}>
              <div style={{ background: `var(--kd-${kebab(name)})` }} />
              <strong>{name}</strong>
              <code>--kd-{kebab(name)}</code>
              <small>{hex}</small>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Semantic roles"
        intro="Components use these, not palette names, so a role can change in one place."
      >
        <div className={`${styles.swatches} ${styles.wide}`}>
          {Object.entries(color).map(([role, hex]) => (
            <div key={role} className={styles.swatch}>
              <div style={{ background: `var(--kd-${kebab(role)})` }} />
              <strong>{role}</strong>
              <code>--kd-{kebab(role)}</code>
              <small>{hex}</small>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Typography"
        intro="Nunito Sans 400 / 600 / 700. Body stays 16 / 24; 12 px is for metadata only. Text wraps; names are never truncated."
      >
        <div className={styles.wide}>
          {TEXT_STYLES.map((v) => (
            <div key={v} className={styles.typeRow}>
              <div>
                <strong>{v}</strong>
                <small>
                  {text[v].size} / {text[v].lineHeight} · {text[v].weight}
                </small>
              </div>
              <Text variant={v}>Student name · Pickup status</Text>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Spacing"
        intro="A 4 px scale. 4–8 for related items, 12–16 inside components, 24–32 between sections."
      >
        <div className={styles.wide}>
          {Object.keys(space)
            .filter((n) => n !== '0')
            .map((n) => (
              <div key={n} className={styles.spaceRow}>
                <span>{n} px</span>
                <i style={{ width: `var(--kd-space-${n})` }} />
                <code>--kd-space-{n}</code>
              </div>
            ))}
        </div>
      </Section>

      <Section
        title="Radius & elevation"
        intro="Only controls get depth. Content and navigation stay flat."
      >
        {Object.keys(radius).map((n) => (
          <Specimen key={n} title={`--kd-radius-${n}`}>
            <div className={styles.box} style={{ borderRadius: `var(--kd-radius-${n})` }} />
          </Specimen>
        ))}
        {SHADOWS.map((key) => (
          <Specimen key={key} title={`--kd-${key}`}>
            <div
              className={styles.box}
              style={{ boxShadow: `var(--kd-${key})`, background: 'var(--kd-surface)' }}
            />
          </Specimen>
        ))}
      </Section>
    </>
  );
}
