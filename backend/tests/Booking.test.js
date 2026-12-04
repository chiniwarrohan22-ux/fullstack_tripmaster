import assert from "node:assert/strict";
import { describe, it } from "node:test";
import Booking from "../models/Booking.js";

const validBooking = () => ({
  customerName: "Taylor Guest",
  email: " TRIP@EXAMPLE.COM ",
  destination: "Rome",
  travellers: 2,
  travelDate: "2027-01-15",
  packagePrice: 1200,
});

describe("Booking model", () => {
  it("normalizes the email and defaults the booking date", async () => {
    const booking = new Booking(validBooking());
    const beforeValidation = Date.now();

    await booking.validate();

    assert.equal(booking.email, "trip@example.com");
    assert.ok(booking.bookingDate instanceof Date);
    assert.ok(booking.bookingDate.getTime() >= beforeValidation);
  });

  it("rejects fractional travellers, invalid email, and negative price", async () => {
    await assert.rejects(
      new Booking({ ...validBooking(), travellers: 1.5 }).validate(),
      (error) => Boolean(error.errors.travellers),
    );
    await assert.rejects(
      new Booking({ ...validBooking(), email: "not-an-email" }).validate(),
      (error) => Boolean(error.errors.email),
    );
    await assert.rejects(
      new Booking({ ...validBooking(), packagePrice: -1 }).validate(),
      (error) => Boolean(error.errors.packagePrice),
    );
  });
});
