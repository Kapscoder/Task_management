require("dotenv").config();
const express=require("express")
const dotenv=require("dotenv");
const connectDB=require("./config/db.js")

const authRoutes=require("./routes/authRoute");
const protect=require("./middleware/authMiddleware")
require("dotenv").config();



const app=express();

app.use(express.json());

app.use("/api/auth", authRoutes);


//connect db 



app.get('/',(req,res)=>
    {

        res.status(200).json({message:"Task Managment system is runnung "})

})

//temporary for check middleware protect
app.get('/api/protected', protect,(req,res)=>{
    res.status(200).json({
        message:"you access to protected route",
        userId:req.user
    })
})


const startServer=async()=>{

   try{ 
   await connectDB();

   const port =5000 || process.env.PORT;

   app.listen(port,()=>
   console.log(`App is running on port ${port}`));

}catch(error){
    console.error("failed to start the server", error) ;
    process.exit(1);
}

}

startServer();

 


