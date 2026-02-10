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

const allowedOrigins = [
  'http://localhost:5173',
  'https://learn-all.netlify.app',
  'https://698b28061cb09d00080265e8--learn-all.netlify.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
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
  