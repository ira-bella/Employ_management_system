import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    username:{
        required:true,
        type:String,
    },
    email:{
        required:true,
        type:String,
        trim:true,
        unique:true,
        lowercase:true
    },
    password:{
        required:true,
        type:String,
    },
    role:{
        type:String,
        enum:["employee","admin"],
        default:"employee"
    }
},{timestamps:true});

const UserModel = mongoose.model("user",UserSchema);
export default UserModel;
