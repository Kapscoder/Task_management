const dns= require("node:dns");
const mongoose= require("mongoose");

const connectDB=async()=>{

    try{
    if(dns.getServers().every((ip)=>ip==="127.0.0.1"||ip==="::1")){
        dns.setServers(["8.8.8.8","1.1.1.1"]);
    }
    await mongoose.connect(process.env.MONGO_URL);

    console.log("DB connect succesfully...")

    }
    catch(error)
    {
        console.log("DB connection fail ",error.message);
        process.exit(1);
    }
}

module.exports=connectDB;

