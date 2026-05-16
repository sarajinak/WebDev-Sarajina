const {createUser}= require("../Model/userModel")

const addUser = async(req,res)=>{
    try{
        const{name, email, password}= req.body;
        if(!name|| !email||!password){
            return res.json({
                message: "field empty",
            });
        }
        const user= await createUser(name, email, password);
        if (user){
            return res.json({
                message: "Created Sucessfully",
                user:user,
            });
        }

    } catch(e){
        res.json({
            message: "Unsucessfull",
            e:e.message,
        });
    }
};

module.exports = {addUser};