import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Avatar } from '../Avatar/Avatar';
import { cx } from '../cx';
import { Landmark, Tree, type LandmarkKind } from './landmarks';
import styles from './CampusMap.module.css';

/** Staff reports at least this old (minutes) fade on the map (open-questions Q16). */
export const STALE_REPORT_MINUTES = 10;

export interface CampusPerson {
  id: string;
  /** “Justin H.” */
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** Report is STALE_REPORT_MINUTES or older: the avatar fades. */
  stale?: boolean;
  /** A family member is waiting at the gate: honey ring. */
  familyHere?: boolean;
}

export interface CampusMapArea {
  /** Location id from the API, e.g. `loc_playground`. */
  id: string;
  name: string;
  /** From the API (never computed here). */
  count: number;
  people: CampusPerson[];
  /** Minutes since the oldest report in this area, shown when it is stale. */
  oldestMinutes?: number | null;
}

export interface CampusMapGate {
  id: string;
  name: string;
  /** Families waiting (from the API). */
  count: number;
  people: { id: string; initials: string; avatarUrl?: string | null }[];
}

export interface CampusMapProps {
  areas: CampusMapArea[];
  gate: CampusMapGate;
  /** Area or gate id in focus: the camera pans to it, its route to the gate lights up. */
  selectedId?: string | null;
  /** Found student (T13): ripple, then a pin with their name and report time. */
  found?: { personId: string; title: string; detail: string } | null;
  /** Tap on an area or the gate. Without it the map is a picture (role="group"). */
  onSelect?: (id: string) => void;
  /** Change it to play the “no match” shrug (E01). */
  shrugKey?: string | null;
  /**
   * Share of the map's height that a sheet covers when something is in focus, so the camera
   * keeps the target above it. Matches DragSheet's half height.
   */
  coverRatio?: number;
  /** Tap on the lawn (not an area or the gate), e.g. to close a sheet. Escape does the same. */
  onDismiss?: () => void;
}

type Box = readonly [x: number, y: number, w: number, h: number];
interface Place {
  box: Box;
  /** Walkway stub from the area to the central path (viewBox 0–100). */
  route: string;
  art: LandmarkKind;
  outdoor?: boolean;
}

/**
 * Where each demo-school location sits on the drawn campus (percent of the map). A real school
 * gets its own layout; unknown locations fall back to the free slots in order.
 */
const PLACES: Record<string, Place> = {
  loc_classroom: { box: [3, 2, 46, 32], route: 'M49 18H53', art: 'classrooms' },
  loc_library: { box: [57, 2, 40, 32], route: 'M57 18H53', art: 'library' },
  loc_playground: {
    box: [4, 38.5, 44, 37],
    route: 'M48 57H53',
    art: 'playground',
    outdoor: true,
  },
  loc_gym: { box: [57, 38, 40, 34], route: 'M57 55H53', art: 'gym' },
};
const SLOTS = Object.values(PLACES);
const GATE_BOX: Box = [16, 80, 74, 19];
const TREES: readonly [x: number, y: number, small: boolean][] = [
  [1, 33.5, false],
  [0.5, 60, true],
  [94, 33, true],
  [4, 79, false],
  [12, 90, true],
  [88, 76, false],
  [93, 89, true],
  [42, 76, true],
];

