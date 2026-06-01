import express from "express";
import { authMiddleware,authorizeRoles } from "../middleware/authMiddleware.js";

import {createSalaries,getSalaries,getSalariesById,updateSalaries,deleteSalaries} from "../controllers/salaryController.js";
const salaryRoutes = express.Router();
salaryRoutes.post("/",authMiddleware,createSalaries);
salaryRoutes.get("/",authMiddleware,getSalaries);
salaryRoutes.get("/:id",authMiddleware,getSalariesById);
salaryRoutes.put("/:id",authMiddleware,updateSalaries);
salaryRoutes.delete("/:id",authMiddleware,deleteSalaries);

export default salaryRoutes;