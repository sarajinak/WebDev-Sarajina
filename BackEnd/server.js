const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const pool = require('./database/db');
const userRoute = require('./Route/userRoute');
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8000;
app.get("/", (req,res) =>{
    console.log("server is running");
    res.send("the backend is running");
});

app.get("/db-config",async(req,res)=>{
    const result = await pool.query("Select * from students")
    res.send(result.rows);
});
app.use("/api",userRoute);
app.listen(PORT,()=>{
    console.log(`server is running ${PORT}`);
});