import {
  BookOpen,
  CheckCircle2,
  Clock,
  PlayCircle,
  Trash2,
  User,
} from "lucide-react";

function CourseCard({ course, compact = false, onContinue, onDelete }) {
  const progress = Math.max(0, Math.min(100, Number(course.progress) || 0));
  const complete = progress >= 100;

  return (
    <article
      className={`course-card${complete ? " course-complete" : ""}${
        compact ? " compact" : ""
      }`}
    >
      <div className="course-top">
        <span className="course-icon" aria-hidden="true">
          <BookOpen size={compact ? 20 : 22} />
        </span>
        {course.category && <span className="tag">{course.category}</span>}
        {!compact && onDelete && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => onDelete(course)}
            aria-label={`Delete ${course.title}`}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <h3 className="course-title">{course.title}</h3>

      <div className="course-meta">
        <span>
          <User size={14} aria-hidden="true" />
          {course.instructor || "Self-paced"}
        </span>
        {!compact && (
          <span>
            <Clock size={14} aria-hidden="true" />
            {course.duration_weeks} weeks · {course.lessons} lessons
          </span>
        )}
      </div>

      <div className="course-progress">
        <div className="progress-head">
          <span>Progress</span>
          <b>{progress}%</b>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label={`${course.title} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div style={{ width: `${progress}%` }} />
        </div>
      </div>

      {!compact && onContinue && (
        <div className="course-actions">
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => onContinue(course)}
            disabled={complete}
          >
            {complete ? (
              <>
                <CheckCircle2 size={15} aria-hidden="true" /> Completed
              </>
            ) : (
              <>
                <PlayCircle size={15} aria-hidden="true" /> Continue +10%
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}

export default CourseCard;
