
import { useState } from "react";
import { User, Mail, Bell, Lock, Save } from "lucide-react";

function Settings() {
  const [name, setName] = useState("Neha Malviya");
  const [email, setEmail] = useState("nehamalviya036@gmail.com");
  const [notifications, setNotifications] = useState(true);
  const [message, setMessage] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    setMessage("Profile settings saved successfully!");
  };

  return (
    <section className="content">
      <h1 className="heading">Account Settings</h1>
      <p>Manage your profile and preferences.</p>

      <div className="settings-card">
        <h2>Profile Information</h2>

        <form onSubmit={handleSave}>
          <label>Full Name</label>
          <div className="settings-input">
            <User size={20} />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <label>Email Address</label>
          <div className="settings-input">
            <Mail size={20} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="settings-save">
            <Save size={18} /> Save Changes
          </button>
        </form>

        {message && <p className="settings-message">{message}</p>}

        <hr />

        <h2>Preferences</h2>

        <label className="notification-option">
          <Bell size={20} />
          <span>Email Notifications</span>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
          />
        </label>

        <hr />

        <h2>Security</h2>
        <p><Lock size={17} /> Password settings</p>
        <p>Role: Student</p>
        <p>Platform: EduLearn LMS</p>
      </div>
    </section>
  );
}

export default Settings;
