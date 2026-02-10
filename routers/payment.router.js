import Router from "express"
import { createOrder, verifyPayment } from "../controllers/payment.controller.js";
import { isLoggedIn } from "../midleware/isLoggedIn.js";
const router = Router()

// 1. Create order
router.post("/create-order",isLoggedIn, createOrder);

// 2. Verify payment
router.post("/verify-payment",isLoggedIn, verifyPayment);

export default router;