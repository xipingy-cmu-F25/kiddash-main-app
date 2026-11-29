import { useState } from 'react';
import { api, ApiError, errorMessage, type ParentToday } from '@/api/client';
import { useApiQuery } from '@/api/useApiQuery';
import { Avatar, Button, Spinner, Text, TextLink } from '@/components/atoms';
import { MessageBubble, Notice, OpenRow } from '@/components/molecules';
import { AppHeader, BottomNav, Dialog, JourneyScene, type JourneyState } from '@/components/organisms';
import { PhoneScreen } from '@/components/templates';
import { DemoLink } from '../shared/DemoLink';

interface Copy {
  title: string;
  subtitle: string;
  scene: JourneyState;
  sceneTitle: string;
  sceneNote: string;
  /** Minutes to the gate, only while a sharing trip is on the way. */
  eta?: number | null;
  body?: string;
}

/** Screen copy per stage, following P01–P12 in Figma. A teacher reply changes the headline but never implies arrival. */
function copyFor(t: ParentToday): Copy {
  const child = t.student.firstName;
  const name = t.student.displayName;
  const gate = t.plan.gate;
  const teacher = t.teacher.name;
  const manual = t.trip?.mode === 'manual';
  const reply = t.teacherReply?.type;
  const sharingNote = manual ? 'No location is being shared' : 'Sharing for this pickup only';

  switch (t.stage) {
    case 'manual_ready': // P11
      return { title: 'Ready when you are.', subtitle: `${name} · Manual updates`, scene: 'manual', sceneTitle: 'Your own pace.', sceneNote: 'No location is being shared', body: `No heads-up sent yet. Tell ${teacher} when you leave. Your location won’t be shared.` };
    case 'on_the_way': // P03 / P12
      return manual
        ? { title: 'School knows.', subtitle: `${name} · Manual updates`, scene: 'manual', sceneTitle: 'Your own pace.', sceneNote: sharingNote, body: `${teacher} knows you’re on your way. Tell her when you reach the ${gate}.` }
        : { title: 'You’re on your way.', subtitle: `${name} · ${gate}`, scene: 'moving', sceneTitle: `Heading to the ${gate}`, sceneNote: sharingNote, eta: t.trip?.etaMinutes, body: `${teacher} can see that you’re on your way. We’ll send a heads-up as you get closer.` };
    case 'approaching': // P04 / P04a / P04b
      return {
        title: reply === 'wait' ? 'A little more time.' : reply === 'ready' ? `${teacher} is ready.` : 'Nearly there.',
        subtitle: reply ? `${name} · About ${t.trip?.etaMinutes ?? 2} min away` : `${name} · ${gate}`,
        scene: 'near', sceneTitle: `Almost at the ${gate}`, sceneNote: sharingNote, eta: t.trip?.etaMinutes,
        body: reply ? undefined : `${teacher} has your heads-up. ${child} is still with the class.`,
      };
    case 'arrived': // P05 / P06 / P07
      return {
        title: reply === 'wait' ? 'A little more time.' : reply === 'ready' ? `${child} is coming.` : 'You’re checked in.',
        subtitle: reply ? `${name} · You’re at the ${gate}` : `${name} · ${gate}`,
        scene: 'atGate', sceneTitle: 'You’re here.', sceneNote: `${gate} · Arrival received`,
        body: reply ? undefined : `School received your arrival. Waiting for ${teacher}’s reply. ${child} is still with the class.`,
      };
    case 'picked_up': // P09
      return { title: 'Together again.', subtitle: `${name} · Picked up at ${t.pickup?.timeLabel ?? ''}`, scene: 'complete', sceneTitle: 'Together.', sceneNote: `Pickup confirmed · ${t.pickup?.timeLabel ?? ''}`, body: `${teacher} confirmed the handoff to ${t.pickup?.guardian.name ?? 'you'}. Location sharing has ended.` };
    case 'trip_ended': // P16
      return { title: 'Trip ended.', subtitle: `${name} · Today, ${t.plan.scheduledLabel}`, scene: 'start', sceneTitle: 'A little closer.', sceneNote: 'Location sharing is off', body: `${child} stays in the school’s care. You can start this pickup again when you’re ready.` };
    default: // P01
      return { title: 'Time for pickup.', subtitle: `${name} · Today, ${t.plan.scheduledLabel}`, scene: 'start', sceneTitle: 'A little closer.', sceneNote: `${child} is at school · Location sharing is off`, body: 'Start this pickup when you’re ready. You choose whether to share your location.' };
  }
}

