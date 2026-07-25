import { useState } from "react";
import toast from "react-hot-toast";
import { useParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../service/Api";
import "../ForgotPassword.css";
import Mafa from "../assets/Mafa.PNG";
const ResetPassword = () => {
  const { token } = useParams(); 
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      return toast.error("Please fill in all fields");
    }

    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }

    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      setLoading(true);
      const response = await resetPassword(token, { password });
      toast.success(response?.data?.message || "Password reset successfully!");
      navigate("/login");
    } catch (e) {
      toast.error(e.response?.data?.message || "Link expired or invalid");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgotBackground">
      <div className="forgotCard">
        <div className="forgotLogo">
      <img src={Mafa} alt="Brew Logo" className="brewLogo" />
          <h1 className="title">Brew</h1>
        </div>
        <div className="forgotForm">
          <h2 className="formTitle">Set New Password</h2>
          <p className="formDescription">
            Please enter your new password below.
          </p>

          <form onSubmit={handleSubmit} className="forgotBox">
            <div className="inputBox">
              <label htmlFor="password">New Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="inputBox">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="forgot-btn" disabled={loading}>
              {loading ? "Updating" : "Reset Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;