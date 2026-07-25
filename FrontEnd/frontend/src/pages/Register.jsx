import { useState } from "react";
import toast from "react-hot-toast";
import { createUser } from "../service/Api";
import { useNavigate, Link } from "react-router-dom";
import Mafa from "../assets/Mafa.PNG";
import "../Register.css";

const Register = () => {
  //const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  //const [image, setImage] = useState(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();
  const register = async (e) => {
    e.preventDefault();
    if (!email || !password|| !confirmPassword) {
      return toast.error("All fields are required");
    }

    // if (name.length < 3) {
    //   return toast.error("Name must be at least 3 characters");
    // }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return toast.error("Enter a valid email");
    }

    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }
    try {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("password", password);
      const response = await createUser(formData);
      toast.success(response.data.message);
      navigate("/login");
    } catch (e) {
      toast.error(e.response.data.message || "error");
    }
  };
  return (
    <div className="registerBackground">
      <div className="registerCard">
        {}
        <div className="registerLogo">
          <img src={Mafa} alt="Brew Logo" className="brewLogo" />
          <h1 className="title">Brew</h1>
        </div>
        {}
        <div className="registerForm">
          <h2 className="formTitle">Register your Account</h2>

          <form onSubmit={register} className="registerBox">
            <div className="inputBox">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="inputBox">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="inputBox">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="register-btn">
              Register
            </button>
          </form>

          <p className="loginLink">
            {"Already have an account? "}
            <Link to="/login" className="login-link">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
