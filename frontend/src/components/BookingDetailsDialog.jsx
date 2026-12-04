import { useEffect, useRef, useState } from "react";
import { bookingPriceFormatter, formatBookingDate } from "./bookingFormatters.js";

function BookingDetailsDialog({ booking, showEmail, onClose }) {
  const dialogRef = useRef(null);
  const [pdfError, setPdfError] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  async function handleExportPdf() {
    setPdfError("");
    setIsExporting(true);
    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF();
      const details = [
        ["Booking reference", booking._id],
        ["Destination", booking.destination],
        ["Customer", booking.customerName],
      ];

      if (showEmail) {
        details.push(["Email", booking.email]);
      }

      details.push(
        ["Travel date", formatBookingDate(booking.travelDate)],
        ["Travellers", String(booking.travellers)],
        ["Booked on", formatBookingDate(booking.bookingDate)],
        [
          "Package total",
          `INR ${new Intl.NumberFormat("en-IN").format(booking.packagePrice)}`,
        ],
      );

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(18);
      pdf.text("TripMaster Booking Details", 20, 24);
      pdf.setDrawColor(210, 220, 210);
      pdf.line(20, 31, 190, 31);

      let y = 44;
      for (const [label, value] of details) {
        const valueLines = pdf.splitTextToSize(String(value), 120);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.text(`${label}:`, 20, y);
        pdf.setFont("helvetica", "normal");
        pdf.text(valueLines, 68, y);
        y += Math.max(9, valueLines.length * 6);
      }

      const fileReference = String(booking._id).replace(/[^a-z0-9-]/gi, "");
      pdf.save(`tripmaster-booking-${fileReference}.pdf`);
    } catch (error) {
      const detail = error instanceof Error ? ` ${error.message}` : "";
      setPdfError(`Could not export this booking as a PDF.${detail}`);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <dialog
      className="booking-details-dialog"
      ref={dialogRef}
      aria-labelledby="booking-details-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          dialogRef.current?.close();
        }
      }}
    >
      <div className="booking-details-sheet">
        <header className="booking-details-header">
          <div>
            <p className="booking-record-label">Travel booking</p>
            <h2 id="booking-details-title">{booking.destination}</h2>
          </div>
          <strong className="booking-record-price">
            {bookingPriceFormatter.format(booking.packagePrice)}
          </strong>
        </header>

        <dl className="booking-details-list">
          <div>
            <dt>Booking reference</dt>
            <dd>{booking._id}</dd>
          </div>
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
          <div>
            <dt>Package total</dt>
            <dd>{bookingPriceFormatter.format(booking.packagePrice)}</dd>
          </div>
        </dl>

        {pdfError && <p className="management-error" role="alert">{pdfError}</p>}

        <div className="booking-dialog-actions">
          <button
            className="booking-dialog-button"
            type="button"
            onClick={() => window.print()}
          >
            Print
          </button>
          <button
            className="booking-dialog-button booking-dialog-button-primary"
            type="button"
            onClick={handleExportPdf}
            disabled={isExporting}
          >
            {isExporting ? "Preparing PDF..." : "Download PDF"}
          </button>
          <button
            className="booking-dialog-close"
            type="button"
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default BookingDetailsDialog;
