
import Razorpay from 'razorpay';
import app from './app.js';
import ConnectDB from './config/dbConnection.js';
import { v2 } from 'cloudinary';

export const instance = new Razorpay({
  key_id: process.env.TEST_KEY,
  key_secret: process.env.TEST_SECRET
})

v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const PORT = process.env.PORT



app.listen(PORT, async() => {
  await ConnectDB();
  console.log(`Server is running on Port ${PORT}`);
});
