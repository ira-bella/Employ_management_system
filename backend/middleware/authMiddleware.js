import jwt from "jsonwebtoken";

export const authMiddleware = async (req,res,next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({message: "No token provided"});
        }
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } 
    catch (error) {
    res.status(401).json({message: "Invalid token",});
  }
};





export const authorizeRoles = (...roles) => {

  return (req, res, next) => {

    // CHECK USER
    if (!req.user) {
        return res.status(401).json({success: false,message: "Not authenticated",});
    }

    // CHECK ROLE
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({success: false,message: `Role ${req.user.role} not allowed`,});
    }
    next();
  };
};