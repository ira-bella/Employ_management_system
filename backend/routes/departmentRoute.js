import express from "express";
import { authMiddleware,authorizeRoles } from "../middleware/authMiddleware.js";

import {createDepartments,getAllDepartments,getDepartmentsById,updateDepartments,deleteDepartments} from "../controllers/departmentController.js";
const departmentRoutes = express.Router();
departmentRoutes.post("/",authMiddleware,createDepartments);
departmentRoutes.get("/",authMiddleware,getAllDepartments);
departmentRoutes.get("/:id",authMiddleware,getDepartmentsById);
departmentRoutes.put("/:id",authMiddleware,updateDepartments);
departmentRoutes.delete("/:id",authMiddleware,deleteDepartments);

export default departmentRoutes;