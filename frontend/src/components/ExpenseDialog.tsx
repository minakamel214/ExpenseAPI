import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, type Category, type Expense, type ExpenseInput } from '../lib/api';
import { todayInput, toDateInput } from '../lib/format';
import { useDialogFocus } from '../lib/focus';
import { notifyDataChanged } from '../lib/refresh';

interface Props {
  open: boolean;
  categories: Category[];
  editing?: Expense | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ExpenseDialog({ open, categories, editing, onClose, onSaved }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogFocus(ref, open, onClose);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayInput());
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(editing?.title ?? '');
    setAmount(editing ? String(editing.amount) : '');
    setDate(editing ? toDateInput(editing.date) : todayInput());
    setCategoryId(editing ? String(editing.categoryId) : categories[0] ? String(categories[0].id) : '');
    setNote(editing?.note ?? '');
    setError('');
  }, [open, editing, categories]);

  if (!open) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const parsedAmount = Number(amount);
    if (!title.trim()) return setError('اكتب وصف للمصروف');
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return setError('المبلغ لازم يكون أكبر من صفر');
    if (!categoryId) return setError('اعمل تصنيف أولًا قبل ما تضيف مصروف');

    const input: ExpenseInput = {
      title: title.trim(),
      amount: parsedAmount,
      date: `${date}T12:00:00`,
      categoryId: Number(categoryId),
      note: note.trim() || null,
    };

    setSaving(true);
    try {
      if (editing) await api.updateExpense(editing.id, input);
      else await api.createExpense(input);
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
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="expense-dialog-title" ref={ref} tabIndex={-1}>
        <div className="dialog__head">
          <h2 id="expense-dialog-title" className="dialog__title">
            {editing ? 'تعديل المصروف' : 'مصروف جديد'}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="إغلاق" disabled={saving}>✕</button>
        </div>

        {categories.length === 0 ? (
          <div className="notice notice--warn">
            لازم تعمل تصنيف واحد على الأقل من صفحة «التصنيفات» قبل ما تضيف مصروف.
          </div>
        ) : (
          <form className="form" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field__label">الوصف</span>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: غدا، مواصلات، فاتورة كهرباء" maxLength={120} required />
            </label>

            <div className="form__row">
              <label className="field">
                <span className="field__label">المبلغ (ج.م)</span>
                <input className="input input--mono" type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
              </label>
              <label className="field">
                <span className="field__label">التاريخ</span>
                <input className="input input--mono" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </label>
            </div>

            <label className="field">
              <span className="field__label">التصنيف</span>
              <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>

            <label className="field">
              <span className="field__label">ملاحظة <span className="field__hint">(اختياري)</span></span>
              <textarea className="input input--area" value={note} onChange={(e) => setNote(e.target.value)} placeholder="تفاصيل إضافية…" maxLength={500} rows={3} />
            </label>

            {error && <p className="form__error" role="alert">{error}</p>}

            <div className="dialog__actions">
              <button type="button" className="btn btn--ghost" onClick={onClose} disabled={saving}>إلغاء</button>
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'جاري الحفظ…' : editing ? 'حفظ التعديل' : 'إضافة المصروف'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
