import { useCallback, useEffect, useState } from 'react';
import { CategoryDonut, DailyLine, MonthlyBars } from '../components/Charts';
import { StatStrip } from '../components/StatStrip';
import { api, ApiError, type Category, type Expense, type ReportSummary } from '../lib/api';
import { exportExpensesCsv } from '../lib/export';
import { categoryColor, formatMoney, monthStartInput } from '../lib/format';

type Preset = '3m' | '6m' | 'year' | 'all' | 'custom';

export function ReportsPage() {
  const [preset, setPreset] = useState<Preset>('6m');
  const [from, setFrom] = useState(monthStartInput(5));
  const [to, setTo] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [periodExpenses, setPeriodExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const applyPreset = (value: Preset) => {
    setPreset(value);
    if (value === '3m') setFrom(monthStartInput(2));
    else if (value === '6m') setFrom(monthStartInput(5));
    else if (value === 'year') setFrom(`${new Date().getFullYear()}-01-01`);
    else if (value === 'all') setFrom('2020-01-01');
    setTo('');
  };

  const load = useCallback(async () => {
    try {
      setError('');
      const [summary, list, cats] = await Promise.all([
        api.getReport({ from, to: to || undefined, categoryId }),
        api.getExpenses({ from, to: to || undefined, categoryId }),
        api.getCategories(),
      ]);
      setReport(summary);
      setPeriodExpenses(list);
      setCategories(cats);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ما قدرناش نحمّل التقرير');
    } finally {
      setLoading(false);
    }
  }, [from, to, categoryId]);

  useEffect(() => { load(); }, [load]);

  const changeText = report?.changePercent == null
    ? 'لا توجد مقارنة للفترة السابقة'
    : report.changePercent > 0
      ? `ارتفاع ${Math.abs(report.changePercent)}% عن الفترة السابقة`
      : report.changePercent < 0
        ? `انخفاض ${Math.abs(report.changePercent)}% عن الفترة السابقة`
        : 'نفس الفترة السابقة تمامًا';

  return (
    <div className="page">
      {error && <div className="notice notice--error" role="alert">{error} <button type="button" className="text-btn" onClick={load}>إعادة المحاولة</button></div>}

      <section className="filters filters--report" aria-label="فلتر التقرير">
        <div className="preset-tabs" role="group" aria-label="الفترة">
          {([
            ['3m', '٣ شهور'],
            ['6m', '٦ شهور'],
            ['year', 'السنة دي'],
            ['all', 'كل الفترة'],
          ] as const).map(([key, label]) => (
            <button key={key} type="button" className={`preset-tab ${preset === key ? 'is-active' : ''}`} onClick={() => applyPreset(key)}>
              {label}
            </button>
          ))}
        </div>
        <label className="filter-field">
          <span>من</span>
          <input className="input input--mono" type="date" value={from} onChange={(e) => { setPreset('custom'); setFrom(e.target.value); }} />
        </label>
        <label className="filter-field">
          <span>إلى <small>(اختياري)</small></span>
          <input className="input input--mono" type="date" value={to} onChange={(e) => { setPreset('custom'); setTo(e.target.value); }} />
        </label>
        <label className="filter-field">
          <span>التصنيف</span>
          <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">كل التصنيفات</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </section>

      {loading ? <div className="loading">جاري حساب التقرير…</div> : (
        <>
          <StatStrip
            items={[
              { label: 'إجمالي الإنفاق', value: formatMoney(report?.totalAmount ?? 0), hint: changeText },
              { label: 'عدد المصاريف', value: String(report?.expenseCount ?? 0) + ' مصروف' },
              { label: 'متوسط المصروف', value: formatMoney(report?.averageAmount ?? 0) },
              { label: 'أعلى مصروف', value: formatMoney(report?.highestAmount ?? 0), hint: report?.highestTitle ?? undefined },
            ]}
          />

          <div className="page__toolbar">
            <div>
              <h2 className="section-title">تحليل الفترة</h2>
              <p className="section-sub">{report ? `من ${new Date(report.from).toLocaleDateString('ar-EG')} إلى ${new Date(report.to).toLocaleDateString('ar-EG')}` : ''}</p>
            </div>
            <div className="toolbar__buttons">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>طباعة التقرير</button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => exportExpensesCsv(periodExpenses)}>تصدير CSV</button>
            </div>
          </div>

          <div className="grid grid--2">
            <section className="panel">
              <div className="panel__head"><h3>المصاريف شهر ب شهر</h3><span className="panel__meta mono">{report?.monthly.length ?? 0} شهور</span></div>
              <MonthlyBars data={report?.monthly ?? []} />
            </section>
            <section className="panel">
              <div className="panel__head"><h3>أين ذهبت الفلوس؟</h3><span className="panel__meta">{report?.topCategoryName ?? '—'}</span></div>
              <CategoryDonut data={report?.categories ?? []} total={report?.totalAmount ?? 0} />
            </section>
          </div>

          <section className="panel">
            <div className="panel__head"><h3>حركة آخر ٣٠ يوم</h3><span className="panel__meta mono">يوميًا</span></div>
            <DailyLine data={report?.daily ?? []} />
          </section>

          <section className="panel">
            <div className="panel__head"><h3>تفصيل التصنيفات</h3><span className="panel__meta">{report?.categories.length ?? 0} تصنيفات</span></div>
            {(report?.categories.length ?? 0) === 0 ? (
              <p className="empty-note">لا توجد بيانات لهذه الفترة</p>
            ) : (
              <ul className="breakdown">
                {report!.categories.map((cat) => (
                  <li key={cat.categoryId} className="breakdown__row">
                    <div className="breakdown__top">
                      <span className="breakdown__name"><span className="dot" style={{ background: categoryColor(cat.color, cat.categoryId) }} />{cat.categoryName}</span>
                      <span className="mono">{formatMoney(cat.amount)} <small>{cat.percentage}%</small></span>
                    </div>
                    <div className="bar-track"><div className="bar-fill" style={{ width: `${cat.percentage}%`, background: categoryColor(cat.color, cat.categoryId) }} /></div>
                    <span className="breakdown__count mono">{cat.count} مصروف</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
