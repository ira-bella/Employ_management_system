import mongoose from "mongoose";

const DapertmentSchema = new mongoose.Schema({
    departmentName:{
        type:String,
        required:true,
        
    },
    departmentCode:{
        type:String,
        required:true,
        
    }
},{timestamps:true});

const DepartmentModel = mongoose.model("departments",DapertmentSchema);
export default DepartmentModel;