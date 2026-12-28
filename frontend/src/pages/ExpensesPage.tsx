import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ExpenseDialog } from '../components/ExpenseDialog';
import { LedgerTable } from '../components/LedgerTable';
import { StatStrip } from '../components/StatStrip';
import { api, ApiError, type Category, type Expense } from '../lib/api';
import { exportExpensesCsv } from '../lib/export';
import { formatMoney } from '../lib/format';
import { useDataRefresh } from '../lib/refresh';

type SortKey = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState<SortKey>('date-desc');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Expense | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      const [list, cats] = await Promise.all([
        api.getExpenses({ search, categoryId, from, to }),
        api.getCategories(),
      ]);
      setExpenses(list);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ما قدرناش نحمّل المصاريف');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, from, to]);

  useEffect(() => {
    const t = setTimeout(() => { load(); }, 200);
    return () => clearTimeout(t);
  }, [load]);
  useDataRefresh(load);

  const sorted = [...expenses].sort((a, b) => {
    switch (sort) {
      case 'date-asc': return a.date.localeCompare(b.date) || a.id - b.id;
      case 'amount-desc': return b.amount - a.amount;
      case 'amount-asc': return a.amount - b.amount;
      default: return b.date.localeCompare(a.date) || b.id - a.id;
    }
  });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const hasFilters = Boolean(search || categoryId !== '' || from || to);
  const clearFilters = () => { setSearch(''); setCategoryId(''); setFrom(''); setTo(''); };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.deleteExpense(deleting.id);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ما قدرناش نحذف المصروف');
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      {error && <div className="notice notice--error" role="alert">{error} <button type="button" className="text-btn" onClick={load}>إعادة المحاولة</button></div>}

      <StatStrip
        items={[
          { label: 'إجمالي النتائج', value: formatMoney(total) },
          { label: 'عدد المصاريف', value: String(expenses.length) + ' مصروف' },
          { label: 'متوسط المصروف', value: formatMoney(expenses.length ? total / expenses.length : 0) },
        ]}
      />

      <section className="filters" aria-label="تصفية المصاريف">
        <label className="filter-field filter-field--grow">
          <span>بحث</span>
          <input className="input" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="الوصف، التصنيف، أو الملاحظة…" />
        </label>
        <label className="filter-field">
          <span>التصنيف</span>
          <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">كل التصنيفات</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span>من</span>
          <input className="input input--mono" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="filter-field">
          <span>إلى</span>
          <input className="input input--mono" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <label className="filter-field">
          <span>الترتيب</span>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="date-desc">الأحدث أولًا</option>
            <option value="date-asc">الأقدم أولًا</option>
            <option value="amount-desc">الأعلى مبلغًا</option>
            <option value="amount-asc">الأقل مبلغًا</option>
          </select>
        </label>
      </section>

      <div className="page__toolbar">
        <div>
          <h2 className="section-title">السجل</h2>
          <p className="section-sub">{hasFilters ? 'نتائج مطابقة للفلاتر' : 'كل المصاريف المسجّلة'}</p>
        </div>
        <div className="toolbar__buttons">
          {hasFilters && <button type="button" className="text-btn" onClick={clearFilters}>مسح الفلاتر</button>}
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>طباعة</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => exportExpensesCsv(sorted)}>تصدير CSV</button>
        </div>
      </div>

      {loading ? <div className="loading">جاري التحميل…</div> : (
        <LedgerTable
          expenses={sorted}
          onEdit={(e) => setEditing(e)}
          onDelete={(e) => setDeleting(e)}
          emptyMessage={hasFilters ? 'مفيش مصاريف مطابقة للفلاتر، جرّب تغيّر البحث أو التواريخ.' : 'ابدأ بإضافة أول مصروف من الزرار «مصروف جديد».'}
        />
      )}

      <ExpenseDialog
        open={editing !== undefined}
        categories={categories}
        editing={editing}
        onClose={() => setEditing(undefined)}
        onSaved={load}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="حذف المصروف؟"
        description={deleting ? `هيتم حذف «${deleting.title}» نهائيًا من دفترك.` : ''}
        confirmLabel="حذف"
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
