import wrapAsyncMiddleware from "../midleware/wrapAsync.middleware.js"
import {instance} from "../server.js"
import Order from "../models/payment.model.js"
import Course from "../models/course.model.js"
import crypto from "crypto";
import { CoursePurchaseSuccessMessage } from "../utils/messgae.js";

export const createOrder = wrapAsyncMiddleware(async (req, res) => {
  const { courseId } = req.body
  const id = req.user?.id 

  if(!id){
     return res.status(404).json({ message: "User not found! Login Again" });
  }

  // 1. Course check karo
  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({ message: "Course not found" });
  }

  // 2. Amount nikalo
  const amount = course.coursePrice;

  // 3. Razorpay order create karo
  const razorpayOrder = await instance.orders.create({
    amount: amount * 100, // paise me
    currency: "INR",
    receipt: `receipt_${Date.now()}`, // unique id
  });

  // 4. Apne DB me order save karo
  const newOrder = new Order({
    course: courseId,
    user: id,
    amount,
    status: "pending",
    paymentId: null, // abhi blank
    orderId: razorpayOrder.id, // Razorpay ka orderId save karo
  });

  await newOrder.save();

  // 5. Response frontend ko
  res.json({
    success: true,
    orderId: razorpayOrder.id,
    amount,
    currency: razorpayOrder.currency,
    key: process.env.TEST_KEY, // frontend ke liye
  });
});


export const verifyPayment = wrapAsyncMiddleware(async (req, res) => {
  const { paymentId, orderId, signature } = req.body;

  // 1. Signature verify karo (important in production)
  const body = orderId + "|" + paymentId;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.TEST_SECRET)
    .update(body.toString())
    .digest("hex");

  if (expectedSignature !== signature) {
    return res.status(400).json({ success: false, message: "Invalid Signature" });
  }

  // 2. Order find karo
  const order = await Order.findOne({ orderId })
    .populate("course")
    .populate("user", "name email");

  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  const wasAlreadySuccess = String(order.status).toUpperCase() === "SUCCESS";

  // 3. Order update karo
  order.status = "SUCCESS";
  order.paymentId = paymentId;
  await order.save();

  // 4. Purchase success email (send only once)
  if (!wasAlreadySuccess) {
    const user = order.user;
    const course = order.course;

    if (user?.email) {
      const courseUrl = course?._id
        ? `${process.env.FRONTEND_URL}/home/courses/view/${course._id}`
        : undefined;

      CoursePurchaseSuccessMessage({
        name: user?.name,
        email: user.email,
        courseName: course?.courseName,
        amount: order.amount,
        currency: order.currency,
        orderId: order.orderId,
        paymentId: order.paymentId,
        courseUrl,
        purchasedAt: new Date().toLocaleString("en-IN"),
      });
    }
  }

  res.json({ success: true, message: "Payment Successful" });
});
