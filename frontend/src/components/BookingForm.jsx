import { useState } from "react";
import api from "../api.js";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function getLocalDate() {
  const now = new Date();
  const localTime = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localTime.toISOString().slice(0, 10);
}

function BookingForm({ packages, user, isAuthLoading, onBookingCreated }) {
  const [selectedPackageName, setSelectedPackageName] = useState("");
  const [travellerCount, setTravellerCount] = useState("1");
  const [confirmation, setConfirmation] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedPackage = packages.find(
    (travelPackage) => travelPackage.name === selectedPackageName,
  );

  if (!user) {
    return (
      <section className="booking-section" id="booking" aria-labelledby="booking-title">
        <div className="booking-intro">
          <p className="section-eyebrow">The first step to somewhere new</p>
          <h2 id="booking-title">Let&apos;s plan your getaway</h2>
          <p>
            {isAuthLoading
              ? "Checking your sign-in..."
              : "Sign in or create an account to save and manage your bookings."}
          </p>
        </div>
        {!isAuthLoading && (
          <div className="auth-required-actions">
            <a className="button button-primary" href="#login">Sign in</a>
            <a className="button button-quiet" href="#register">Create account</a>
          </div>
        )}
      </section>
    );
  }

  function clearSubmissionStatus() {
    setConfirmation(null);
    setErrorMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedPackage) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const travellers = Number(formData.get("travellers"));
    const bookingInput = {
      destination: selectedPackage.destination,
      travellers,
      travelDate: String(formData.get("travelDate")),
      packagePrice: selectedPackage.price * travellers,
    };

    setIsSubmitting(true);
    clearSubmissionStatus();

    try {
      const response = await api.post("/bookings", bookingInput);
      setConfirmation({
        ...response.data.booking,
        packageName: selectedPackage.name,
      });
      onBookingCreated();
      form.reset();
      setSelectedPackageName("");
      setTravellerCount("1");
    } catch (error) {
      const serverMessage = error.response?.data?.message;
      setErrorMessage(
        typeof serverMessage === "string"
          ? serverMessage
          : "Could not save the booking. Check that the backend and MongoDB are running.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="booking-section" id="booking" aria-labelledby="booking-title">
      <div className="booking-intro">
        <p className="section-eyebrow">The first step to somewhere new</p>
        <h2 id="booking-title">Let&apos;s plan your getaway</h2>
        <p>
          Share a few details to see a clear trip summary. You can review
          everything before a booking is sent.
        </p>
      </div>

      <div className="booking-layout">
        <form
          className="booking-form"
          onSubmit={handleSubmit}
          onChange={clearSubmissionStatus}
        >
          <div className="form-field">
            <label htmlFor="bookingCustomerName">Booking for</label>
            <input
              id="bookingCustomerName"
              type="text"
              value={user.name}
              readOnly
            />
          </div>
          <div className="form-field">
            <label htmlFor="bookingCustomerEmail">Account email</label>
            <input
              id="bookingCustomerEmail"
              type="email"
              value={user.email}
              readOnly
            />
          </div>
          <div className="form-field form-field-wide">
            <label htmlFor="packageName">Destination and package</label>
            <select
              id="packageName"
              name="packageName"
              value={selectedPackageName}
              onChange={(event) => {
                setSelectedPackageName(event.target.value);
                clearSubmissionStatus();
              }}
              required
            >
              <option value="" disabled>
                Choose a travel package
              </option>
              {packages.map((travelPackage) => (
                <option key={travelPackage.name} value={travelPackage.name}>
                  {travelPackage.name} — {travelPackage.destination}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="travelDate">Travel date</label>
            <input
              id="travelDate"
              name="travelDate"
              type="date"
              min={getLocalDate()}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="travellers">Travellers</label>
            <input
              id="travellers"
              name="travellers"
              type="number"
              min="1"
              step="1"
              value={travellerCount}
              onChange={(event) => setTravellerCount(event.target.value)}
              required
            />
          </div>
          {errorMessage && (
            <p className="booking-error" role="alert">
              {errorMessage}
            </p>
          )}
          <button className="booking-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving booking..." : "Confirm booking"}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
          <p className="booking-form-note">
            No payment is taken online. Your booking is saved to the local TripMaster database.
          </p>
        </form>

        <aside className="booking-summary" aria-live="polite">
          {confirmation ? (
            <>
              <p className="summary-eyebrow">Booking confirmed</p>
              <h3>Thanks, {confirmation.customerName}.</h3>
              <p className="summary-copy">
                Your booking for {confirmation.destination} has been saved.
              </p>
              <dl className="summary-details">
                <div>
                  <dt>Package</dt>
                  <dd>{confirmation.packageName}</dd>
                </div>
                <div>
                  <dt>Travel date</dt>
                  <dd>{String(confirmation.travelDate).slice(0, 10)}</dd>
                </div>
                <div>
                  <dt>Travellers</dt>
                  <dd>{confirmation.travellers}</dd>
                </div>
              </dl>
              <div className="summary-total">
                <span>Package total</span>
                <strong>{priceFormatter.format(confirmation.packagePrice)}</strong>
              </div>
              <p className="booking-reference">
                Booking reference: {confirmation._id}
              </p>
            </>
          ) : (
            <>
              <span className="summary-icon" aria-hidden="true">✦</span>
              <p className="summary-eyebrow">
                {errorMessage ? "Booking not saved" : "Your trip, taking shape"}
              </p>
              <h3>
                {errorMessage
                  ? "We couldn't save that booking."
                  : "A few details. A lot to look forward to."}
              </h3>
              <p className="summary-copy">
                {errorMessage
                  ? "Check the details and try again after the local API is available."
                  : "Choose a package to see its duration and price. The estimated total updates with the number of travellers."}
              </p>
              {selectedPackage && (
                <div className="selected-package">
                  <span>
                    {selectedPackage.days} days · {selectedPackage.nights} nights
                  </span>
                  <strong>
                    {priceFormatter.format(selectedPackage.price)} per traveller
                  </strong>
                  {Number(travellerCount) > 0 && (
                    <span>
                      Estimated total:{" "}
                      {priceFormatter.format(
                        selectedPackage.price * Number(travellerCount),
                      )}
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </section>
  );
}

export default BookingForm;
