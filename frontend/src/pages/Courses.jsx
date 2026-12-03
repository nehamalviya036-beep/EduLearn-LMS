
import { BookOpen, Clock, User, PlayCircle } from "lucide-react";

function Courses() {
  const courses = [
    {
      id: 1,
      title: "Full Stack Web Development",
      instructor: "John Smith",
      duration: "12 Weeks",
      lessons: 24,
      progress: 75,
      category: "Web Development"
    },
    {
      id: 2,
      title: "Python Programming",
      instructor: "Sarah Johnson",
      duration: "8 Weeks",
      lessons: 20,
      progress: 55,
      category: "Programming"
    },
    {
      id: 3,
      title: "Database Management System",
      instructor: "David Miller",
      duration: "6 Weeks",
      lessons: 20,
      progress: 90,
      category: "Database"
    },
    {
      id: 4,
      title: "React JS Development",
      instructor: "Robert Wilson",
      duration: "10 Weeks",
      lessons: 30,
      progress: 40,
      category: "Frontend"
    }
  ];

  return (
    <div className="content">
      <div className="welcome">
        <div>
          <h1>My Learning Courses 📚</h1>
          <p>Learn new skills and improve your knowledge.</p>
        </div>
        <BookOpen size={65} />
      </div>

      <h2 className="heading">Enrolled Courses</h2>

      <div className="stats">
        <div className="stat-card">
          <BookOpen size={28} />
          <h2>08</h2>
          <p>Total Courses</p>
        </div>

        <div className="stat-card">
          <PlayCircle size={28} />
          <h2>04</h2>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <Clock size={28} />
          <h2>42.5</h2>
          <p>Learning Hours</p>
        </div>
      </div>

      <div className="courses">
        {courses.map((course) => (
          <div className="course-card" key={course.id}>
            <div className="course-icon">
              <BookOpen size={35} />
            </div>

            <div className="course-info">
              <small>{course.category}</small>
              <h3>{course.title}</h3>

              <p>
                <User size={15} /> {course.instructor}
              </p>

              <p>
                <Clock size={15} /> {course.duration} · {course.lessons} Lessons
              </p>

              <div className="progress">
                <div style={{ width: `${course.progress}%` }} />
              </div>

              <small>{course.progress}% Completed</small>

              <button
                className="course-btn"
                onClick={() => alert(`Opening ${course.title}`)}
              >
                <PlayCircle size={17} /> Continue Learning
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Courses;
