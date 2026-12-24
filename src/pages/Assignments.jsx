import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  CircleAlert,
  ClipboardList,
  Clock,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useUserTable } from "../hooks/useUserTable";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { dateParts, formatDate } from "../lib/format";

function Assignments() {
  const { rows, loading, error, insert, update, remove } = useUserTable(
    "assignments",
    "due_date",
    true
  );
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [marks, setMarks] = useState("20");
  const [formError, setFormError] = useState("");

  const closeForm = () => {
    setShowForm(false);
    setFormError("");
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!title.trim()) {
      setFormError("Please enter an assignment title.");
      return;
    }

    const created = await insert({
      title: title.trim(),
      course_title: courseTitle.trim(),
      status: "Pending",
      due_date: dueDate || null,
      marks: Number(marks) || 0,
    });

    if (created) {
      setTitle("");
      setCourseTitle("");
      setDueDate("");
      setMarks("20");
      setShowForm(false);
    }
  };

  const submitAssignment = async (item) => {
    await update(item.id, { status: "Submitted" });
  };

  const pending = rows.filter((i) => i.status === "Pending").length;
  const submitted = rows.filter((i) => i.status === "Submitted").length;
  const overdue = rows.filter((i) => i.status === "Overdue").length;

  return (
    <div className="content">
      <PageHeader
        eyebrow="Deadlines"
        title="Assignments"
        description="Keep every deadline in view and check work off as you hand it in."
      >
        <button
          type="button"
          className="btn-primary"
          onClick={() => (showForm ? closeForm() : setShowForm(true))}
          aria-expanded={showForm}
          aria-controls="assignment-form"
        >
          {showForm ? (
            <X size={16} aria-hidden="true" />
          ) : (
            <Plus size={17} aria-hidden="true" />
          )}
          {showForm ? "Close form" : "Add assignment"}
        </button>
      </PageHeader>

      <div className="stat-grid">
        <StatCard
          icon={Clock}
          label="Pending"
          value={pending}
          tone="amber"
        />
        <StatCard
          icon={CheckCircle}
          label="Submitted"
          value={submitted}
        />
        <StatCard
          icon={CircleAlert}
          label="Overdue"
          value={overdue}
          tone={overdue > 0 ? "danger" : "plum"}
        />
      </div>

      {error && (
        <p className="page-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {error}
        </p>
      )}

      {showForm && (
        <form id="assignment-form" className="form-panel" onSubmit={handleAdd}>
          <div className="form-grid">
            <div className="field field-wide">
              <label htmlFor="assignment-title">Assignment title</label>
              <div className="input-wrap">
                <input
                  id="assignment-title"
                  type="text"
                  placeholder="e.g. Lab report — chapter 4"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="assignment-course">Course</label>
              <div className="input-wrap">
                <input
                  id="assignment-course"
                  type="text"
                  placeholder="Optional"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="assignment-due">Due date</label>
              <div className="input-wrap">
                <input
                  id="assignment-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="assignment-marks">Marks</label>
              <div className="input-wrap">
                <input
                  id="assignment-marks"
                  type="number"
                  min="0"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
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
            <button type="button" className="btn-outline" onClick={closeForm}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Save size={16} aria-hidden="true" /> Save assignment
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="center-loading">
          <Loader2 className="spin" size={30} aria-hidden="true" />
          <p>Loading assignments…</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <ClipboardList size={24} />
          </span>
          <h3>No assignments yet</h3>
          <p>Add your first assignment to start tracking deadlines.</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowForm(true)}
          >
            <Plus size={16} aria-hidden="true" /> Add an assignment
          </button>
        </div>
      ) : (
        <div className="assignment-list">
          {rows.map((item) => {
            const due = dateParts(item.due_date);
            return (
              <article className="assignment-card" key={item.id}>
                <span
                  className={`date-badge${
                    item.status === "Overdue" ? " is-danger" : ""
                  }`}
                  aria-hidden="true"
                >
                  <span>{due.month}</span>
                  <strong>{due.day}</strong>
                </span>

                <div className="assignment-main">
                  <h3>{item.title}</h3>
                  <p>
                    <span>{item.course_title || "General"}</span>
                    <span className="dot-sep" aria-hidden="true" />
                    <span>
                      <Calendar size={14} aria-hidden="true" />{" "}
                      {formatDate(item.due_date, undefined, "No due date")}
                    </span>
                    <span className="dot-sep" aria-hidden="true" />
                    <span>{item.marks} marks</span>
                  </p>
                </div>

                <div className="assignment-actions">
                  <span className={`status ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                  {item.status === "Pending" && (
                    <button
                      type="button"
                      className="btn-soft btn-sm"
                      onClick={() => submitAssignment(item)}
                    >
                      <CheckCircle size={15} aria-hidden="true" /> Mark submitted
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => remove(item.id)}
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Assignments;
