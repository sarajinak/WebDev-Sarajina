const { createUser, existingUser,getAllUser, getUserById, DeleteUserById, UpdateUser,searchUser } = require("../model/userModel");
const bcrypt= require("bcrypt");
const JWT= require("jsonwebtoken");
const addUser = async (req, res) => {

  try {
    console.log(req.body)
    const { name, email, password } = req.body;
    const image= req.file ? req.file.filename: null;

    if (!name || !email || !password) {
      return res.json({
        message: "field empty",
      });
    }
    const hashPassword= await bcrypt.hash(password, 10);
    const user = await createUser(name, email, hashPassword, image);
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
    const { name, email, password } = req.body;
    const image = req.file.filename || null;
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "filled empty",
      });
    }
    const hashpassword = await bcrypt.hash(password, 10);
    const user = await UpdateUser(id, name, email, hashpassword, image);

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
module.exports = { addUser, login, getAllUserFromTheDB,getUserByIdDB, DeleteUserByIdDB,UpdateUserDB, getUsers};
