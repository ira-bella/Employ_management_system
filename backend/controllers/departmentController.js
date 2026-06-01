import DepartmentModel from "../models/departmentModel.js";

export const createDepartments = async (req, res) => {
    try {
        const {departmentCode, departmentName} = req.body;
        const department = await DepartmentModel.create({departmentCode, departmentName});
        if (department)
            return res.status(201).json({success: true, message: "department created successfully", department});
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}

export const getAllDepartments = async (req, res) => {
    try {
        const departments = await DepartmentModel.find();
        if (departments)
            return res.status(200).json({success: true, message: "departments fetched successfully", departments});
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}

export const getDepartmentsById = async (req, res) => {
    try {
        const department = await DepartmentModel.findById(req.params.id);
        if (department)
            return res.status(200).json({success: true, message: "department fetched successfully", department});
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}

export const updateDepartments = async (req, res) => {
    try {
        const department = await DepartmentModel.findByIdAndUpdate(req.params.id, req.body, {new: true});
        if (department)
            return res.status(200).json({success: true, message: "department updated successfully", department});
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}

export const deleteDepartments = async (req, res) => {
    try {
        const department = await DepartmentModel.findByIdAndDelete(req.params.id);
        if (department)
            return res.status(200).json({success: true, message: "department deleted successfully", department});
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}