/** The parent's Pickup tab. `getToday().stage` decides which screen is shown. */
export function ParentPickupPage() {
  const today = useApiQuery(() => api.parent.getToday(), []);
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'warning'; text: string } | null>(null);
  /** P02 choose arrival updates · P10 permission declined */
  const [choosing, setChoosing] = useState<false | 'choose' | 'declined'>(false);
  const [options, setOptions] = useState(false);
  const [ending, setEnding] = useState(false);

  /** One backend call at a time; the control that started it shows the loading state. */
  const run = async (name: string, work: () => Promise<string | void>) => {
    setBusy(name);
    setFeedback(null);
    try {
      const text = await work();
      if (text) setFeedback({ tone: 'info', text });
    } catch (err) {
      setFeedback({ tone: 'warning', text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  };

  const start = async (mode: 'sharing' | 'manual') => {
    setBusy(mode);
    setFeedback(null);
    try {
      await api.parent.startTrip(undefined, { mode });
      setChoosing(false);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'LOCATION_DENIED') setChoosing('declined');
      else setFeedback({ tone: 'warning', text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  };

  const data = today.data;
  const nav = <BottomNav role="parent" current="pickup" hrefFor={(key) => `#/parent/${key}`} onNavigate={() => setChoosing(false)} />;
  const header = <AppHeader trailing={<DemoLink />} />;

  if (!data) {
    return (
      <PhoneScreen header={header} nav={nav}>
        {today.error != null ? <Notice tone="warning" role="alert">{errorMessage(today.error)}</Notice> : <div className="kd-row"><Spinner /> Loading pickup…</div>}
      </PhoneScreen>
    );
  }

  const trip = data.trip?.status === 'active' ? data.trip : null;
  const teacher = data.teacher.name;
  const gate = data.plan.gate;
  const noTrip = data.stage === 'not_started' || data.stage === 'trip_ended';

  // P02 / P10 replace the Pickup screen until a choice is made.
  if (choosing && noTrip) {
    const declined = choosing === 'declined';
    return (
      <PhoneScreen header={header} nav={nav}>
        <div className="kd-stack">
          <div>
            <Text as="h1" variant="heading">{declined ? 'You can still check in.' : 'Your trip. Your choice.'}</Text>
            <Text muted>{declined ? 'Location access wasn’t allowed' : 'Only for today’s pickup'}</Text>
          </div>
          {feedback && <Notice tone={feedback.tone} role="alert">{feedback.text}</Notice>}
          {declined ? (
            <Notice tone="warning" role="status"><strong>Your location stays private.</strong><br />School has not been notified yet. You can send a heads-up manually, then tell school when you arrive.</Notice>
          ) : (
            <>
              <Text variant="strong">How should school hear from you?</Text>
              <OpenRow icon="pin" title="Share for this pickup" subtitle="Auto-send a heads-up when you’re nearby" disabled={busy !== null} onClick={() => start('sharing')} />
              <Text variant="caption" muted>Sharing stops after pickup or when you end this trip.</Text>
            </>
          )}
          <OpenRow icon="chat" title="Use manual updates" subtitle={declined ? 'No location access needed' : 'Tell school when you leave and arrive'} disabled={busy !== null} onClick={() => start('manual')} />
          {!declined && <Text variant="caption" muted>No location shared. Messages and your pickup pass still work.</Text>}
          {busy && <div className="kd-row" role="status"><Spinner /> Starting…</div>}
          <Button variant="outline" size="compact" onClick={() => (declined ? setChoosing('choose') : setChoosing(false))}>{declined ? 'Back to pickup options' : 'Back to pickup'}</Button>
        </div>
      </PhoneScreen>
    );
  }

  const copy = copyFor(data);
  const reply = trip && data.teacherReply && data.latestTeacherMessage ? data.latestTeacherMessage : null;

  return (
    <PhoneScreen header={header} nav={nav}>
      <div className="kd-stack">
        <div>
          <Text as="h1" variant="heading">{copy.title}</Text>
          <Text muted>{copy.subtitle}</Text>
        </div>
        {feedback && <Notice tone={feedback.tone} role="status">{feedback.text}</Notice>}

        {copy.eta != null && <p><span className="kd-type-display">{copy.eta}</span> min to {gate}</p>}
        <JourneyScene state={copy.scene} title={copy.sceneTitle} note={copy.sceneNote} />
        {copy.body && <Text muted>{copy.body}</Text>}

        {reply && data.teacherReply && (
          <div className="kd-row" style={{ alignItems: 'flex-start' }}>
            <Avatar initials={data.teacher.initials} tone="sky" />
            <MessageBubble sender={teacher} meta={reply.timeLabel} tone={data.teacherReply.type}>{reply.text}</MessageBubble>
          </div>
        )}

        {noTrip && <OpenRow icon="pickup" title="Start pickup" subtitle={`Let ${teacher} know you’re on your way`} onClick={() => { setFeedback(null); setChoosing('choose'); }} />}
        {data.stage === 'manual_ready' && trip && (
          <OpenRow icon="arrow" title="Send “I’m on my way”" subtitle="Notify school for this pickup" disabled={busy !== null} onClick={() => run('way', async () => { await api.parent.sendOnMyWay(trip.id); })} />
        )}
        {(data.stage === 'on_the_way' || data.stage === 'approaching') && trip && (
          <OpenRow icon="pin" title={`I’m at the ${gate}`} subtitle={trip.mode === 'manual' ? 'Send your arrival without sharing location' : 'Tap when you have actually arrived'} disabled={busy !== null} onClick={() => run('arrive', async () => { await api.parent.markArrived(trip.id); })} />
        )}
        {data.stage === 'arrived' && <OpenRow icon="qr" title="Show pickup pass" subtitle={data.teacherReply?.type === 'wait' ? 'Have it ready while you wait' : 'Keep it ready for the teacher'} onClick={() => { window.location.hash = '#/parent/code'; }} />}
        {busy && busy !== 'late' && <div className="kd-row" role="status"><Spinner /> Sending…</div>}

        <div className="kd-row between wrap">
          {data.stage === 'picked_up' || data.stage === 'arrived' || (data.stage === 'approaching' && data.teacherReply)
            ? <TextLink href="#/parent/chat">Message teacher</TextLink>
            : <TextLink disabled={busy !== null} onClick={() => run('late', async () => { const m = await api.parent.sendLateUpdate(undefined, 20); return `Sent to ${teacher}: “${m.text}”`; })}>Running late?</TextLink>}
          {trip ? <TextLink onClick={() => setOptions(true)}>Trip options</TextLink> : <TextLink href="#/parent/code">View pickup pass</TextLink>}
        </div>
      </div>

      <Dialog open={options} onClose={() => setOptions(false)} title="Trip options" variant="sheet" closeLabel="Close trip options">
        <div className="kd-stack">
          <Button variant="outline" size="compact" onClick={() => { setOptions(false); window.location.hash = '#/parent/code'; }}>View pickup pass</Button>
          <Button variant="outline" size="compact" onClick={() => { setOptions(false); setEnding(true); }}>End trip</Button>
        </div>
      </Dialog>

      <Dialog open={ending} onClose={() => setEnding(false)} title="End this pickup trip?">
        <p>Arrival sharing will stop. Your child stays in the school’s care, and the teacher will be informed.</p>
        <div className="kd-stack">
          <Button variant="outline" onClick={() => setEnding(false)}>Keep trip active</Button>
          <Button variant="decision" onClick={() => { setEnding(false); if (trip) run('end', async () => { await api.parent.endTrip(trip.id); return 'Trip ended. Arrival sharing has stopped.'; }); }}>End trip</Button>
        </div>
      </Dialog>
    </PhoneScreen>
  );
}
