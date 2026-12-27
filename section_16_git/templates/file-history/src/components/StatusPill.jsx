export function StatusPill({ status }) {
  const label = status === "active" ? "Active" : "Away";

  return (
    <span className={`status-pill status-pill--${status}`}>
      {label}
    </span>
  );
}
