import UserModel from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const createUser = async(req,res) =>{
    const {username,email,password,role} = req.body;

    try{
        const userExists = await UserModel.findOne({email});
        if(userExists)
            return res.status(400).json({success:false,message:"userAlready exists"});

        const hashedPassword = await bcrypt.hash(password,10);
        const user = await UserModel.create({username,email,password:hashedPassword,role});
        if(user)
            return res.status(201).json({success:true, message:"user created successfully",user});

        
        
    }
    catch(error){}
       return res.status(500).json({success:false,message:"internal server error"});

}

export const loginUser = async(req,res) =>{
    try{
        const {email,password} = req.body;
        const user  = await UserModel.findOne({email});
        if(!user)
            return res.status(400).json({success:false,message:"invalid credentials"});

        const isPasswordMatch = await bcrypt.compare(password,user.password);
        if(!isPasswordMatch)
            return res.status(400).json({success:false,message:"invalid credentials"});

        const jwtSecret = process.env.JWT_SECRET || "employe-default-secret-key";
        const token = jwt.sign({userId:user._id, role:user.role},jwtSecret,{expiresIn:"2h"});
        if(token)
            return res.status(200).json({success:true,message:"login successfully",token,user:{username:user.username,email:user.email,role:user.role}});
    }
    catch(error){
        console.log(error.message);
        return res.status(500).json({success:false,message:"internal server error",error:error.message});
    }
}