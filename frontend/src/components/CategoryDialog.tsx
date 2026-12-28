import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, type Category, type CategoryInput } from '../lib/api';
import { categoryColor } from '../lib/format';
import { useDialogFocus } from '../lib/focus';
import { notifyDataChanged } from '../lib/refresh';

const SWATCHES = ['#B85C38', '#5D7A6E', '#8A6D9B', '#A8893E', '#48748A', '#A45D6B', '#7A7F4B'];

interface Props {
  open: boolean;
  editing?: Category | null;
  onClose: () => void;
  onSaved: () => void;
}

export function CategoryDialog({ open, editing, onClose, onSaved }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogFocus(ref, open, onClose);

  const [name, setName] = useState('');
  const [color, setColor] = useState(SWATCHES[0]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setColor(editing ? categoryColor(editing.color, editing.id) : SWATCHES[0]);
    setError('');
  }, [open, editing]);

  if (!open) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('اكتب اسم التصنيف');

    const input: CategoryInput = { name: name.trim(), color };
    setSaving(true);
    try {
      if (editing) await api.updateCategory(editing.id, input);
      else await api.createCategory(input);
      notifyDataChanged();
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حصل خطأ، حاول تاني');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) onClose(); }}>
      <div className="dialog dialog--sm" role="dialog" aria-modal="true" aria-labelledby="category-dialog-title" ref={ref} tabIndex={-1}>
        <div className="dialog__head">
          <h2 id="category-dialog-title" className="dialog__title">{editing ? 'تعديل التصنيف' : 'تصنيف جديد'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="إغلاق" disabled={saving}>✕</button>
        </div>

        <form className="form" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field__label">اسم التصنيف</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: طعام، مواصلات، سكن" maxLength={100} required />
          </label>

          <div className="field">
            <span className="field__label">اللون المميّز</span>
            <div className="swatches" role="radiogroup" aria-label="لون التصنيف">
              {SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  role="radio"
                  aria-checked={color === swatch}
                  aria-label={`لون ${swatch}`}
                  className={`swatch ${color === swatch ? 'swatch--active' : ''}`}
                  style={{ '--swatch': swatch } as React.CSSProperties}
                  onClick={() => setColor(swatch)}
                />
              ))}
            </div>
          </div>

          {error && <p className="form__error" role="alert">{error}</p>}

          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={saving}>إلغاء</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'جاري الحفظ…' : editing ? 'حفظ التعديل' : 'إضافة التصنيف'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
