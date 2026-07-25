const { addUser, login, forgotPassword,getAllUserFromTheDB, getUserByIdDB, DeleteUserByIdDB, UpdateUserDB,getUsers,resetPassword} = require("../controller/userController");

const express = require("express");

const router = express.Router();
const upload= require("../middleWare/uploads");
const { verifyToken } = require("../middleware/verifyToken");
const { isAdmin } = require("../middleware/authMiddleware");

router.post("/create", upload.single("image"), addUser);
router.post("/login", login);
router.post("/forgotpassword",forgotPassword);
router.post("/resetPassword/:token", resetPassword);
router.get("/getAll", verifyToken,isAdmin, getAllUserFromTheDB, getUsers);
router.get("/getId/:id",  getUserByIdDB);
router.delete("/DeleteId/:id",DeleteUserByIdDB);
router.put("/Update/:id",upload.single("image"),UpdateUserDB);


module.exports = router;
