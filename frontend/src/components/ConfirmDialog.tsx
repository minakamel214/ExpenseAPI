import { useRef } from 'react';
import { useDialogFocus } from '../lib/focus';

interface Props {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open, title, description, confirmLabel = 'تأكيد', danger = true, busy = false, onConfirm, onClose,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogFocus(ref, open, onClose);
  if (!open) return null;

  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="dialog dialog--sm" role="dialog" aria-modal="true" aria-labelledby="confirm-title" ref={ref} tabIndex={-1}>
        <h2 id="confirm-title" className="dialog__title">{title}</h2>
        <p className="dialog__desc">{description}</p>
        <div className="dialog__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>إلغاء</button>
          <button type="button" className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'جاري التنفيذ…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
