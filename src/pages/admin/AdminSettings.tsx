function AdminSettings() {
  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin Portal</p>
          <h1>Settings</h1>
        </div>
      </div>
      <div className="card settings-card">
        <h3>Preferences</h3>
        <ul>
          <li>Theme toggle is available in the top bar.</li>
          <li>Priority labels and statuses are customizable in a future API integration.</li>
          <li>Notification preferences can be wired to a backend later.</li>
        </ul>
      </div>
    </div>
  );
}

export default AdminSettings;
