import { Schema, model } from "mongoose";

const ContactSchema = new Schema(
  {
    name: {
      type: String,
      minLength: 3,
      maxLength: 30,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    subject: {
      type: String,
      required: true,
    },
      message: {
      type: String,
      required: true,
    }
  },
  { timestamps: true }
);

const ContactUs = model("ContactUs", ContactSchema);

export default ContactUs;
