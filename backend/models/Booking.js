import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    travellers: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Travellers must be a whole number.",
      },
    },
    travelDate: {
      type: Date,
      required: true,
    },
    packagePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
  },
  { collection: "bookings" },
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
