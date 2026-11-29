import { useEffect, useState } from 'react';
import { api, errorMessage, type AttentionItem } from '@/api/client';
import { Avatar, Button, Chip, Text } from '@/components/atoms';
import { MessageBubble, Notice } from '@/components/molecules';
import { ApproachingResponse, Dialog } from '@/components/organisms';

type Step = 'prompt' | 'wait' | 'sentReady' | 'sentWait';

/**
 * T19 → T20 (Ready) and T19 → T09 → T10 (Wait).
 * A reply is preparation only: the child stays in the teacher's care and in Remaining.
 */
export function ArrivalReplyDialog({ item, onClose }: { item: AttentionItem | null; onClose: () => void }) {
  const [step, setStep] = useState<Step>('prompt');
  const [minutes, setMinutes] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (item) { setStep('prompt'); setMinutes(5); setBusy(false); setError(null); } }, [item]);

  if (!item) return <Dialog open={false} onClose={onClose} title="">{null}</Dialog>;

  const child = item.student.firstName;
  const parent = item.guardian?.firstName ?? 'The guardian';
  const relation = item.guardian?.relation.toLowerCase() ?? 'guardian';
  const headline = `${child}’s ${relation} is ${item.kind === 'arrived' ? 'here' : 'almost here'}.`;
  const waitText = `${child} isn’t quite ready. Please wait at the gate — I need about ${minutes} more minutes.`;

  const send = async (type: 'ready' | 'wait') => {
    setBusy(true);
    setError(null);
    try {
      await api.teacher.replyToArrival(item.student.id, type === 'ready' ? { type } : { type, minutes, text: waitText });
      setStep(type === 'ready' ? 'sentReady' : 'sentWait');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const title = step === 'prompt' ? headline : step === 'wait' ? 'A little more time' : step === 'sentReady' ? `Getting ${child} ready.` : 'A little more time.';

  return (
    <Dialog open onClose={onClose} title={title} titleHidden={step === 'sentReady' || step === 'sentWait'} closeLabel="Close and go back to pickup">
      <div className="kd-stack">
        {error && <Notice tone="warning" role="alert">{error}</Notice>}

        {step === 'prompt' && (
          <>
            <div className="kd-row">
              <Avatar initials={item.guardian?.initials ?? '?'} src={item.guardian?.avatarUrl} />
              <div>
                <Text variant="strong">{item.guardian?.label}</Text>
                <Text variant="caption" muted>{item.detail}</Text>
              </div>
            </div>
            <div><Chip tone="success">On {child}’s pickup list</Chip></div>
            {item.quote && <MessageBubble sender={item.guardian?.name ?? 'Guardian'} meta={item.label}>{item.quote}</MessageBubble>}
            <Text variant="strong">Can you get {child} ready?</Text>
            <div className="kd-row">
              <Button size="compact" fullWidth icon="back" disabled={busy} onClick={() => setStep('wait')}>Wait</Button>
              <Button size="compact" fullWidth variant="secondary" icon="arrow" loading={busy} loadingLabel="Sending…" onClick={() => send('ready')}>Ready</Button>
            </div>
            <Text variant="caption" muted>Your reply goes straight to {parent}.</Text>
          </>
        )}

        {step === 'wait' && (
          <>
            <Text muted>Send a clear update to {child}’s {relation}.</Text>
            <div className="kd-row" role="group" aria-label="How much more time">
              {[2, 5].map((m) => (
                <Button key={m} size="compact" fullWidth variant={m === minutes ? 'secondary' : 'outline'} icon={m === minutes ? 'check' : undefined} aria-pressed={m === minutes} onClick={() => setMinutes(m)}>{m} minutes</Button>
              ))}
            </div>
            <MessageBubble sender="Your reply" outgoing>{waitText}</MessageBubble>
            <Button variant="secondary" loading={busy} loadingLabel="Sending…" onClick={() => send('wait')}>Send update</Button>
            <Button variant="outline" size="compact" disabled={busy} onClick={() => setStep('prompt')}>Go back</Button>
          </>
        )}

        {step === 'sentReady' && (
          <ApproachingResponse state="ready" title={`Getting ${child} ready.`} note="This is preparation, not a recorded handoff.">
            <strong>{parent} has been notified.</strong><br />{child} stays in your care.
          </ApproachingResponse>
        )}
        {step === 'sentWait' && (
          <ApproachingResponse state="wait" title="A little more time.">
            <strong>{parent} has been notified.</strong><br />Please wait about {minutes} minutes.
          </ApproachingResponse>
        )}
        {(step === 'sentReady' || step === 'sentWait') && <Button variant="outline" onClick={onClose}>Back to pickup</Button>}
      </div>
    </Dialog>
  );
}
