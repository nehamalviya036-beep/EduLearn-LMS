import { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Save,
  X,
} from "lucide-react";
import { useUserTable } from "../hooks/useUserTable";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import CourseCard from "../components/CourseCard";

const CATEGORIES = [
  "Web Development",
  "Programming",
  "Database",
  "Frontend",
  "Design",
  "General",
];

function Courses() {
  const { rows, loading, error, insert, update, remove } =
    useUserTable("courses");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [instructor, setInstructor] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [duration, setDuration] = useState("8");
  const [lessons, setLessons] = useState("20");
  const [formError, setFormError] = useState("");

  const closeForm = () => {
    setShowForm(false);
    setFormError("");
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!title.trim()) {
      setFormError("Please enter a course title.");
      return;
    }

    const created = await insert({
      title: title.trim(),
      instructor: instructor.trim(),
      category,
      duration_weeks: Math.max(1, Number(duration) || 8),
      lessons: Math.max(1, Number(lessons) || 20),
      progress: 0,
    });

    if (created) {
      setTitle("");
      setInstructor("");
      setCategory(CATEGORIES[0]);
      setDuration("8");
      setLessons("20");
      setShowForm(false);
    }
  };

  const bumpProgress = async (course) => {
    const next = Math.min(100, (Number(course.progress) || 0) + 10);
    // The API issues the completion certificate automatically at 100%.
    await update(course.id, { progress: next });
  };

  const inProgress = rows.filter((c) => (Number(c.progress) || 0) < 100).length;
  const completed = rows.filter((c) => (Number(c.progress) || 0) >= 100).length;
  const totalHours = rows.reduce(
    (sum, c) => sum + (c.duration_weeks || 0) * 3,
    0
  );

  return (
    <div className="content">
      <PageHeader
        eyebrow="Library"
        title="My courses"
        description="Everything you're studying, with progress you can see at a glance."
      >
        <button
          type="button"
          className="btn-primary"
          onClick={() => (showForm ? closeForm() : setShowForm(true))}
          aria-expanded={showForm}
          aria-controls="course-form"
        >
          {showForm ? (
            <X size={16} aria-hidden="true" />
          ) : (
            <Plus size={17} aria-hidden="true" />
          )}
          {showForm ? "Close form" : "Add course"}
        </button>
      </PageHeader>

      <div className="stat-grid">
        <StatCard icon={BookOpen} label="Total courses" value={rows.length} />
        <StatCard
          icon={Clock}
          label="In progress"
          value={inProgress}
          tone="amber"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={completed}
        />
        <StatCard
          icon={Clock}
          label="Est. learning hours"
          value={totalHours}
          hint="Based on course length"
        />
      </div>

      {error && (
        <p className="page-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {error}
        </p>
      )}

      {showForm && (
        <form id="course-form" className="form-panel" onSubmit={handleAdd}>
          <div className="form-grid">
            <div className="field field-wide">
              <label htmlFor="course-title">Course title</label>
              <div className="input-wrap">
                <input
                  id="course-title"
                  type="text"
                  placeholder="e.g. Introduction to Physics"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="course-instructor">Instructor</label>
              <div className="input-wrap">
                <input
                  id="course-instructor"
                  type="text"
                  placeholder="Optional"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="course-category">Category</label>
              <div className="input-wrap">
                <select
                  id="course-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="course-weeks">Duration (weeks)</label>
              <div className="input-wrap">
                <input
                  id="course-weeks"
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="course-lessons">Lessons</label>
              <div className="input-wrap">
                <input
                  id="course-lessons"
                  type="number"
                  min="1"
                  value={lessons}
                  onChange={(e) => setLessons(e.target.value)}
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
              <Save size={16} aria-hidden="true" /> Save course
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="center-loading">
          <Loader2 className="spin" size={30} aria-hidden="true" />
          <p>Loading courses…</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <BookOpen size={24} />
          </span>
          <h3>No courses yet</h3>
          <p>
            Add the first course you want to track and your progress will show
            up here.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowForm(true)}
          >
            <Plus size={16} aria-hidden="true" /> Add your first course
          </button>
        </div>
      ) : (
        <div className="course-grid">
          {rows.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onContinue={bumpProgress}
              onDelete={(item) => remove(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Courses;
