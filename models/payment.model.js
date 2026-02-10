import mongoose from "mongoose";
import { Schema, model } from "mongoose";

const orderSchema = new Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  paymentId: String,
  orderId: String,
  amount: Number,
  currency: { type: String, default: "INR" },
  status: { type: String, default: "pending" },
}, { timestamps: true }); 


const Order = model("Order", orderSchema);

export default Order;