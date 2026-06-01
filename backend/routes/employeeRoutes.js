import express from "express";
import { authMiddleware,authorizeRoles } from "../middleware/authMiddleware.js";

import {createEmployees,getAllEmployees,getEmployeesById,updateEmployees,deleteEmployees} from "../controllers/employeeController.js";
const employeeRoutes = express.Router();
employeeRoutes.post("/",authMiddleware,createEmployees);
employeeRoutes.get("/",authMiddleware,getAllEmployees);
employeeRoutes.get("/:id",authMiddleware,getEmployeesById);
employeeRoutes.put("/:id",authMiddleware,updateEmployees);
employeeRoutes.delete("/:id",authMiddleware,deleteEmployees);

export default employeeRoutes;