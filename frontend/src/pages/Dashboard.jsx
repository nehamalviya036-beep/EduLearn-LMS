
import {
  BookOpen,
  Clock,
  Award,
  ClipboardList,
  TrendingUp,
  Users
} from "lucide-react";

function Dashboard() {
  const stats = [
    { title: "Enrolled Courses", value: "08", icon: BookOpen },
    { title: "Learning Hours", value: "42.5", icon: Clock },
    { title: "Certificates", value: "04", icon: Award },
    { title: "Assignments", value: "06", icon: ClipboardList }
  ];

  const courses = [
    { name: "Full Stack Web Development", teacher: "John Smith", progress: 75 },
    { name: "Python Programming", teacher: "Sarah Johnson", progress: 55 },
    { name: "Database Management", teacher: "David Miller", progress: 90 }
  ];

  return (
    <div className="content">
      <div className="welcome">
        <div>
          <h1>Welcome Back! 👋</h1>
          <p>Continue your learning journey with EduLearn.</p>
        </div>
        <TrendingUp size={65} />
      </div>

      <h2 className="heading">Learning Overview</h2>

      <div className="stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <Icon size={30} />
              <h2>{item.value}</h2>
              <p>{item.title}</p>
            </div>
          );
        })}
      </div>

      <h2 className="heading">My Courses</h2>

      <div className="courses">
        {courses.map((course) => (
          <div className="course-card" key={course.name}>
            <div className="course-icon">
              <BookOpen size={32} />
            </div>

            <div className="course-info">
              <h3>{course.name}</h3>
              <p>Instructor: {course.teacher}</p>

              <div className="progress">
                <div style={{ width: `${course.progress}%` }} />
              </div>

              <small>{course.progress}% Completed</small>
            </div>
          </div>
        ))}
      </div>

      <h2 className="heading">Learning Activity</h2>

      <div className="stat-card">
        <Users size={30} />
        <h3>Keep Learning!</h3>
        <p>You are making progress. Continue your daily learning activities.</p>
      </div>
    </div>
  );
}

export default Dashboard;
