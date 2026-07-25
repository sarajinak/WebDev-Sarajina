const { createUser, existingUser,getAllUser, getUserById, DeleteUserById, UpdateUser,searchUser,ResetToken,getUserByResetToken,updatePasswordAndClearToken} = require("../model/userModel");
const bcrypt= require("bcrypt");
const crypto = require("crypto");
const JWT= require("jsonwebtoken");
const nodemailer = require("nodemailer");

const addUser = async (req, res) => {
  try {
    console.log(req.body)
    const {email, password } = req.body;
    //const image= req.file ? req.file.filename: null;

    if (!email || !password) {
      return res.json({
        message: "field empty",
      });
    }
    const hashPassword= await bcrypt.hash(password, 10);
    const user = await createUser(email, hashPassword);
    if (user) {
      res.json({
        message: "Created Successfully",
        user: user,
      });
    }
  } catch (e) {
    res.json({
      message: "unsuccessful",
      e: e.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password} = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "field empty jjsjdsjd",
      });
    }
    
    const user = await existingUser(email);
    if (!user) {
      return res.json({
        message: "email is not registered",
      });
    }
    const isMatched = await bcrypt.compare (password, user.password);
    if(!isMatched){
      return res.json({
        message: "password does not match"
      });
    };
    const { password: _, ...safeUser } = user;
    const token = JWT.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.status(200).json({
      message: "login successful",
      user: safeUser,
      token,
    });
  } catch (e) {
    res.status(500).json({
      message: "not successful",
      e: e.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const {email} = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await existingUser(email);
    if (!user) {
      return res.status(404).json({ message: "User with this email does not exist" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const tokenExpires = new Date(Date.now() + 15 * 60 * 1000); 
    
    await ResetToken(user.user_id, resetToken, tokenExpires);
    const resetLink = `http://localhost:5173/reset-password/${resetToken}`;    
    console.log("RESET LINK:", resetLink);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Request",
      html: `
        <h3>Password Reset</h3>
        <p>You requested to reset your password. Click the link below to set a new one:</p>
        <a href="${resetLink}" target="_blank" style="padding: 10px 15px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
        <p>This link expires in 15 minutes.</p>
      `,
    };
    await transporter.sendMail(mailOptions);

    return res.status(200).json({
      message: "Reset link sent successfully!",
    });
  } catch (e) {
    console.error("SERVER ERROR IN FORGOT PASSWORD:", e);
    return res.status(500).json({
      message: "Failed to send link",
      e: e.message,
    });
  }
};
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: "New password is required" });
    }
    const user = await getUserByResetToken(token);

    if (!user) {
      return res.status(400).json({ 
        message: "Invalid or expired password reset link" 
      });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    await updatePasswordAndClearToken(user.user_id, hashPassword);

    return res.status(200).json({
      message: "Password reset successful! You can now log in.",
    });
  } catch (e) {
    console.error("SERVER ERROR IN RESET PASSWORD:", e);
    return res.status(500).json({
      message: "Failed to reset password",
      e: e.message,
    });
  }
};

const getUsers= async(req,res)=>{
      try{
        const {search}= req.query;
        let user;
        if(search){
          user= await searchUser(search);
        }else{
          user= await getAllUser();
        }
        res.json({
          message:"Sucessfull",
          user: user
        })
      }catch(e){
        res.status(500).json({
          message:"Unsucessfull fetch",
          e:e.message,
        })
      }
    }

const getAllUserFromTheDB= async(req,res)=>{
  try{
    const user= await getAllUser();
    if(!user || user.length==0){
      return res.status(400).json({
        message:"user is not present",
      });
    }
    res.status(200).json({
      message:"unsuccessful",
      user:user,
    });
  }catch(e){
    res.status(500).json({
      message:"unsuccessful",
      e:e.message,
    });
  }
};
const getUserByIdDB= async(req,res)=>{
  try{
    const {id}= req.params;
    const user= await getUserById(id);
    if(!user){
      return res.status(404).json({
        message: "user not found"
      });
    }
    res.status(200).json({
      message:"successfully fetched",
      user:user,
    });
  }catch(e){
    res.status(500).json({
      message: "unsuccessful",
      e:e.message,
    });
  }
};
const DeleteUserByIdDB= async(req,res)=>{
  try{
    const {id}= req.params;
    const user= await DeleteUserById(id);
    if(!user){
      return res.status(404).json({
        message: "user not found"
      });
    }
    res.status(200).json({
      message:"successfully fetched",
      user:user,
    });
  }catch(e){
    res.status(500).json({
      message: "unsuccessful",
      e:e.message,
    });
  }
}
const UpdateUserDB = async (req, res) => {
  try {
    const { id } = req.params;
    const {email, password } = req.body;
    //const image = req.file.filename || null;
    if (!email || !password) {
      return res.status(400).json({
        message: "field empty",
      });
    }
    const hashpassword = await bcrypt.hash(password, 10);
    const user = await UpdateUser(id,email, hashpassword);

    res.status(200).json({
      message: "updated successfully",
      user: user,
    });
  } catch (e) {
    res.status(500).json({
      message: "unsuccessful",
      e: e.message,
    });
  }
};
module.exports = { addUser, login,forgotPassword, getAllUserFromTheDB,getUserByIdDB, DeleteUserByIdDB,UpdateUserDB, getUsers,resetPassword};
