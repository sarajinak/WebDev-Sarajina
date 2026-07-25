import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { forgotPassword } from "../service/Api";
import Mafa from "../assets/Mafa.PNG";
import "../Login.css"; 

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      return toast.error("Please enter an email address");
    }

    try {
      setLoading(true);
      const res = await forgotPassword(email); 
      toast.success(res.data?.message || "Reset link sent!");
      setEmail("");
    } catch (err) {
      console.error("Axios Error Response:", err.response);
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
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
          <h2 className="Logintitle">Forgot Password?</h2>
          <p className="formDescription">
            Enter your email to get a reset link.
          </p>

          <form onSubmit={handleSubmit} className="loginform">
            <div className="EmailBox">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="register">
            Remember your password?{" "}
            <Link to="/login" className="registerlink">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;