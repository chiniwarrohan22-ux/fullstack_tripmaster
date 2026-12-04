import { useEffect, useState } from "react";
import api from "../api.js";
import BookingCard from "./BookingCard.jsx";
import BookingDetailsDialog from "./BookingDetailsDialog.jsx";

function getErrorMessage(error, fallback) {
  const message = error.response?.data?.message;
  return typeof message === "string" ? message : fallback;
}

function BookingManagement({ user, isAuthLoading, refreshKey }) {
  const [myBookings, setMyBookings] = useState(null);
  const [myBookingsLoading, setMyBookingsLoading] = useState(false);
  const [myBookingsError, setMyBookingsError] = useState("");
  const [adminBookings, setAdminBookings] = useState(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadMyBookings() {
    if (!user) {
      return;
    }

    setMyBookingsLoading(true);
    setMyBookingsError("");
    try {
      const response = await api.get("/bookings/mine");
      setMyBookings(response.data.bookings);
    } catch (error) {
      setMyBookingsError(getErrorMessage(error, "Could not load your bookings."));
    } finally {
      setMyBookingsLoading(false);
    }
  }

  useEffect(() => {
    if (!user) {
      setMyBookings(null);
      setAdminBookings(null);
      return;
    }
    loadMyBookings();
  }, [user, refreshKey]);

  async function loadAdminBookings() {
    setAdminLoading(true);
    setAdminError("");

    try {
      const response = await api.get("/bookings");
      setAdminBookings(response.data.bookings);
    } catch (error) {
      setAdminError(getErrorMessage(error, "Could not load admin bookings."));
    } finally {
      setAdminLoading(false);
    }
  }

  function handleAdminToggle(event) {
    if (event.currentTarget.open && adminBookings === null && !adminLoading) {
      loadAdminBookings();
    }
  }

  async function handleDeleteBooking(bookingId) {
    const confirmed = window.confirm(
      user.role === "admin"
        ? "Delete this booking? This action cannot be undone."
        : "Cancel this booking? This action cannot be undone.",
    );
    if (!confirmed) {
      return;
    }

    setDeletingId(bookingId);
    setDeleteError("");
    setNotice("");

    try {
      await api.delete(`/bookings/${bookingId}`);
      setMyBookings((current) =>
        current ? current.filter((booking) => booking._id !== bookingId) : current,
      );
      setAdminBookings((current) =>
        current ? current.filter((booking) => booking._id !== bookingId) : current,
      );
      setSelectedBooking((current) =>
        current?._id === bookingId ? null : current,
      );
      setNotice("Booking removed successfully.");
    } catch (error) {
      setDeleteError(
        getErrorMessage(error, "Could not remove the booking. Please try again."),
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section
      className="booking-management-section"
      id="bookings"
      aria-labelledby="my-bookings-title"
    >
      <div className="section-heading">
        <div>
          <p className="section-eyebrow">Keep your plans close</p>
          <h2 id="my-bookings-title">My bookings</h2>
        </div>
        <p className="section-description">
          Your bookings are private to your signed-in account.
        </p>
      </div>

      {isAuthLoading ? (
        <p className="booking-empty-state">Checking your sign-in...</p>
      ) : !user ? (
        <div className="auth-required-actions">
          <p>Sign in to view and manage your bookings.</p>
          <a className="button button-primary" href="#login">Sign in</a>
          <a className="button button-quiet" href="#register">Create account</a>
        </div>
      ) : (
        <>
          <div className="booking-results-toolbar">
            <p>Signed in as <strong>{user.email}</strong></p>
            <button
              className="admin-refresh-button"
              type="button"
              onClick={loadMyBookings}
              disabled={myBookingsLoading}
            >
              {myBookingsLoading ? "Loading..." : "Refresh my bookings"}
            </button>
          </div>

          {notice && <p className="booking-notice" role="status">{notice}</p>}
          {deleteError && <p className="management-error" role="alert">{deleteError}</p>}
          {myBookingsError && <p className="management-error" role="alert">{myBookingsError}</p>}

          <div className="my-bookings-results" aria-live="polite">
            {myBookingsLoading ? (
              <p className="booking-empty-state">Loading your bookings...</p>
            ) : myBookings === null ? (
              <p className="booking-empty-state">Your bookings have not loaded yet.</p>
            ) : myBookings.length === 0 ? (
              <p className="booking-empty-state">You do not have any bookings yet.</p>
            ) : (
              <div className="booking-record-grid">
                {myBookings.map((booking) => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    showEmail={false}
                    isDeleting={deletingId === booking._id}
                    onView={setSelectedBooking}
                    onDelete={handleDeleteBooking}
                  />
                ))}
              </div>
            )}
          </div>

          {user.role === "admin" && (
            <details
              className="admin-panel"
              id="admin-bookings"
              onToggle={handleAdminToggle}
            >
              <summary className="admin-panel-summary">
                <span>
                  <span className="section-eyebrow">Administrator</span>
                  <strong>Manage all bookings</strong>
                </span>
                <span className="admin-booking-count">
                  {adminLoading
                    ? "Loading..."
                    : adminBookings === null
                      ? "Expand to load count"
                      : `${adminBookings.length} total`}
                  <span className="admin-panel-chevron" aria-hidden="true">+</span>
                </span>
              </summary>
              <div className="admin-panel-content">
                <div className="admin-panel-toolbar">
                  <p>Administrator access is required to view or delete all bookings.</p>
                  <button
                    className="admin-refresh-button"
                    type="button"
                    onClick={loadAdminBookings}
                    disabled={adminLoading}
                  >
                    {adminLoading
                      ? "Loading..."
                      : adminBookings === null
                        ? "Load bookings"
                        : "Refresh"}
                  </button>
                </div>
                {adminError && <p className="management-error" role="alert">{adminError}</p>}
                {adminLoading ? (
                  <p className="booking-empty-state">Loading all bookings...</p>
                ) : adminBookings === null ? (
                  <p className="booking-empty-state">
                    Expand this panel or choose Load bookings to view the total and records.
                  </p>
                ) : adminBookings.length === 0 ? (
                  <p className="booking-empty-state">There are no bookings yet.</p>
                ) : (
                  <div className="booking-record-grid">
                    {adminBookings.map((booking) => (
                      <BookingCard
                        key={booking._id}
                        booking={booking}
                        showEmail
                        isDeleting={deletingId === booking._id}
                        onView={setSelectedBooking}
                        onDelete={handleDeleteBooking}
                      />
                    ))}
                  </div>
                )}
              </div>
            </details>
          )}
        </>
      )}
      {selectedBooking && (
        <BookingDetailsDialog
          booking={selectedBooking}
          showEmail={user.role === "admin"}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </section>
  );
}

export default BookingManagement;
