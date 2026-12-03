
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

function Register() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <GraduationCap size={45} color="#1765d1" />
        <h1>Create Account</h1>
        <p>Join EduLearn and start your learning journey.</p>

        <form>
          <label>Full Name</label>
          <input type="text" placeholder="Enter your name" required />

          <label>Email Address</label>
          <input type="email" placeholder="Enter your email" required />

          <label>Password</label>
          <input type="password" placeholder="Create password" required />

          <button type="submit">Register Now</button>
        </form>

        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Register;
