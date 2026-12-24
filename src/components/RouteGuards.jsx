import { Navigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function FullScreenLoader() {
  return (
    <div className="boot-screen">
      <GraduationCap size={52} className="boot-icon" />
      <p>Loading EduLearn…</p>
    </div>
  );
}

function RequireAuth({ children }) {
  const { session, loading } = useAuth();

  if (loading) return <FullScreenLoader />;
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

function RedirectIfAuthed({ children }) {
  const { session, loading } = useAuth();

  if (loading) return <FullScreenLoader />;
  if (session) return <Navigate to="/" replace />;
  return children;
}

export { RequireAuth, RedirectIfAuthed };
