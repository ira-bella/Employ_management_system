import SalaryModel from "../models/salaryModel.js";

export const createSalaries = async (req, res) => {
    try {
        const {grossSalary, totalDeductions,monthOfPayment,employeeId} = req.body;

        const netSalary = grossSalary - totalDeductions;

        const salary = await SalaryModel.create({grossSalary, totalDeductions,netSalary,monthOfPayment,employeeId});
        if (salary)
            return res.status(201).json({success: true, message: "salary created successfully", salary});

    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}

export const getSalaries = async (req, res) => {
    try {
        const salaries = await SalaryModel.find().populate("employeeId");
        if (salaries)
            return res.status(200).json({success: true, message: "salaries fetched successfully", salaries});

    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }   
}

export const getSalariesById = async (req, res) => {
    try {
        const salary = await SalaryModel.findById(req.params.id).populate("employeeId");
        if (salary)
            return res.status(200).json({success: true, message: "salary fetched successfully", salary});
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}

export const updateSalaries = async (req, res) => {
    try {
        const {grossSalary,totalDeductions,monthOfPayment,employeeId} = req.body;
        const netSalary = Number(grossSalary) - Number(totalDeductions);
        const salary = await SalaryModel.findByIdAndUpdate(req.params.id, {grossSalary,totalDeductions,netSalary,monthOfPayment,employeeId}, {new: true});
        if (salary)
            return res.status(200).json({success: true, message: "salary updated successfully", salary});   
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}

export const deleteSalaries = async (req, res) => {
    try {
        const salary = await SalaryModel.findByIdAndDelete(req.params.id); 
        if (salary)
            return res.status(200).json({success: true, message: "salary deleted successfully", salary});
    }
    catch (error) {
        res.status(500).json({success: false, message: "internal server error", error: error.message});
        console.log(error.message);
    }
}