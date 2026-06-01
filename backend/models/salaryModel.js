import mongoose from "mongoose";

const DepartmentSchema = new mongoose.Schema({
    grossSalary:{
        type:Number,
        required:true, 
        trim:true
    },
    totalDeductions:{ 
        type:Number,
        required:true,
        trim:true   
    },
    netSalary:{
        type:Number,
        required:true,
        trim:true
    },
    monthOfPayment:{
        type:String,
        required:true,
        trim:true
    },
    employeeId:{    
        type:mongoose.Schema.Types.ObjectId,
        ref:"employees",
        required:true
    }
},{timestamps:true});

const SalaryModel = mongoose.model("salaries",DepartmentSchema);
export default SalaryModel;