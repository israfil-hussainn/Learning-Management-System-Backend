import dotenv from "dotenv";
dotenv.config()
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from "cors"

import userRouter from './routers/user.router.js';
import courseRouter from "./routers/course.router.js"
import paymentRouter from "./routers/payment.router.js"
import doubtRouter from "./routers/doubt.router.js"
import reviewRouter from "./routers/review.router.js"
import commentRouter from "./routers/comment.router.js"

const app = express();
  // origin: 'http://localhost:5173',  // frontend origin
  // origin:'https://pseudoancestrally-venereal-marnie.ngrok-free.dev',
  
app.use(cors({
  origin: 'http://localhost:5173',  // frontend origin,
  credentials: true                 
}));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1/user', userRouter);
app.use("/api/v1/courses", courseRouter)
app.use("/api/v1/payment",paymentRouter)
app.use("/api/v1/doubt",doubtRouter)
app.use("/api/v1/review",reviewRouter)
app.use("/api/v1/comment",commentRouter)


//For invalid route
app.get("/*splat",(req,res)=>{
  res.status(200).json({
    success: true,
    message:"This Route Is Not Exist"
  })
})

// ----------------- GLOBAL ERROR HANDLER -----------------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 400).json({
    success: false,
    message: err.message || err._message || "Problem in Server"
  });
});


export default app;
  