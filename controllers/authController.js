const User=require('../models/User');
const bcrypt = require('bcryptjs');


const registerUser=async(req,res)=>{
    try{

        const {name,email ,password}=req.body;
        //check all fields are provided

        if(!name||!password||!email)
        {
            return res.status(400).json({
                message:'All Fields are required'
            });
        }

        //2 check if user is already exit 
        const existingUser= await User.findOne({email})

        if(existingUser)
        {
            return res.status(409).json({
                message:"User is already exist "
            });
        }

        //3 hash password

        const hashPassword=await bcrypt.hash(password,10);


        //4 create User
        const user= await User.create({

            name,
            email,
            password:hashPassword,


        });


        res.status(201).json({
            message:"User registerd successfully",
            user:{
                id:user._id,
                name:user.name,
                email:user.email   

            }
        })



    }catch(error)
    {
        res.status(500).json({
            message:"Server error",
            error:error.message,
        })

    }
}

module.exports={registerUser};