const boxStyle = ([x, y, w, h]: Box): CSSProperties => ({
  left: `${x}%`,
  top: `${y}%`,
  width: `${w}%`,
  height: `${h}%`,
});

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Centre of `el` in the untransformed coordinates of `root` (camera transforms don't count). */
function centreIn(el: HTMLElement, root: HTMLElement): [number, number] {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return [x + el.offsetWidth / 2, y + el.offsetHeight / 2];
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Illustrated campus (T11–T13, Xiping's M2 redesign). Each area is a chunky landmark with the
 * students reported there as an avatar huddle; walkways lead to the gate. Locations are staff
 * reports, not GPS (product-spec §2 rule 6): huddles are per area, never positions inside it,
 * and the screen around the map must say in text who reported and when.
 */
export function CampusMap({
  areas,
  gate,
  selectedId = null,
  found = null,
  onSelect,
  shrugKey = null,
  coverRatio = 0.47,
  onDismiss,
}: CampusMapProps) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const placed = areas.map((area, i) => ({
    area,
    place: PLACES[area.id] ?? SLOTS[i % SLOTS.length]!,
  }));
  const foundArea = found
    ? (areas.find((a) => a.people.some((p) => p.id === found.personId))?.id ?? null)
    : null;
  const focusId = foundArea ?? selectedId;

  // Track the map's size so the camera can be recomputed on resize / rotation.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Camera: pan (and zoom a little) so the focused area or student sits above the sheet.
  useLayoutEffect(() => {
    const view = root.current;
    const campus = layer.current;
    if (!view || !campus) return;
    const target =
      (found && campus.querySelector<HTMLElement>(`[data-person="${found.personId}"]`)) ||
      (focusId && campus.querySelector<HTMLElement>(`[data-more="${focusId}"]`)) ||
      (focusId && campus.querySelector<HTMLElement>(`[data-zone="${focusId}"]`)) ||
      null;
    if (!target) {
      campus.style.transform = '';
      return;
    }
    const scale = found ? 1.14 : 1.08;
    const [cx0, cy0] = centreIn(target, campus);
    const width = view.clientWidth;
    const visible = view.clientHeight * (1 - coverRatio);
    const tx = Math.min(
      width * 0.18,
      Math.max(width - width * scale - width * 0.1, width / 2 - cx0 * scale),
    );
    const ty = Math.min(visible * 0.15, visible * 0.5 - cy0 * scale);
    campus.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }, [focusId, found, coverRatio, size]);

  // Find moment: three ripples on the student, then their pin pops up.
  useEffect(() => {
    const campus = layer.current;
    const overlay = fx.current;
    if (!found || !campus || !overlay) return;
    const target =
      campus.querySelector<HTMLElement>(`[data-person="${found.personId}"]`) ??
      (foundArea ? campus.querySelector<HTMLElement>(`[data-more="${foundArea}"]`) : null);
    if (!target) return;
    const [x, y] = centreIn(target, campus);
    const calm = reducedMotion();
    const timers: number[] = [];
    const place = (el: HTMLElement) => {
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      overlay.appendChild(el);
    };
    if (!calm) {
      [380, 600, 820].forEach((delay) =>
        timers.push(
          window.setTimeout(() => {
            const ring = document.createElement('span');
            ring.className = styles.ring!;
            ring.addEventListener('animationend', () => ring.remove());
            place(ring);
          }, delay),
        ),
      );
    }
    timers.push(
      window.setTimeout(
        () => {
          const pin = document.createElement('div');
          pin.className = styles.pin!;
          const bubble = document.createElement('div');
          bubble.className = styles.bubble!;
          const badge = document.createElement('span');
          badge.className = styles.pinAvatar!;
          // The pin repeats the student's avatar: their portrait if the huddle shows one,
          // otherwise their initials.
          const portrait = target.querySelector('img');
          if (portrait) {
            const img = document.createElement('img');
            img.src = portrait.src;
            img.alt = '';
            img.draggable = false;
            badge.appendChild(img);
          } else {
            badge.textContent = target.textContent?.trim() ?? '';
          }
          const text = document.createElement('span');
          const name = document.createElement('b');
          name.textContent = found.title;
          const detail = document.createElement('small');
          detail.textContent = found.detail;
          text.append(name, detail);
          bubble.append(badge, text);
          const stem = document.createElement('span');
          stem.className = styles.stem!;
          pin.append(bubble, stem);
          place(pin);
        },
        calm ? 0 : 900,
      ),
    );
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      overlay.replaceChildren();
    };
  }, [found, foundArea]);

  // A student reported in a new area hops there; counts that changed bump.
  const last = useRef(new Map<string, { zone: string; x: number; y: number }>());
  const lastCounts = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const campus = layer.current;
    if (!campus) return;
    const calm = reducedMotion();
    const seen = new Map<string, { zone: string; x: number; y: number }>();
    campus.querySelectorAll<HTMLElement>('[data-person]').forEach((el) => {
      const id = el.dataset.person!;
      const zone = el.closest<HTMLElement>('[data-zone]')?.dataset.zone ?? '';
      const [x, y] = centreIn(el, campus);
      const before = last.current.get(id);
      if (before && before.zone !== zone && !calm && typeof el.animate === 'function') {
        const dx = before.x - x;
        const dy = before.y - y;
        el.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: `translate(${dx / 2}px, ${dy / 2 - 48}px) scale(1.35)`, offset: 0.5 },
            { transform: 'none' },
          ],
          { duration: 820, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        );
      }
      seen.set(id, { zone, x, y });
    });
    last.current = seen;
    campus.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const id = el.dataset.count!;
      const n = Number(el.textContent);
      const before = lastCounts.current.get(id);
      if (before !== undefined && before !== n && !calm && typeof el.animate === 'function') {
        el.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }],
          { duration: 420, delay: 600, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
        );
      }
      lastCounts.current.set(id, n);
    });
  }, [areas]);

  // E01: the whole campus gives a small shrug.
  useEffect(() => {
    const campus = layer.current;
    if (!shrugKey || !campus || reducedMotion() || typeof campus.animate !== 'function') return;
    campus
      .querySelectorAll<HTMLElement>('[data-zone]')
      .forEach((el) =>
        el.animate(
          [
            { transform: 'none' },
            { transform: 'translateX(-0.25rem) rotate(-1deg)', offset: 0.3 },
            { transform: 'translateX(0.25rem) rotate(1deg)', offset: 0.65 },
            { transform: 'none' },
          ],
          { duration: 480, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        ),
      );
  }, [shrugKey]);

  const Zone = onSelect ? 'button' : 'div';
  const zoneProps = (id: string, label: string) =>
    onSelect
      ? {
          type: 'button' as const,
          onClick: () => onSelect(id),
          'aria-label': label,
          'aria-pressed': focusId === id,
        }
      : { role: 'group', 'aria-label': label };

  const walks = ['M53 2V81', 'M3.5 35.5H96.5', ...placed.map(({ place }) => place.route)];

  return (
    <div
      ref={root}
      className={styles.map}
      data-focus={focusId ? true : undefined}
      // Mouse/touch convenience only; keyboard users close the sheet with its × or Escape.
      onClick={(event) => {
        if (onDismiss && !(event.target as Element).closest('[data-zone]')) onDismiss();
      }}
    >
      <div ref={layer} className={styles.campus}>
        <div className={styles.lawn} aria-hidden="true" />
        <svg
          className={styles.paths}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {walks.map((d) => (
            <path key={`e${d}`} className={styles.edge} d={d} />
          ))}
          {walks.map((d) => (
            <path key={`w${d}`} className={styles.walk} d={d} />
          ))}
          {placed.map(({ area, place }) => (
            <path
              key={`r${area.id}`}
              className={cx(styles.route, focusId === area.id && styles.lit)}
              d={`${place.route} V81`}
            />
          ))}
        </svg>
        {TREES.map(([x, y, small]) => (
          <Tree key={`${x}-${y}`} small={small} style={{ left: `${x}%`, top: `${y}%` }} />
        ))}

        {placed.map(({ area, place }) => {
          const shown = area.people.slice(0, 3);
          const more = area.count - shown.length;
          const stale = area.oldestMinutes != null && area.oldestMinutes >= STALE_REPORT_MINUTES;
          const label =
            `${area.name}, ${plural(area.count, 'student', 'students')}` +
            (stale ? `, oldest report ${area.oldestMinutes} minutes ago` : '');
          return (
            <Zone
              key={area.id}
              className={cx(
                styles.zone,
                place.outdoor && styles.outdoor,
                area.count === 0 && styles.empty,
                focusId === area.id && styles.target,
              )}
              style={boxStyle(place.box)}
              data-zone={area.id}
              {...zoneProps(area.id, label)}
            >
              <Landmark kind={place.art} />
              <span className={styles.plaque} aria-hidden="true">
                <span className={styles.name}>{area.name}</span>
                <span className={styles.count} data-count={area.id}>
                  {area.count}
                </span>
              </span>
              <span className={styles.meta} aria-hidden="true">
                {area.count > 0 ? (
                  <span className={styles.huddle}>
                    {shown.map((p) => (
                      <span
                        key={p.id}
                        data-person={p.id}
                        className={cx(
                          styles.person,
                          p.stale && styles.stale,
                          p.familyHere && styles.family,
                          found?.personId === p.id && styles.found,
                        )}
                      >
                        <Avatar size="small" initials={p.initials} src={p.avatarUrl} />
                      </span>
                    ))}
                    {more > 0 && (
                      <span className={cx(styles.person, styles.more)} data-more={area.id}>
                        +{more}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className={styles.nobody}>No one here</span>
                )}
                {stale && <span className={styles.age}>{area.oldestMinutes}m</span>}
              </span>
            </Zone>
          );
        })}

        <Zone
          className={cx(styles.zone, styles.gate, focusId === gate.id && styles.target)}
          style={boxStyle(GATE_BOX)}
          data-zone={gate.id}
          {...zoneProps(
            gate.id,
            `${gate.name}, ${plural(gate.count, 'family', 'families')} waiting`,
          )}
        >
          <Landmark kind="gate" />
          <span className={styles.gateText} aria-hidden="true">
            <span className={styles.plaque}>
              <span className={styles.name}>{gate.name}</span>
              <span className={styles.count} data-count={gate.id}>
                {gate.count}
              </span>
            </span>
            {gate.people.length > 0 && (
              <span className={styles.huddle}>
                {gate.people.map((p) => (
                  <span key={p.id} className={cx(styles.person, styles.parent)}>
                    {p.avatarUrl ? (
                      <Avatar initials={p.initials} src={p.avatarUrl} size="small" />
                    ) : (
                      p.initials
                    )}
                  </span>
                ))}
              </span>
            )}
            <span className={styles.nobody}>
              {gate.count === 0 ? 'No families yet' : 'families waiting'}
            </span>
          </span>
        </Zone>
        <div ref={fx} className={styles.fx} aria-hidden="true" />
      </div>
    </div>
  );
}
