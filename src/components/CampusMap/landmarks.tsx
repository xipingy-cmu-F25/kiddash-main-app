import { cloneElement, type CSSProperties, type ReactElement, type SVGProps } from 'react';
import { cx } from '../cx';
import styles from './CampusMap.module.css';

export type LandmarkKind = 'classrooms' | 'library' | 'gym' | 'playground' | 'gate';

type Fill = 'clay' | 'honey' | 'sky' | 'blush' | 'cream' | 'white' | 'line' | 'cocoa';

/**
 * Chunky block (design-system §5 “Campus map”): a darker lip 4 units below the face, both with
 * the bold ink outline. Pass one SVG shape as the child.
 */
function Block({ fill, children }: { fill: Fill; children: ReactElement<SVGProps<SVGElement>> }) {
  const face = cx(styles[fill], styles.o);
  return (
    <g>
      {cloneElement(children, { className: face, transform: 'translate(0 4)' })}
      {cloneElement(children, { className: styles.dim, transform: 'translate(0 4)' })}
      {cloneElement(children, { className: face })}
    </g>
  );
}

const o = (fill?: Fill) => cx(fill ? styles[fill] : styles.none, styles.o);

function Classrooms() {
  return (
    <svg className={styles.art} viewBox="0 0 128 84" aria-hidden="true">
      <ellipse className={styles.shadow} cx="64" cy="79" rx="56" ry="5" />
      <path className={o()} d="M108 30V7" />
      <Block fill="honey">
        <rect x="108" y="5" width="16" height="12" rx="4" />
      </Block>
      <Block fill="cream">
        <rect x="14" y="34" width="100" height="38" rx="9" />
      </Block>
      <Block fill="clay">
        <path d="M9 39q0-6 6-9l43-19q6-3 12 0l43 19q6 3 6 9z" />
      </Block>
      <circle className={o('white')} cx="64" cy="27" r="8" />
      <path className={o()} d="M64 23v4l3 2" />
      <rect className={o('sky')} x="23" y="45" width="24" height="17" rx="6" />
      <rect className={o('sky')} x="81" y="45" width="24" height="17" rx="6" />
      <path className={styles.white} d="M27 49h7v3h-7zM85 49h7v3h-7z" />
      <path className={o('honey')} d="M54 72V59a10 10 0 0 1 20 0v13z" />
    </svg>
  );
}

function Library() {
  return (
    <svg className={styles.art} viewBox="0 0 128 84" aria-hidden="true">
      <ellipse className={styles.shadow} cx="64" cy="79" rx="54" ry="5" />
      <Block fill="line">
        <rect x="12" y="64" width="104" height="10" rx="5" />
      </Block>
      <Block fill="cream">
        <rect x="22" y="36" width="84" height="30" rx="6" />
      </Block>
      <Block fill="honey">
        <path d="M13 40q0-5 6-8l39-18q6-3 12 0l39 18q6 3 6 8z" />
      </Block>
      <path className={o('white')} d="M52 33q6-4 12 0 6-4 12 0v-10q-6-4-12 0-6-4-12 0z" />
      <rect className={o('white')} x="29" y="40" width="11" height="24" rx="5" />
      <rect className={o('white')} x="88" y="40" width="11" height="24" rx="5" />
      <path className={o('clay')} d="M53 66V52a11 11 0 0 1 22 0v14z" />
    </svg>
  );
}

function Gym() {
  return (
    <svg className={styles.art} viewBox="0 0 128 84" aria-hidden="true">
      <ellipse className={styles.shadow} cx="64" cy="79" rx="56" ry="5" />
      <Block fill="white">
        <rect x="14" y="38" width="100" height="34" rx="9" />
      </Block>
      <Block fill="blush">
        <path d="M9 43q0-37 55-37t55 37z" />
      </Block>
      <circle className={o('honey')} cx="64" cy="27" r="11" />
      <path className={o()} d="M53 27h22M64 16v22M57 19q5 8 0 16M71 19q-5 8 0 16" />
      <rect className={o('sky')} x="46" y="50" width="36" height="22" rx="7" />
      <path className={o()} d="M64 50v22" />
      <rect className={o('sky')} x="21" y="48" width="16" height="12" rx="5" />
      <rect className={o('sky')} x="91" y="48" width="16" height="12" rx="5" />
    </svg>
  );
}

