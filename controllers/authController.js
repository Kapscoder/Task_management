const User=require('../models/User');
const bcrypt = require('bcryptjs');
const jwt=require('jsonwebtoken');



const loginUser=async(req,res)=>{

    try{
     const {email,password}=req.body || {};

     if(!email || !password)
     {
       return res.status(400).json(
            {
                message:'Email and Password required'
            }
        )
     }

     const normalizedEmail = email.toLowerCase().trim();

     //find user by email
     const user= await User.findOne({email: normalizedEmail});


     if(!user)
     {
        return res.status(401).json({
            message:'Invalid email or password '
        })
     }

     //compare password
     const isMatch = await bcrypt.compare(password, user.password);
     if(!isMatch)
     {
        return res.status(401).json({
            message:'Invalid email or password '
        })
     }

     //generate Token 
     const token =jwt.sign(
        {
            userId:user._id
        },
        
          process.env.JWT_SECRET ,
          {expiresIn:process.env.JWT_EXPIRES_IN || "1d"}
        
     );

     //send the response
     return res.status(200).json({
        message:'Login successful',
        token,
        user:{
            id:user._id,
            name:user.name,
            email:user.email,
            role:user.role
        }

     });


    }
    catch(error)
    {
        res.status(500).json({
            message:'Server error',
            error:error.message,
        })

    }

}

const registerUser=async(req,res)=>{
    try{

        const {name,email ,password}=req.body || {};
        //check all fields are provided

        if(!name||!password||!email)
        {
            return res.status(400).json({
                message:'All Fields are required'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        //2 check if user is already exit 
        const existingUser= await User.findOne({email: normalizedEmail})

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
            email: normalizedEmail,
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

module.exports={registerUser,loginUser};

