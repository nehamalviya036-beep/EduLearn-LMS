import { Award, BookOpen, CalendarDays, GraduationCap } from "lucide-react";

function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true">
            <GraduationCap size={22} />
          </span>
          <span>EduLearn</span>
        </div>

        <div className="auth-aside-copy">
          <p className="eyebrow">Learning studio</p>
          <h2>
            Study with intent.
            <br />
            <em>Finish with proof.</em>
          </h2>
          <ul className="auth-points">
            <li>
              <BookOpen size={18} aria-hidden="true" />
              <span>Track courses, lessons and weekly progress in one place.</span>
            </li>
            <li>
              <CalendarDays size={18} aria-hidden="true" />
              <span>Plan study sessions around the rest of your week.</span>
            </li>
            <li>
              <Award size={18} aria-hidden="true" />
              <span>Collect a certificate every time you complete a course.</span>
            </li>
          </ul>
        </div>

        <p className="auth-aside-foot">EduLearn LMS</p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <span className="brand-mark" aria-hidden="true">
              <GraduationCap size={20} />
            </span>
            <span>EduLearn</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
