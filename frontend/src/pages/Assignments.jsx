
import { useState } from "react";
import {
  ClipboardList,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Upload
} from "lucide-react";

function Assignments() {
  const [assignments, setAssignments] = useState([
    {
      id: 1,
      title: "React.js Portfolio Website",
      course: "Full Stack Web Development",
      dueDate: "25 Nov 2026",
      marks: 20,
      status: "Pending"
    },
    {
      id: 2,
      title: "Python Data Analysis",
      course: "Python Programming",
      dueDate: "27 Nov 2026",
      marks: 30,
      status: "Submitted"
    },
    {
      id: 3,
      title: "Database Design Project",
      course: "Database Management",
      dueDate: "29 Nov 2026",
      marks: 25,
      status: "Pending"
    },
    {
      id: 4,
      title: "HTML/CSS Practice",
      course: "Web Development",
      dueDate: "20 Nov 2026",
      marks: 15,
      status: "Overdue"
    }
  ]);

  const submitAssignment = (id) => {
    setAssignments((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, status: "Submitted" }
          : item
      )
    );

    alert("Assignment marked as submitted!");
  };

  const pending = assignments.filter(
    (item) => item.status === "Pending"
  ).length;

  const submitted = assignments.filter(
    (item) => item.status === "Submitted"
  ).length;

  const overdue = assignments.filter(
    (item) => item.status === "Overdue"
  ).length;

  return (
    <div className="content">
      <div className="welcome">
        <div>
          <h1>My Assignments 📝</h1>
          <p>Manage and track your learning assignments.</p>
        </div>
        <ClipboardList size={65} />
      </div>

      <div className="stats">
        <div className="stat-card">
          <Clock size={28} />
          <h2>{pending}</h2>
          <p>Pending Assignments</p>
        </div>

        <div className="stat-card">
          <CheckCircle size={28} />
          <h2>{submitted}</h2>
          <p>Submitted Assignments</p>
        </div>

        <div className="stat-card">
          <AlertCircle size={28} />
          <h2>{overdue}</h2>
          <p>Overdue Assignments</p>
        </div>
      </div>

      <h2 className="heading">Assignment List</h2>

      <div className="assignment-list">
        {assignments.map((item) => (
          <div className="assignment-card" key={item.id}>
            <div className="assignment-details">
              <div className="assignment-icon">
                <ClipboardList size={25} />
              </div>

              <div>
                <h3>{item.title}</h3>
                <p>{item.course}</p>

                <div className="assignment-meta">
                  <span>
                    <Calendar size={15} />
                    {item.dueDate}
                  </span>

                  <span>{item.marks} Marks</span>
                </div>
              </div>
            </div>

            <div className="assignment-action">
              <span className={`status ${item.status.toLowerCase()}`}>
                {item.status}
              </span>

              {item.status === "Pending" && (
                <button
                  className="course-btn"
                  onClick={() => submitAssignment(item.id)}
                >
                  <Upload size={16} />
                  Submit
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Assignments;
