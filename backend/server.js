import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import dbConnection from "./config/database.js";
import userRoutes from "./routes/userRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import departmentRoutes from "./routes/departmentRoute.js";
import salaryRoutes from "./routes/salaryRoute.js";

dotenv.config();
const app = express();
dbConnection();

app.use(cors());
app.use(express.json());
app.use("/auth/users",userRoutes);
app.use("/employees",employeeRoutes);
app.use("/departments",departmentRoutes);
app.use("/salaries",salaryRoutes);


const port = process.env.PORT 
app.listen(port,()=>{
    
        console.log(`server is running on :${port}`);
})
