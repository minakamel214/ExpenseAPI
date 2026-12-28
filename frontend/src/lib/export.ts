import type { Expense } from './api';
import { toDateInput } from './format';

/** تصدير CSV بترويسة عربية و BOM علشان Excel يقرأ العربي صح */
export function exportExpensesCsv(expenses: Expense[]): void {
  const header = ['التاريخ', 'الوصف', 'التصنيف', 'المبلغ (ج.م)', 'ملاحظة'];
  const escape = (value: unknown) => {
    const s = value == null ? '' : String(value);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lines = [
    header.map(escape).join(','),
    ...expenses.map((e) =>
      [toDateInput(e.date), e.title, e.categoryName, e.amount.toFixed(2), e.note ?? '']
        .map(escape)
        .join(',')
    ),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mizan-expenses-${toDateInput(new Date().toISOString())}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
