import { useCallback, useEffect, useState } from 'react';
import { CategoryDialog } from '../components/CategoryDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatStrip } from '../components/StatStrip';
import { api, ApiError, type Category } from '../lib/api';
import { categoryColor, formatMoney } from '../lib/format';
import { useDataRefresh } from '../lib/refresh';

export function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      setCategories(await api.getCategories());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ما قدرناش نحمّل التصنيفات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useDataRefresh(load);

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.deleteCategory(deleting.id);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ما قدرناش نحذف التصنيف');
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  const totalExpenses = categories.reduce((sum, c) => sum + c.totalAmount, 0);

  return (
    <div className="page">
      {error && <div className="notice notice--error" role="alert">{error} <button type="button" className="text-btn" onClick={load}>إعادة المحاولة</button></div>}

      <StatStrip
        items={[
          { label: 'عدد التصنيفات', value: String(categories.length) + ' تصنيف' },
          { label: 'إجمالي المصاريف المصنّفة', value: formatMoney(totalExpenses) },
          { label: 'أعلى تصنيف إنفاقًا', value: (() => {
            const top = [...categories].sort((a, b) => b.totalAmount - a.totalAmount)[0];
            return top && top.totalAmount > 0 ? top.name : '—';
          })() },
        ]}
      />

      <div className="page__toolbar">
        <div>
          <h2 className="section-title">تصنيفاتك</h2>
          <p className="section-sub">رتّب مصروفاتك في مجموعات واضحة</p>
        </div>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing(null)}>＋ تصنيف جديد</button>
      </div>

      {loading ? <div className="loading">جاري التحميل…</div> : categories.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__mark" aria-hidden="true">◉</div>
          <h3>لسه ما عملتش أي تصنيف</h3>
          <p>التصنيفات هي اللي بتخلي تقاريرك مفهومة. اعمل أول تصنيف زي «طعام» أو «مواصلات».</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing(null)}>＋ تصنيف جديد</button>
        </div>
      ) : (
        <ul className="cat-list">
          {categories.map((cat) => (
            <li key={cat.id} className="cat-row">
              <span className="cat-row__dot" style={{ background: categoryColor(cat.color, cat.id) }} />
              <div className="cat-row__name">
                <strong>{cat.name}</strong>
                <span className="cat-row__meta mono">{cat.expenseCount} مصروف</span>
              </div>
              <div className="cat-row__total">
                <span className="cat-row__label">الإجمالي</span>
                <strong className="mono">{formatMoney(cat.totalAmount)}</strong>
              </div>
              <div className="cat-row__actions">
                <button type="button" className="text-btn" onClick={() => setEditing(cat)}>تعديل</button>
                <button type="button" className="text-btn text-btn--danger" onClick={() => setDeleting(cat)}>حذف</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <CategoryDialog
        open={editing !== undefined}
        editing={editing}
        onClose={() => setEditing(undefined)}
        onSaved={load}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="حذف التصنيف؟"
        description={deleting
          ? `هيتم حذف «${deleting.name}» ومعاه ${deleting.expenseCount} مصروف مرتبط بيه. لو عايز تحافظ على المصاريف، عدّل اسم التصنيف بدل الحذف.`
          : ''}
        confirmLabel="حذف التصنيف ومصاريفه"
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
