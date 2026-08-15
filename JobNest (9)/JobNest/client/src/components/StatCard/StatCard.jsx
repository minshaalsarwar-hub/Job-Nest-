import './StatCard.css';
export default function StatCard({ label, value, change, changeType = 'up', icon, color = 'blue' }) {
  return (
    <div className={`stat-card stat-card--${color}`}>
      <div className="stat-card__header">
        <span className="stat-card__label">{label}</span>
        {icon && <div className="stat-card__icon">{icon}</div>}
      </div>
      <div className="stat-card__value">{value}</div>
      {change && (
        <div className={`stat-card__change stat-card__change--${changeType}`}>
          {changeType === 'up' ? '↑' : changeType === 'down' ? '↓' : '—'} {change}
        </div>
      )}
    </div>
  );
}
