import mongoose from "mongoose";

const dbConnection =  async(req,res) =>{
    try{
        const connect = await mongoose.connect(process.env.MONGO_URL);
        if(connect){
            console.log("database connected successfully")
        }
        else{
            console.log("failed to connect to database");
        }
    }
    catch(error){
        console.log(error.message);
    }
}
export default dbConnection;