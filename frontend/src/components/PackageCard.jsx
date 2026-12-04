const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function PackageCard({ name, days, nights, price, description, highlights, featured }) {
  return (
    <article className={`package-card${featured ? " package-card-featured" : ""}`}>
      <div className="package-card-top">
        <span className="package-duration">
          {days} days <span aria-hidden="true">·</span> {nights} nights
        </span>
        {featured && <span className="package-badge">Guest favourite</span>}
      </div>
      <h3>{name}</h3>
      <p className="package-description">{description}</p>
      <ul className="package-highlights">
        {highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
      <div className="package-card-bottom">
        <p className="package-price">
          <strong>{priceFormatter.format(price)}</strong>
          <span>per traveller</span>
        </p>
        <a className="package-link" href="#booking">
          Choose package <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}

export default PackageCard;
