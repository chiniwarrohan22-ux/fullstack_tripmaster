function DestinationCard({ name, country, category, image, imageAlt }) {
  return (
    <article className="destination-card">
      <a
        className="destination-image-link"
        href="#packages"
        aria-label={`View travel packages for ${name}`}
      >
        <img src={image} alt={imageAlt} loading="lazy" />
        <span className="destination-category">{category}</span>
      </a>
      <div className="destination-card-content">
        <p className="destination-country">{country}</p>
        <div className="destination-title-row">
          <h3>{name}</h3>
          <span className="destination-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
      </div>
    </article>
  );
}

export default DestinationCard;
