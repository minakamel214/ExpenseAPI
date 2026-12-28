import { Link } from 'react-router-dom';
import type { Expense } from '../lib/api';
import { categoryColor, formatDate, formatMoney, toDateInput } from '../lib/format';

interface Props {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  emptyMessage?: string;
}

export function LedgerTable({ expenses, onEdit, onDelete, emptyMessage }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__mark" aria-hidden="true">◈</div>
        <h3>الدفتر لسه فاضي</h3>
        <p>{emptyMessage ?? 'أول مصروف تسجّله هيظهر هنا، وابدأ من الزرار «مصروف جديد».'}</p>
        <Link to="/categories" className="btn btn--ghost btn--sm">رتّب تصنيفاتك أولًا</Link>
      </div>
    );
  }

  return (
    <div className="ledger">
      <div className="ledger__head" aria-hidden="true">
        <span>الوصف</span>
        <span>التصنيف</span>
        <span>التاريخ</span>
        <span className="ledger__amount">المبلغ</span>
        <span>إجراءات</span>
      </div>
      <ul className="ledger__body">
        {expenses.map((expense) => (
          <li key={expense.id} className="ledger__row">
            <div className="ledger__title-cell">
              <span className="ledger__title">{expense.title}</span>
              {expense.note && <span className="ledger__note">{expense.note}</span>}
            </div>
            <div className="ledger__category">
              <span className="dot" style={{ background: categoryColor(expense.categoryColor, expense.categoryId) }} />
              <span>{expense.categoryName}</span>
            </div>
            <time className="ledger__date mono" dateTime={toDateInput(expense.date)}>{formatDate(expense.date)}</time>
            <span className="ledger__amount mono">{formatMoney(expense.amount)}</span>
            <div className="ledger__actions">
              <button type="button" className="text-btn" onClick={() => onEdit(expense)} aria-label={`تعديل ${expense.title}`}>تعديل</button>
              <button type="button" className="text-btn text-btn--danger" onClick={() => onDelete(expense)} aria-label={`حذف ${expense.title}`}>حذف</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
