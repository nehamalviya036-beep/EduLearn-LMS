import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Clock,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useUserTable } from "../hooks/useUserTable";
import StatCard from "../components/StatCard";
import CourseCard from "../components/CourseCard";
import { dateParts, formatDate } from "../lib/format";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const RING_RADIUS = 50;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function Dashboard() {
  const { profile } = useAuth();
  const courses = useUserTable("courses");
  const assignments = useUserTable("assignments");
  const certificates = useUserTable("certificates");
  const sessions = useUserTable("study_sessions");

  const loading = courses.loading || assignments.loading || certificates.loading;

  const firstName = (profile?.full_name || "Student").trim().split(/\s+/)[0];
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateLabel = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const avgProgress = courses.rows.length
    ? Math.round(
        courses.rows.reduce(
          (sum, course) => sum + (Number(course.progress) || 0),
          0
        ) / courses.rows.length
      )
    : 0;

  const pendingAssignments = assignments.rows.filter(
    (item) => item.status === "Pending"
  );
  const overdueCount = assignments.rows.filter(
    (item) => item.status === "Overdue"
  ).length;

  const completedSessions = sessions.rows.filter((s) => s.completed).length;
  const totalSessions = sessions.rows.length;
  const inProgressCourses = courses.rows.filter(
    (course) => (Number(course.progress) || 0) < 100
  ).length;

  const { rows: assignmentRows } = assignments;
  const upcoming = useMemo(
    () =>
      assignmentRows
        .filter((item) => item.status === "Pending")
        .sort((a, b) =>
          (a.due_date || "9999-12-31").localeCompare(b.due_date || "9999-12-31")
        )
        .slice(0, 3),
    [assignmentRows]
  );

  const nextSession = useMemo(() => {
    const dayIndex = (day) => {
      const index = DAYS.indexOf(day);
      return index === -1 ? DAYS.length : index;
    };
    return (
      sessions.rows
        .filter((session) => !session.completed)
        .sort((a, b) => dayIndex(a.day) - dayIndex(b.day))[0] || null
    );
  }, [sessions.rows]);

  if (loading) {
    return (
      <div className="content">
        <div className="center-loading">
          <Loader2 className="spin" size={30} aria-hidden="true" />
          <p>Loading your learning overview…</p>
        </div>
      </div>
    );
  }

  const loadError =
    courses.error || assignments.error || certificates.error || sessions.error;
  const ringOffset = RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * avgProgress) / 100;

  return (
    <div className="content">
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-eyebrow">{dateLabel}</p>
          <h1>
            {greeting}, <em>{firstName}</em>.
          </h1>
          <p className="hero-text">
            {pendingAssignments.length > 0
              ? `${pendingAssignments.length} assignment${
                  pendingAssignments.length === 1 ? "" : "s"
                } still pending. `
              : "No pending assignments. "}
            {totalSessions > 0
              ? `${completedSessions} of ${totalSessions} study sessions complete.`
              : "Add a study session to plan your week."}
          </p>
          <div className="hero-actions">
            <Link to="/courses" className="btn-amber">
              Open my courses <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/schedule" className="btn-ghost">
              View study schedule
            </Link>
          </div>
        </div>

        <div
          className="hero-ring"
          role="img"
          aria-label={`Average course progress ${avgProgress} percent`}
        >
          <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <circle
              className="ring-track"
              cx="60"
              cy="60"
              r={RING_RADIUS}
            />
            <circle
              className="ring-value"
              cx="60"
              cy="60"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <div className="ring-label">
            <strong>{avgProgress}%</strong>
            <span>Avg. progress</span>
          </div>
        </div>
      </section>

      {loadError && (
        <p className="page-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {loadError}
        </p>
      )}

      <div className="stat-grid">
        <StatCard
          icon={BookOpen}
          label="Enrolled courses"
          value={courses.rows.length}
          hint={`${inProgressCourses} in progress`}
        />
        <StatCard
          icon={Award}
          label="Certificates"
          value={certificates.rows.length}
          tone="amber"
          hint="Earned on completion"
        />
        <StatCard
          icon={ClipboardList}
          label="Pending tasks"
          value={pendingAssignments.length}
          tone={pendingAssignments.length > 0 ? "amber" : "plum"}
          hint={overdueCount > 0 ? `${overdueCount} overdue` : "Nothing overdue"}
        />
        <StatCard
          icon={CalendarDays}
          label="Sessions done"
          value={completedSessions}
          hint={
            totalSessions > 0 ? `of ${totalSessions} planned` : "None planned yet"
          }
        />
      </div>

      <div className="dash-grid">
        <section aria-labelledby="dashboard-courses">
          <div className="section-head">
            <h2 className="section-title" id="dashboard-courses">
              My courses
            </h2>
            <Link to="/courses" className="panel-link">
              View all <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {courses.rows.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                <BookOpen size={24} />
              </span>
              <h3>No courses yet</h3>
              <p>Add your first course to start tracking progress.</p>
              <Link to="/courses" className="btn-primary">
                Go to courses
              </Link>
            </div>
          ) : (
            <div className="course-grid">
              {courses.rows.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} compact />
              ))}
            </div>
          )}
        </section>

        <aside className="dash-side">
          <div className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Up next</h2>
              <Link to="/assignments" className="panel-link">
                All <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <p className="upnext-empty">
                Nothing pending right now. Enjoy the clear runway.
              </p>
            ) : (
              <div className="dash-list">
                {upcoming.map((item) => {
                  const due = dateParts(item.due_date);
                  return (
                    <div className="upnext-item" key={item.id}>
                      <span className="date-badge" aria-hidden="true">
                        <span>{due.month}</span>
                        <strong>{due.day}</strong>
                      </span>
                      <div>
                        <h4>{item.title}</h4>
                        <p>
                          {item.course_title || "General"} ·{" "}
                          {formatDate(item.due_date, undefined, "No due date")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {nextSession && (
            <div className="panel">
              <div className="panel-head">
                <h2 className="panel-title">Next study block</h2>
                <Link to="/schedule" className="panel-link">
                  Schedule <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
              <div className="upnext-item next-session">
                <span className="stat-icon" aria-hidden="true">
                  <Clock size={18} />
                </span>
                <div>
                  <h4>{nextSession.subject}</h4>
                  <p>
                    {nextSession.day} · {nextSession.time_slot}
                  </p>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Dashboard;
