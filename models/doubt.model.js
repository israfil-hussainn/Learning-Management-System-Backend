import { Schema, model, mongoose } from "mongoose";

const doubtSchema = new Schema({
  message: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

const Doubt = model("Doubt",doubtSchema)

export default Doubt