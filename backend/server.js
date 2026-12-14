require("dotenv").config();
const path=require("path");
const express=require("express")
const cors=require("cors")
const connectDB=require("./config/db.js")

const authRoutes=require("./routes/authRoute");
const taskRoutes=require("./routes/taskRoute");
const protect=require("./middleware/authMiddleware")



const app=express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);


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

   const port =process.env.PORT || 5000;

   app.listen(port,()=>
   console.log(`App is running on port ${port}`));

}catch(error){
    console.error("failed to start the server", error) ;
    process.exit(1);
}

}

startServer();

 