function Playground() {
  return (
    <svg className={cx(styles.art, styles.wide)} viewBox="0 0 160 90" aria-hidden="true">
      <ellipse className={styles.shadow} cx="62" cy="83" rx="44" ry="5" />
      <ellipse className={styles.shadow} cx="128" cy="83" rx="28" ry="5" />
      <path className={cx(o(), styles.thick)} d="M34 82 42 30M50 82l8-52" />
      <path className={o()} d="M38 66h15M41 50h15" />
      <Block fill="clay">
        <path d="M58 26h6q22 0 31 52a5 5 0 0 1-5 5h-3q-3 0-4-3c-6-27-12-38-24-38h-4z" />
      </Block>
      <Block fill="sky">
        <rect x="34" y="20" width="30" height="12" rx="6" />
      </Block>
      <path
        className={cx(o(), styles.thick)}
        d="M106 82l10-56 10 56M130 82l10-56 10 56M114 26h28"
      />
      <path className={o()} d="M122 27v30M134 27v30" />
      <Block fill="honey">
        <rect x="116" y="56" width="24" height="7" rx="3.5" />
      </Block>
      <Block fill="honey">
        <rect x="3" y="62" width="30" height="17" rx="7" />
      </Block>
      <circle className={o('clay')} cx="13" cy="68" r="3" />
      <circle className={o('sky')} cx="23" cy="72" r="3" />
    </svg>
  );
}

function Gate() {
  return (
    <svg className={cx(styles.art, styles.gateArt)} viewBox="0 0 120 72" aria-hidden="true">
      <ellipse className={styles.glow} cx="60" cy="66" rx="56" ry="6" />
      <ellipse className={styles.shadow} cx="60" cy="66" rx="54" ry="4" />
      <path className={cx(o(), styles.thick)} d="M24 32Q60 8 96 32" />
      <path
        className={cx(o(), styles.bars)}
        d="M24 36h22M24 58h22M30 36v22M38 36v22M74 36h22M74 58h22M82 36v22M90 36v22"
      />
      <Block fill="clay">
        <rect x="6" y="22" width="18" height="40" rx="6" />
      </Block>
      <Block fill="clay">
        <rect x="96" y="22" width="18" height="40" rx="6" />
      </Block>
      <Block fill="cocoa">
        <rect x="3" y="13" width="24" height="11" rx="5.5" />
      </Block>
      <Block fill="cocoa">
        <rect x="93" y="13" width="24" height="11" rx="5.5" />
      </Block>
      <Block fill="honey">
        <rect x="31" y="3" width="58" height="17" rx="8.5" />
      </Block>
      <text className={styles.sign} x="60" y="14.5" textAnchor="middle" fontSize="6.5">
        NORTH GATE
      </text>
    </svg>
  );
}

export function Tree({ small, style }: { small?: boolean; style?: CSSProperties }) {
  return (
    <svg
      className={cx(styles.tree, small && styles.treeSmall)}
      style={style}
      viewBox="0 0 24 28"
      aria-hidden="true"
    >
      <ellipse className={styles.shadow} cx="12" cy="26" rx="8" ry="2" />
      <rect className={styles.cocoa} x="10.5" y="16" width="3" height="10" rx="1" />
      <circle className={styles.sage} cx="12" cy="11" r="9" />
      <circle className={styles.leafLight} cx="8.5" cy="8" r="3" />
    </svg>
  );
}

const ART: Record<LandmarkKind, () => ReactElement> = {
  classrooms: Classrooms,
  library: Library,
  gym: Gym,
  playground: Playground,
  gate: Gate,
};

/** Original chunky illustrations in token colours (no third-party art). */
export function Landmark({ kind }: { kind: LandmarkKind }) {
  const Art = ART[kind];
  return <Art />;
}
