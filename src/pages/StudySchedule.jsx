import { useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle,
  Clock,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { useUserTable } from "../hooks/useUserTable";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function StudySchedule() {
  const { rows, loading, error, insert, update, remove } = useUserTable(
    "study_sessions",
    "created_at",
    true
  );

  const [newSubject, setNewSubject] = useState("");
  const [newDay, setNewDay] = useState("Monday");
  const [newTime, setNewTime] = useState("10:00 - 11:00");
  const [formError, setFormError] = useState("");

  const completedCount = rows.filter((s) => s.completed).length;
  const remaining = rows.length - completedCount;

  const grouped = DAYS.map((day) => ({
    day,
    items: rows.filter((session) => session.day === day),
  })).filter((group) => group.items.length > 0);

  const toggleComplete = (session) => {
    update(session.id, { completed: !session.completed });
  };

  const addSession = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!newSubject.trim()) {
      setFormError("Please enter a subject name.");
      return;
    }

    const created = await insert({
      day: newDay,
      subject: newSubject.trim(),
      time_slot: newTime.trim() || "Flexible",
      completed: false,
    });

    if (created) setNewSubject("");
  };

  return (
    <div className="content">
      <PageHeader
        eyebrow="Planner"
        title="Study schedule"
        description="Shape a weekly rhythm around your classes and deadlines."
      />

      <div className="stat-grid">
        <StatCard
          icon={CalendarDays}
          label="Total sessions"
          value={rows.length}
        />
        <StatCard
          icon={CheckCircle}
          label="Completed"
          value={completedCount}
        />
        <StatCard
          icon={Clock}
          label="Remaining"
          value={remaining}
          tone={remaining > 0 ? "amber" : "plum"}
        />
      </div>

      {error && (
        <p className="page-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {error}
        </p>
      )}

      <form className="form-panel" onSubmit={addSession}>
        <div className="form-head">
          <h2 className="panel-title">Plan a session</h2>
          <p className="panel-sub">Pick a day and a slot you can actually keep.</p>
        </div>

        <div className="form-grid">
          <div className="field field-wide">
            <label htmlFor="session-subject">Subject</label>
            <div className="input-wrap">
              <input
                id="session-subject"
                type="text"
                placeholder="e.g. Mathematics revision"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="session-day">Day</label>
            <div className="input-wrap">
              <select
                id="session-day"
                value={newDay}
                onChange={(e) => setNewDay(e.target.value)}
              >
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="session-time">Time slot</label>
            <div className="input-wrap">
              <input
                id="session-time"
                type="text"
                placeholder="10:00 - 11:00"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {formError && (
          <p className="form-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" /> {formError}
          </p>
        )}

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            <Plus size={16} aria-hidden="true" /> Add session
          </button>
        </div>
      </form>

      <div className="section-head">
        <h2 className="section-title">Weekly timetable</h2>
      </div>

      {loading ? (
        <div className="center-loading">
          <Loader2 className="spin" size={30} aria-hidden="true" />
          <p>Loading your timetable…</p>
        </div>
      ) : grouped.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <CalendarDays size={24} />
          </span>
          <h3>No study sessions yet</h3>
          <p>Add a session above to build your weekly timetable.</p>
        </div>
      ) : (
        <div className="timetable">
          {grouped.map((group) => (
            <section className="day-group" key={group.day}>
              <header className="day-head">
                <h3>{group.day}</h3>
                <span>
                  {group.items.length} session
                  {group.items.length === 1 ? "" : "s"}
                </span>
              </header>

              <div className="day-list">
                {group.items.map((session) => (
                  <article
                    className={`session-card${
                      session.completed ? " is-done" : ""
                    }`}
                    key={session.id}
                  >
                    <button
                      type="button"
                      className={`check-btn${
                        session.completed ? " is-done" : ""
                      }`}
                      onClick={() => toggleComplete(session)}
                      aria-pressed={session.completed}
                      aria-label={
                        session.completed
                          ? `Mark ${session.subject} as not completed`
                          : `Mark ${session.subject} as completed`
                      }
                    >
                      {session.completed && (
                        <Check size={15} strokeWidth={3} aria-hidden="true" />
                      )}
                    </button>

                    <div className="session-info">
                      <h4>{session.subject}</h4>
                      <p>
                        <Clock size={14} aria-hidden="true" />
                        {session.time_slot || "Flexible"}
                      </p>
                    </div>

                    <span
                      className={`status ${
                        session.completed ? "done" : "pending"
                      }`}
                    >
                      {session.completed ? "Completed" : "Pending"}
                    </span>

                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => remove(session.id)}
                      aria-label={`Delete ${session.subject}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudySchedule;
