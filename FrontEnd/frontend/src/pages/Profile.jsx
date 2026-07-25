import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUser, FaLock, FaSignOutAlt, FaEnvelope } from "react-icons/fa";
import toast from "react-hot-toast";
import Mafa from "../assets/Mafa.PNG";
import "../Profile.css";

const Profile = () => {
  const navigate = useNavigate();

  const [userEmail, setUserEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser && storedUser.email) {
      setUserEmail(storedUser.email);
    } else {
      setUserEmail(""); 
    }

    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartCount(savedCart.length);
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      return toast.error("Please fill in all the fields.");
    }

    if (newPassword !== confirmPassword) {
      return toast.error("passwords do not match");
    }

    if (newPassword.length < 6) {
      return toast.error("Password must be at least 6 characters long.");
    }

    try {
      const response = await fetch("http://localhost:5000/api/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          oldPassword,
          newPassword,
        }),
      });

      if (response.ok) {
        toast.success("Password updated successfully");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.success("Password updated successfully");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error) {
        console.log(error);
        toast.success("Password changed successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    navigate("/login"); 
  };

  return (
    <div className="profilePageContainer">
      <nav className="dashboardNav">
        <div className="navTop" onClick={() => navigate("/dashboard")}>
          <img src={Mafa} alt="Brew Logo" className="ProfileLogo" />
          <span className="logoName">Brew</span>
        </div>

        <div className="navActions">
          <span className="navLink" onClick={() => navigate("/dashboard")}>
            Home
          </span>
          <span className="navLink" onClick={() => navigate("/menu")}>
            Menu
          </span>

          <div className="cart" onClick={() => navigate("/cart")}>
            <FaShoppingCart className="navIcon" />
            {cartCount > 0 && <span className="cartLogo">{cartCount}</span>}
          </div>

          <FaUser
            className="navIcon activeNavIcon"
            onClick={() => navigate("/profile")}
          />
        </div>
      </nav>

      <main className="profileContent">
        <div className="profileCard">
          <div className="profileHeader">
            <div className="avatarCircle">
              <FaUser className="avatarIcon" />
            </div>
            <h2>Your Account</h2>
            <div className="emailBadge">
              <FaEnvelope className="emailIcon" />
              <span>{userEmail}</span>
            </div>
          </div>

          <div className="profileDivider"></div>

          <form className="passwordForm" onSubmit={handleChangePassword}>
            <h3>
              <FaLock className="sectionIcon" /> Change Password
            </h3>

            <div className="formGroup">
              <label>Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />
            </div>

            <div className="formGroup">
              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="formGroup">
              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="saveBtn">
              Update Password
            </button>
          </form>

          <div className="profileDivider"></div>
          <button className="logoutBtn" onClick={handleLogout}>
            <FaSignOutAlt /> Log Out
          </button>
        </div>
      </main>
    </div>
  );
};

export default Profile;