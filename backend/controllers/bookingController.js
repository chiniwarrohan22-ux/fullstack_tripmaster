import mongoose from "mongoose";
import Booking from "../models/Booking.js";

function getBookingInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const { destination, travellers, travelDate, packagePrice } = body;
  const isValidTravelDate =
    typeof travelDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(travelDate) &&
    Number.isFinite(Date.parse(travelDate)) &&
    new Date(travelDate).toISOString().slice(0, 10) === travelDate;

  if (
    typeof destination !== "string" ||
    destination.trim().length < 2 ||
    destination.trim().length > 100 ||
    !Number.isInteger(travellers) ||
    travellers < 1 ||
    !isValidTravelDate ||
    typeof packagePrice !== "number" ||
    !Number.isFinite(packagePrice) ||
    packagePrice < 0
  ) {
    return null;
  }

  return { destination: destination.trim(), travellers, travelDate, packagePrice };
}

export async function createBooking(req, res, next) {
  const bookingInput = getBookingInput(req.body);

  if (!bookingInput) {
    return res.status(400).json({ message: "Invalid booking details." });
  }

  try {
    const booking = await Booking.create({
      ...bookingInput,
      userId: req.user._id,
      customerName: req.user.name,
      email: req.user.email,
    });
    return res.status(201).json({ message: "Booking created successfully.", booking });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid booking details." });
    }

    return next(error);
  }
}

export async function getMyBookings(req, res) {
  const bookings = await Booking.find({ userId: req.user._id }).sort({ bookingDate: -1 });
  return res.json({ bookings });
}

export async function getBookings(req, res) {
  const bookings = await Booking.find({}).sort({ bookingDate: -1 });
  res.json({ bookings });
}

export async function getBookingById(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid booking ID." });
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: "Booking not found." });
  }
  if (req.user.role !== "admin" && String(booking.userId) !== String(req.user._id)) {
    return res.status(403).json({ message: "You cannot access another customer's booking." });
  }

  return res.json({ booking });
}

export async function deleteBooking(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid booking ID." });
  }

  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: "Booking not found." });
  }
  if (req.user.role !== "admin" && String(booking.userId) !== String(req.user._id)) {
    return res.status(403).json({ message: "You cannot cancel another customer's booking." });
  }

  return res.json({ message: "Booking deleted successfully." });
}
