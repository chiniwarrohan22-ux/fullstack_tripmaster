import { bookingPriceFormatter, formatBookingDate } from "./bookingFormatters.js";

function BookingCard({ booking, showEmail, isDeleting, onView, onDelete }) {
  return (
    <article className="booking-record">
      <div className="booking-record-heading">
        <div>
          <p className="booking-record-label">Travel booking</p>
          <h3>{booking.destination}</h3>
        </div>
        <span className="booking-record-price">
          {bookingPriceFormatter.format(booking.packagePrice)}
        </span>
      </div>
      <dl className="booking-record-details">
        <div>
          <dt>Customer</dt>
          <dd>{booking.customerName}</dd>
        </div>
        {showEmail && (
          <div>
            <dt>Email</dt>
            <dd>{booking.email}</dd>
          </div>
        )}
        <div>
          <dt>Travel date</dt>
          <dd>{formatBookingDate(booking.travelDate)}</dd>
        </div>
        <div>
          <dt>Travellers</dt>
          <dd>{booking.travellers}</dd>
        </div>
        <div>
          <dt>Booked on</dt>
          <dd>{formatBookingDate(booking.bookingDate)}</dd>
        </div>
      </dl>
      <div className="booking-record-footer">
        <span className="booking-record-id">Ref: {booking._id}</span>
        <div className="booking-record-actions">
          <button
            className="booking-view-button"
            type="button"
            onClick={() => onView(booking)}
          >
            View booking
          </button>
          <button
            className="booking-delete-button"
            type="button"
            onClick={() => onDelete(booking._id)}
            disabled={isDeleting}
          >
            {isDeleting ? "Removing..." : showEmail ? "Delete booking" : "Cancel booking"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default BookingCard;
