function StatCard({ icon: Icon, label, value, hint, tone = "plum" }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon tone-${tone}`} aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="stat-label">{label}</span>
      </div>
      <p className="stat-value">{value}</p>
      {hint && <p className="stat-hint">{hint}</p>}
    </div>
  );
}

export default StatCard;
