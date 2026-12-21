import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import Ticket from "./models/Ticket.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

const services = {
  Hotel: ["Room Check-in", "Room Service", "Reception"],
  Hospital: ["Registration", "General Consultation", "Laboratory"],
  "Barber Shop": ["Haircut", "Beard Trim", "Hair Wash"]
};

app.get("/", (req, res) => {
  res.send("WAIT ZERO API is running");
});

app.get("/api/services", (req, res) => {
  res.json(services);
});

// Create a customer token
app.post("/api/tickets", async (req, res) => {
  try {
    const { customerName, mobile, businessType, service } = req.body;

    if (!customerName?.trim() || !mobile?.trim() || !businessType || !service) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }

    if (!services[businessType] || !services[businessType].includes(service)) {
      return res.status(400).json({ message: "Please select a valid service." });
    }

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const countToday = await Ticket.countDocuments({
      businessType,
      createdAt: { $gte: start }
    });

    const prefix = businessType === "Barber Shop" ? "B" :
                   businessType === "Hospital" ? "H" : "HT";
    const token = `${prefix}${String(countToday + 1).padStart(3, "0")}`;

    const ticket = await Ticket.create({
      token,
      customerName,
      mobile,
      businessType,
      service
    });

    res.status(201).json(ticket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not create token. Please try again." });
  }
});

// Public lookup by token
app.get("/api/tickets/:token", async (req, res) => {
  try {
    const ticket = await Ticket.findOne({
      token: req.params.token.toUpperCase()
    });
    if (!ticket) return res.status(404).json({ message: "Token not found." });

    const ahead = await Ticket.countDocuments({
      businessType: ticket.businessType,
      status: "Waiting",
      createdAt: { $lt: ticket.createdAt }
    });

    res.json({ ...ticket.toObject(), peopleAhead: ticket.status === "Waiting" ? ahead : 0 });
  } catch (error) {
    res.status(500).json({ message: "Could not find token." });
  }
});

// Admin queue
app.get("/api/tickets", async (req, res) => {
  try {
    const filter = {};
    if (req.query.businessType) filter.businessType = req.query.businessType;
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: "Could not load queue." });
  }
});

// Admin updates status
app.patch("/api/tickets/:id/status", async (req, res) => {
  try {
    const allowed = ["Waiting", "Serving", "Completed"];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid status." });
    }
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!ticket) return res.status(404).json({ message: "Ticket not found." });
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: "Could not update status." });
  }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
    app.listen(PORT, () => console.log(`WAIT ZERO API running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
