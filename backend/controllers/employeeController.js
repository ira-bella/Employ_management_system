import EmployeeModel from "../models/Employee.js";

export const createEmployees = async (req, res) => {
    try {
        const {employeeNumber,firstName,lastName,address,position,telephone,gender,hiredDate,departmentId} = req.body;

        if (!departmentId) {
            return res.status(400).json({ message: "departmentId is required" });
        }

        const employee = await EmployeeModel.create({
            employeeNumber,
            firstName,
            lastName,
            address,
            position,
            telephone,
            gender,
            hiredDate:new Date(hiredDate),
            departmentId
        });

        res.status(201).json({ success: true, employee });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET ALL
export const getAllEmployees = async (req, res) => {
    try {
        const employees = await EmployeeModel.find().populate("departmentId");

        res.status(200).json({ success: true, employees });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET BY ID
export const getEmployeesById = async (req, res) => {
    try {
        const employee = await EmployeeModel.findById(req.params.id)
            .populate("departmentId");

        if (!employee) {
            return res.status(404).json({ message: "Not found" });
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE
export const updateEmployees = async (req, res) => {
    try {
        const employee = await EmployeeModel.findByIdAndUpdate(req.params.id,req.body,{ new: true }
        );

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// DELETE
export const deleteEmployees = async (req, res) => {
    try {
        await EmployeeModel.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};