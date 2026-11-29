import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button, Textarea } from '@/components/atoms';
import { Field } from '@/components/molecules';
import { Dialog } from '../Dialog/Dialog';

export interface ReplyDialogProps {
  open: boolean;
  onClose: () => void;
  /** The child's name stays in the title so the reply keeps its context. */
  childName: string;
  /** The message being answered, shown above the field. */
  context?: ReactNode;
  quickReplies?: Array<{ label: string; text: string }>;
  /** Resolve to close the dialog; reject to keep the text and show the error. */
  onSend: (text: string) => Promise<unknown>;
}

export function ReplyDialog({ open, onClose, childName, context, quickReplies = [], onSend }: ReplyDialogProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => { if (open) { setText(''); setError(null); setSending(false); } }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) { setError('Write a reply or choose a quick response.'); return; }
    setSending(true);
    try {
      await onSend(text.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? `${err.message} Your text is still here.` : 'Your reply didn’t send. Try again.');
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={`Reply about ${childName}`} closeLabel="Close reply">
      <form className="kd-stack" onSubmit={submit} noValidate>
        {context}
        <Field label="Your reply" error={error}>
          {(p) => (
            <Textarea {...p} value={text} maxLength={500} placeholder="Type a reply" onChange={(e) => { setText(e.target.value); if (error && e.target.value.trim()) setError(null); }} />
          )}
        </Field>
        {quickReplies.length > 0 && (
          <div className="kd-row wrap">
            {quickReplies.map((q) => (
              <Button key={q.label} variant="outline" size="compact" onClick={() => { setText(q.text); setError(null); }}>{q.label}</Button>
            ))}
          </div>
        )}
        <Button type="submit" loading={sending} loadingLabel="Sending…">Send reply</Button>
      </form>
    </Dialog>
  );
}
