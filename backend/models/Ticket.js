import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  customerName: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, trim: true },
  businessType: {
    type: String,
    required: true,
    enum: ["Hotel", "Hospital", "Barber Shop"]
  },
  service: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ["Waiting", "Serving", "Completed"],
    default: "Waiting"
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Ticket", ticketSchema);
