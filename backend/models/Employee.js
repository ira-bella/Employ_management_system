import mongoose from "mongoose";

const EmployeeSchema = new mongoose.Schema({
    employeeNumber :{
        type:Number,
        required:true,
        trim:true
    },
    firstName:{
        required:true,
        type:String,
        trim:true
    },
    lastName:{
        required:true,
        type:String,
        trim:true,
    },
    address:{
        type:String,
        required:true,
        trim:true
    },
    position:{
        type:String,
        required:true,
        trim:true
    },
    telephone:{
        type:Number,
        required:true,
        trim:true
    },
    gender:{
        type:String,
        enum:["male","female","other"],
        default:"other"
    },
    hiredDate:{
        type:Date,
        required:true
    },
    departmentId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"departments",
        required:true
    }
},{timestamps:true});

const EmployeeModel = mongoose.model("employees",EmployeeSchema);
export default EmployeeModel;