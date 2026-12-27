export function PersonBadge({ name, role }) {
  const label = role || "Team member";

  return (
    <article className="badge">
      <header className="badge__header">
        <h2 className="badge__name">{name}</h2>
      </header>
      <div className="badge__details">
        <p className="badge__role">{label}</p>
      </div>
      <footer className="badge__footer">
        <button type="button">View profile</button>
      </footer>
    </article>
  );
}
