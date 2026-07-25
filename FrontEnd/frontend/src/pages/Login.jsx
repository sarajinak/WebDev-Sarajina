import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import { LoginUser } from "../service/Api";
import Mafa from "../assets/Mafa.PNG";
import "../Login.css";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const login = async (e) => {
    e.preventDefault();

    if (password.length < 8) {
      toast.error("Password should be at least 8 characters");
      return;
    }

    try {
      const data = { email, password };
      const response = await LoginUser(data);
      const role = response.data.user.role;

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", role);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      toast.success(response.data.message || "Login successful!");

      if (role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Not successful");
    }
  };

  return (
    <div className="login">
      <div className="login-card">
        <div className="logo">
          <img src={Mafa} alt="Brew Logo" className="brew" />
          <h1 className="Logotitle">Brew</h1>
        </div>

        <div className="loginAcc">
          <h2 className="Logintitle">Login to your Account</h2>

          <form onSubmit={login} className="loginform">
            <div className="EmailBox">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="PasswordBox">
              <label htmlFor="password">Password</label>
              
              <div className="password-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
                      <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
                      <line x1="2" x2="22" y1="2" y2="22"/>
                    </svg>
                  )}
                </button>
              </div>

              <Link to="/forgotPassword" className="forgotlink">Forgot password?</Link>            
            </div>

            <button type="submit" className="login-btn">
              Login
            </button>
          </form>

          <p className="register">
            Don't have an account? <Link to="/register" className="registerlink">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;