import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  CalendarDays,
  CheckCircle,
  Mail,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/PageHeader";
import { formatDate, initials, roleLabel } from "../lib/format";

function Settings() {
  const { profile, user, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.full_name || "");
      setNotifications(profile.notifications_enabled ?? true);
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setSaveError("");

    if (name.trim().length < 2) {
      setSaveError("Full name must be at least 2 characters.");
      return;
    }

    setBusy(true);
    try {
      await updateProfile({
        name: name.trim(),
        notifications_enabled: notifications,
      });
      setMessage("Profile settings saved successfully!");
    } catch (saveError) {
      setSaveError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const email = profile?.email || user?.email || "";

  return (
    <div className="content">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Update your profile details and choose how EduLearn keeps in touch."
      />

      <div className="settings-layout">
        <form className="panel settings-form" onSubmit={handleSave}>
          <div className="panel-head">
            <h2 className="panel-title">Profile</h2>
          </div>

          <div className="field">
            <label htmlFor="settings-name">Full name</label>
            <div className="input-wrap">
              <User size={18} className="field-icon" aria-hidden="true" />
              <input
                id="settings-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="settings-email">Email address</label>
            <div className="input-wrap is-disabled">
              <Mail size={18} className="field-icon" aria-hidden="true" />
              <input
                id="settings-email"
                type="email"
                value={email}
                disabled
                aria-describedby="settings-email-hint"
              />
            </div>
            <p className="field-hint" id="settings-email-hint">
              Email can&apos;t be changed for now.
            </p>
          </div>

          <div className="panel-divider" />

          <div className="panel-head">
            <h2 className="panel-title">Preferences</h2>
          </div>

          <label className="switch-row">
            <span className="stat-icon" aria-hidden="true">
              <Bell size={18} />
            </span>
            <span className="switch-copy">
              <b>Email notifications</b>
              <small>
                Reminders about upcoming deadlines and planned study sessions.
              </small>
            </span>
            <input
              type="checkbox"
              className="switch-input"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
            />
            <span className="switch-track" aria-hidden="true">
              <span className="switch-thumb" />
            </span>
          </label>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              <Save size={16} aria-hidden="true" />{" "}
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>

          {message && (
            <p className="settings-message success" role="status">
              <CheckCircle size={16} aria-hidden="true" /> {message}
            </p>
          )}
          {saveError && (
            <p className="settings-message error" role="alert">
              <AlertCircle size={16} aria-hidden="true" /> {saveError}
            </p>
          )}
        </form>

        <aside className="panel profile-summary">
          <span className="profile-avatar" aria-hidden="true">
            {initials(profile?.full_name || "Student")}
          </span>
          <h3>{profile?.full_name || "Student"}</h3>
          <p>{email}</p>

          <ul className="profile-facts">
            <li>
              <span>
                <User size={15} aria-hidden="true" /> Role
              </span>
              <b>{roleLabel(profile?.role)}</b>
            </li>
            <li>
              <span>
                <CalendarDays size={15} aria-hidden="true" /> Member since
              </span>
              <b>
                {formatDate(
                  profile?.created_at,
                  { month: "short", year: "numeric" },
                  "—"
                )}
              </b>
            </li>
            <li>
              <span>
                <ShieldCheck size={15} aria-hidden="true" /> Password
              </span>
              <b>Hashed &amp; secured</b>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

export default Settings;
