import { useState, type FormEvent, type ReactNode } from 'react';
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { Button } from '../Button/Button';
import { Field } from '../Field/Field';
import { Textarea } from '../Input/Input';
import { Stack } from '../Stack/Stack';

export interface ReplyDialogProps {
  open: boolean;
  onClose: () => void;
  /** The child's name stays in the title so the reply keeps its context. */
  childName: string;
  /** The message being answered, shown above the field. */
  context?: ReactNode;
  quickReplies?: Array<{ label: string; text: string }>;
  /** Resolve to close the dialog; reject to keep the draft and show the message. */
  onSend: (text: string) => Promise<unknown>;
  /** Turns a failure into a sentence for the user. */
  describeError: (err: unknown) => string;
}

/** Contextual reply: the message stays attached to the child. A failed send keeps the draft. */
export function ReplyDialog({ open, onClose, childName, ...form }: ReplyDialogProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={`Reply about ${childName}`}
      closeLabel="Close reply"
    >
      {/* Mounted only while the sheet is open, so every reply starts from an empty draft. */}
      <ReplyForm onClose={onClose} {...form} />
    </BottomSheet>
  );
}

function ReplyForm({
  onClose,
  context,
  quickReplies = [],
  onSend,
  describeError,
}: Omit<ReplyDialogProps, 'open' | 'childName'>) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Write a reply or choose a quick response.');
      return;
    }
    setSending(true);
    try {
      await onSend(text.trim());
      onClose();
    } catch (err) {
      setError(`${describeError(err)} Your draft is saved.`);
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <Stack>
        {context}
        <Field label="Your reply" error={error}>
          {(p) => (
            <Textarea
              {...p}
              value={text}
              maxLength={500}
              placeholder="Type a reply"
              onChange={(e) => {
                setText(e.target.value);
                if (error && e.target.value.trim()) setError(null);
              }}
            />
          )}
        </Field>
        {quickReplies.length > 0 && (
          <Stack direction="row" gap={8} wrap>
            {quickReplies.map((q) => (
              <Button
                key={q.label}
                variant="outline"
                size="compact"
                onClick={() => {
                  setText(q.text);
                  setError(null);
                }}
              >
                {q.label}
              </Button>
            ))}
          </Stack>
        )}
        <Button variant="primary" type="submit" loading={sending} loadingLabel="Sending…">
          Send reply
        </Button>
      </Stack>
    </form>
  );
}
