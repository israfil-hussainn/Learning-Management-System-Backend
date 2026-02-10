import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const ConnectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`Connected to MongoDB: ${conn.connection.host}`);
  } catch (e) {
    console.error("MongoDB Connection Error:", e.message);
    process.exit(1);
  }
};

export default ConnectDB;