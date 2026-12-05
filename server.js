const express=require("express")
const dotenv=require("dotenv");
const connectDB=require("./config/db.js")

const authRoutes=require("./routes/authRoute");

dotenv.config();

const app=express();

app.use(express.json());

app.use("/api/auth", authRoutes);


//connect db 

connectDB();

app.get('/',(req,res)=>
    {

        res.status(200).json({message:"Task Managment system is runnung "})

})

const port =5000 || process.env.PORT;

app.listen(port,()=>
console.log(`App is running on port ${port}`));


