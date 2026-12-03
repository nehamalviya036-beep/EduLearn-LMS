
import { useState } from "react";
import {
  CalendarDays,
  Clock,
  BookOpen,
  CheckCircle,
  Circle,
  Plus,
  Trash2
} from "lucide-react";

function StudySchedule() {
  const [sessions, setSessions] = useState([
    {
      id: 1,
      day: "Monday",
      subject: "React JS",
      time: "10:00 AM - 11:00 AM",
      completed: true
    },
    {
      id: 2,
      day: "Tuesday",
      subject: "Node.js",
      time: "11:00 AM - 12:00 PM",
      completed: false
    },
    {
      id: 3,
      day: "Wednesday",
      subject: "MongoDB",
      time: "10:00 AM - 11:00 AM",
      completed: false
    },
    {
      id: 4,
      day: "Thursday",
      subject: "JavaScript",
      time: "12:00 PM - 1:00 PM",
      completed: true
    },
    {
      id: 5,
      day: "Friday",
      subject: "Project Work",
      time: "2:00 PM - 3:00 PM",
      completed: false
    }
  ]);

  const [newSubject, setNewSubject] = useState("");
  const [newDay, setNewDay] = useState("Monday");
  const [newTime, setNewTime] = useState("10:00 AM - 11:00 AM");

  const completedCount = sessions.filter(
    (session) => session.completed
  ).length;

  const toggleComplete = (id) => {
    setSessions((previous) =>
      previous.map((session) =>
        session.id === id
          ? { ...session, completed: !session.completed }
          : session
      )
    );
  };

  const addSession = (e) => {
    e.preventDefault();

    if (!newSubject.trim()) {
      alert("Please enter a subject name");
      return;
    }

    setSessions((previous) => [
      ...previous,
      {
        id: Date.now(),
        day: newDay,
        subject: newSubject.trim(),
        time: newTime,
        completed: false
      }
    ]);

    setNewSubject("");
  };

  const deleteSession = (id) => {
    setSessions((previous) =>
      previous.filter((session) => session.id !== id)
    );
  };

  return (
    <div className="content">
      <div className="welcome">
        <div>
          <h1>My Study Schedule 📅</h1>
          <p>Plan your learning and stay consistent.</p>
        </div>
        <CalendarDays size={65} />
      </div>

      <div className="stats">
        <div className="stat-card">
          <CalendarDays size={28} />
          <h2>{sessions.length}</h2>
          <p>Total Study Sessions</p>
        </div>

        <div className="stat-card">
          <CheckCircle size={28} />
          <h2>{completedCount}</h2>
          <p>Completed Sessions</p>
        </div>

        <div className="stat-card">
          <Clock size={28} />
          <h2>{sessions.length - completedCount}</h2>
          <p>Remaining Sessions</p>
        </div>
      </div>

      <h2 className="heading">Add Study Session</h2>

      <form className="schedule-form" onSubmit={addSession}>
        <input
          type="text"
          placeholder="Enter subject name"
          value={newSubject}
          onChange={(e) => setNewSubject(e.target.value)}
        />

        <select
          value={newDay}
          onChange={(e) => setNewDay(e.target.value)}
        >
          {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => (
            <option key={day} value={day}>{day}</option>
          ))}
        </select>

        <input
          type="text"
          value={newTime}
          onChange={(e) => setNewTime(e.target.value)}
          placeholder="Enter time"
        />

        <button type="submit" className="course-btn">
          <Plus size={18} /> Add Session
        </button>
      </form>

      <h2 className="heading">Weekly Timetable</h2>

      <div className="schedule-list">
        {sessions.map((session) => (
          <div className="schedule-card" key={session.id}>
            <button
              className="complete-btn"
              onClick={() => toggleComplete(session.id)}
              title="Mark complete"
            >
              {session.completed ? (
                <CheckCircle color="#16a34a" size={25} />
              ) : (
                <Circle color="#2563eb" size={25} />
              )}
            </button>

            <div className="schedule-details">
              <h3>{session.subject}</h3>
              <p>
                <CalendarDays size={15} /> {session.day}
              </p>
              <p>
                <Clock size={15} /> {session.time}
              </p>
            </div>

            <span className={session.completed ? "schedule-done" : "schedule-pending"}>
              {session.completed ? "Completed" : "Pending"}
            </span>

            <button
              className="delete-btn"
              onClick={() => deleteSession(session.id)}
              title="Delete session"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StudySchedule;
