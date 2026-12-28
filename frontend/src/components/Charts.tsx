import type { CategoryReport, DailyReport, MonthlyReport } from '../lib/api';
import { categoryColor, formatMoney } from '../lib/format';

export function MonthlyBars({ data }: { data: MonthlyReport[] }) {
  if (data.length === 0 || data.every((d) => d.amount === 0))
    return <p className="empty-note">لا توجد مصاريف في هذه الفترة</p>;
  const max = Math.max(...data.map((d) => d.amount), 1);
  const width = 640;
  const height = 230;
  const padTop = 26;
  const padBottom = 42;
  const chartHeight = height - padTop - padBottom;
  const step = width / data.length;
  const barWidth = Math.min(44, step * 0.5);

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="رسم بياني للمصاريف الشهرية" className="chart__svg">
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + chartHeight * (1 - ratio);
          return (
            <g key={ratio}>
              <line x1="0" y1={y} x2={width} y2={y} className="chart__grid" />
              <text x={width - 4} y={y - 6} textAnchor="end" className="chart__axis">{formatMoney(max * ratio, false)}</text>
            </g>
          );
        })}
        {data.map((item, i) => {
          const h = Math.max(2, (item.amount / max) * chartHeight);
          const x = width - (i + 1) * step + (step - barWidth) / 2;
          const y = padTop + chartHeight - h;
          const label = item.label.split(' ')[0];
          return (
            <g key={`${item.year}-${item.month}`}>
              <title>{`${item.label}: ${formatMoney(item.amount)} (${item.count} مصروف)`}</title>
              <rect x={x} y={y} width={barWidth} height={h} rx="2" className={item.amount === max ? 'chart__bar chart__bar--peak' : 'chart__bar'} />
              <text x={x + barWidth / 2} y={height - 16} textAnchor="middle" className="chart__label">{label}</text>
              {item.amount > 0 && (
                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" className="chart__value">{Math.round(item.amount)}</text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function CategoryDonut({ data, total }: { data: CategoryReport[]; total: number }) {
  if (data.length === 0 || total <= 0) return <p className="empty-note">لا توجد مصاريف لعرض توزيعها</p>;

  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="donut-layout">
      <svg viewBox="0 0 180 180" className="donut" role="img" aria-label="توزيع المصاريف على التصنيفات">
        <circle cx="90" cy="90" r={radius} className="donut__track" />
        {data.map((item, i) => {
          const length = (item.amount / total) * circumference;
          const dashOffset = -offset;
          offset += length;
          return (
            <circle
              key={item.categoryId}
              cx="90" cy="90" r={radius}
              fill="none"
              stroke={categoryColor(item.color, item.categoryId)}
              strokeWidth="20"
              strokeDasharray={`${Math.max(0, length - 1.5)} ${circumference}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 90 90)"
            >
              <title>{`${item.categoryName}: ${formatMoney(item.amount)} (${item.percentage}%)`}</title>
              <desc>{`الجزء ${i + 1}`}</desc>
            </circle>
          );
        })}
        <text x="90" y="84" textAnchor="middle" className="donut__total">{formatMoney(total, false)}</text>
        <text x="90" y="106" textAnchor="middle" className="donut__caption">إجمالي الفترة</text>
      </svg>

      <ul className="legend">
        {data.map((item) => (
          <li key={item.categoryId} className="legend__row">
            <span className="legend__dot" style={{ background: categoryColor(item.color, item.categoryId) }} />
            <span className="legend__name">{item.categoryName}</span>
            <span className="legend__pct mono">{item.percentage}%</span>
            <span className="legend__amount mono">{formatMoney(item.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DailyLine({ data }: { data: DailyReport[] }) {
  if (data.length === 0) return <p className="empty-note">لا توجد بيانات يومية</p>;
  const width = 640;
  const height = 160;
  const padTop = 18;
  const padBottom = 26;
  const chartHeight = height - padTop - padBottom;
  const max = Math.max(...data.map((d) => d.amount), 1);
  const step = width / Math.max(1, data.length - 1);

  // ترتيب زمني من اليمين لليسار (RTL)
  const points = data.map((d, i) => {
    const x = width - i * step;
    const y = padTop + chartHeight - (d.amount / max) * chartHeight;
    return { x, y, d };
  });
  const line = points.map((p) => `${p.x},${p.y}`).join(' ');
  const area = `${width},${padTop + chartHeight} ${line} 0,${padTop + chartHeight}`;

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="حركة المصاريف اليومية" className="chart__svg">
        <line x1="0" y1={padTop + chartHeight} x2={width} y2={padTop + chartHeight} className="chart__grid" />
        <polygon points={area} className="chart__area" />
        <polyline points={line} className="chart__line" fill="none" />
        {points.map((p, i) => (
          i % Math.max(1, Math.ceil(data.length / 6)) === 0 || i === data.length - 1 ? (
            <g key={p.d.date}>
              <title>{`${new Date(p.d.date).toLocaleDateString('ar-EG')}: ${formatMoney(p.d.amount)}`}</title>
              <circle cx={p.x} cy={p.y} r="3.5" className="chart__dot" />
              <text x={p.x} y={height - 6} textAnchor="middle" className="chart__label">
                {new Date(p.d.date).getDate()}
              </text>
            </g>
          ) : null
        ))}
      </svg>
    </div>
  );
}
