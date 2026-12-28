import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryDonut, MonthlyBars } from '../components/Charts';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ExpenseDialog } from '../components/ExpenseDialog';
import { LedgerTable } from '../components/LedgerTable';
import { StatStrip } from '../components/StatStrip';
import { api, ApiError, type Category, type Expense, type ReportSummary } from '../lib/api';
import { exportExpensesCsv } from '../lib/export';
import { formatMoney, monthStartInput } from '../lib/format';
import { useDataRefresh } from '../lib/refresh';

export function OverviewPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Expense | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      const [allExpenses, allCategories, summary] = await Promise.all([
        api.getExpenses(),
        api.getCategories(),
        api.getReport({ from: monthStartInput(5) }),
      ]);
      setExpenses(allExpenses);
      setCategories(allCategories);
      setReport(summary);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ما قدرناش نحمّل البيانات');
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

  if (loading) return <div className="loading">جاري تحميل دفترك…</div>;

  return (
    <div className="page">
      {error && <div className="notice notice--error" role="alert">{error} <button type="button" className="text-btn" onClick={load}>إعادة المحاولة</button></div>}

      <StatStrip
        items={[
          { label: 'إجمالي آخر ٦ شهور', value: formatMoney(report?.totalAmount ?? 0) },
          { label: 'عدد المصاريف', value: String(report?.expenseCount ?? 0) + ' مصروف' },
          { label: 'متوسط المصروف', value: formatMoney(report?.averageAmount ?? 0) },
          { label: 'أعلى مصروف', value: formatMoney(report?.highestAmount ?? 0), hint: report?.highestTitle ?? undefined },
        ]}
      />

      <div className="page__toolbar">
        <div>
          <h2 className="section-title">صورة المصاريف</h2>
          <p className="section-sub">آخر ٦ شهور حتى اليوم</p>
        </div>
        <div className="toolbar__buttons">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>طباعة</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => exportExpensesCsv(expenses)}>تصدير CSV</button>
          <Link to="/reports" className="btn btn--ghost btn--sm">كل التقارير ←</Link>
        </div>
      </div>

      <div className="grid grid--2">
        <section className="panel">
          <div className="panel__head">
            <h3>المصاريف الشهرية</h3>
            <span className="panel__meta mono">{report?.monthly.length ?? 0} شهور</span>
          </div>
          <MonthlyBars data={report?.monthly ?? []} />
        </section>

        <section className="panel">
          <div className="panel__head">
            <h3>توزيع التصنيفات</h3>
            <span className="panel__meta">{report?.categories.length ?? 0} تصنيفات</span>
          </div>
          <CategoryDonut data={report?.categories ?? []} total={report?.totalAmount ?? 0} />
        </section>
      </div>

      <div className="page__toolbar">
        <div>
          <h2 className="section-title">أحدث المصاريف</h2>
          <p className="section-sub">آخر ٦ عمليات مسجّلة</p>
        </div>
        <Link to="/expenses" className="btn btn--ghost btn--sm">عرض الكل ←</Link>
      </div>

      <LedgerTable
        expenses={expenses.slice(0, 6)}
        onEdit={(e) => setEditing(e)}
        onDelete={(e) => setDeleting(e)}
        emptyMessage="ابدأ بإضافة أول مصروف من الزرار «مصروف جديد»، أو رتّب تصنيفاتك الأول."
      />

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
