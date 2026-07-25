const pool = require("../database/db");

const createUser = async (email, password) => {
  const result = await pool.query(
    "Insert into users (email, password) values ($1, $2) Returning *",
    [email, password],
  );
  return result.rows[0];
};

const existingUser = async (email) => {
  const result = await pool.query("Select * from users where email = $1", [
    email,
  ]);
  return result.rows[0];
};

const getAllUser= async ()=>{
  const result= await pool.query("Select * from users");
  return result.rows;
};

const searchUser = async (keyword) => {
  const result = await pool.query(
    "sekect * from users where email ILike $1 or email like $1",
    [`%${keyword}%`]
  )
}

const getUserById= async(id) =>{
  const result = await pool.query("Select * from users where id= $1",[id]);
  return result.rows[0];
};

const DeleteUserById= async(id)=>{
  const result= await pool.query("Delete from users where id=$1",[id]);
  return result.rows[0];
};

const UpdateUser= async(id,email,password)=>{
   const result = await pool.query("update users set email = $1, password =$2, where id = $3 Returning id",
    [email, password,id],
  );
};
const ResetToken = async (userId, resetToken, tokenExpires) => {
  const query = `
    UPDATE users 
    SET reset_token = $1, token_expiry = $2 
    WHERE user_id = $3
    RETURNING *;
  `;
    const result = await pool.query(query, [resetToken, tokenExpires, userId]);
  return result.rows[0];
};
const getUserByResetToken = async (resetToken) => {
  const query = `
    SELECT * FROM users 
    WHERE reset_token = $1 AND token_expiry > NOW();
  `;
  const result = await pool.query(query, [resetToken]);
  return result.rows[0];
};

const updatePasswordAndClearToken = async (userId, hashPassword) => {
  const query = `
    UPDATE users 
    SET password = $1, reset_token = NULL, token_expiry = NULL 
    WHERE user_id = $2
    RETURNING user_id, email;
  `;
  const result = await pool.query(query, [hashPassword, userId]);
  return result.rows[0];
};

module.exports = { createUser, existingUser, getAllUser, getUserById, DeleteUserById, UpdateUser, searchUser, ResetToken,getUserByResetToken,updatePasswordAndClearToken};
