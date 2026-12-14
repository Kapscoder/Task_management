const jwt=require('jsonwebtoken')

const protect=async(req,res,next)=>{

    try{
        //get token from request header
        const authHeader=req.headers.authorization;


        if(!authHeader || !authHeader.startsWith("Bearer "))
        {
           return  res.status(401).json({
                message:"Not authorize , Token is missing "
            })
        }


        //Extract the token 
        const token=authHeader.split(" ")[1];

        //verify the token 
        const decoded=jwt.verify(token,process.env.JWT_SECRET);

        //Attach user id to request 
        req.user=decoded.userId;
        //move to the next middleware/controller
        next();

    }catch(error){
        return res.status(401).json({
            message:"Invalid or expire token"
        })

    }

}

module.exports=protect;