import { useCallback, useEffect, useState } from "react";
import DestinationCard from "./components/DestinationCard.jsx";
import BookingForm from "./components/BookingForm.jsx";
import BookingManagement from "./components/BookingManagement.jsx";
import PackageCard from "./components/PackageCard.jsx";
import AuthPage from "./auth/AuthPage.jsx";
import { useAuth } from "./auth/AuthContext.jsx";

const destinations = [
  {
    name: "Kerala",
    country: "India",
    category: "Backwaters & tea hills",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A boat travelling through the Kerala backwaters",
  },
  {
    name: "Rajasthan",
    country: "India",
    category: "Forts & desert heritage",
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "The pink sandstone architecture of Jaipur",
  },
  {
    name: "Goa",
    country: "India",
    category: "Beaches & coastal life",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A sunny beach along the Goan coast",
  },
  {
    name: "Sikkim",
    country: "India",
    category: "Himalayan peaks & monasteries",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "A mountain lake surrounded by green Himalayan hills",
  },
  {
    name: "Andaman Islands",
    country: "India",
    category: "Island beaches & clear waters",
    image:
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Clear ocean waves along a tropical island shore",
  },
  {
    name: "Gujarat",
    country: "India",
    category: "White desert & local crafts",
    image:
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Golden desert dunes under a wide open sky",
  },
];

const travelPackages = [
  {
    name: "Kerala backwater escape",
    destination: "Kerala, India",
    days: 5,
    nights: 4,
    price: 32900,
    description: "Cruise quiet backwaters, wander tea gardens, and savour Kerala flavours.",
    highlights: ["4 nights stay", "Backwater cruise"],
  },
  {
    name: "Rajasthan royal trail",
    destination: "Rajasthan, India",
    days: 6,
    nights: 5,
    price: 45900,
    description: "Discover colourful bazaars, grand forts, and desert-side heritage.",
    highlights: ["5 nights stay", "Heritage city tour"],
    featured: true,
  },
  {
    name: "Goa coastal days",
    destination: "Goa, India",
    days: 4,
    nights: 3,
    price: 28900,
    description: "Unwind on sunny beaches, explore old quarters, and enjoy coastal cuisine.",
    highlights: ["3 nights stay", "Local sightseeing"],
  },
  {
    name: "Kerala hills and backwaters",
    destination: "Kerala, India",
    days: 7,
    nights: 6,
    price: 41900,
    description: "Pair Munnar's tea-covered hills with a relaxed houseboat stay in Alleppey.",
    highlights: ["6 nights stay", "Munnar and Alleppey"],
  },
  {
    name: "Rajasthan desert and heritage",
    destination: "Rajasthan, India",
    days: 8,
    nights: 7,
    price: 58900,
    description: "Travel through Jaipur, Jodhpur, and Jaisalmer for forts, markets, and desert sunsets.",
    highlights: ["7 nights stay", "Desert camp experience"],
  },
  {
    name: "Goa family beach retreat",
    destination: "Goa, India",
    days: 5,
    nights: 4,
    price: 36900,
    description: "Enjoy an easy-paced coastal break with beach time and relaxed local sightseeing.",
    highlights: ["4 nights stay", "Coastal sightseeing"],
  },
  {
    name: "Sikkim Himalayan discovery",
    destination: "Sikkim, India",
    days: 6,
    nights: 5,
    price: 52900,
    description: "Explore Gangtok, mountain viewpoints, and peaceful Himalayan monasteries.",
    highlights: ["5 nights stay", "Monastery and mountain tours"],
  },
  {
    name: "Andaman island and reef escape",
    destination: "Andaman and Nicobar Islands, India",
    days: 6,
    nights: 5,
    price: 69900,
    description: "Spend your days between island beaches, a ferry ride, and clear-water snorkelling spots.",
    highlights: ["5 nights stay", "Inter-island ferry"],
  },
  {
    name: "Kutch white desert journey",
    destination: "Gujarat, India",
    days: 7,
    nights: 6,
    price: 49900,
    description: "Discover Ahmedabad's heritage and Kutch's crafts, with a seasonal visit to the Rann.",
    highlights: ["6 nights stay", "Local craft and heritage tour"],
  },
];

const heroSlides = [
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Annapurna_Massif-IMG_5221-Pano.jpg/1920px-Annapurna_Massif-IMG_5221-Pano.jpg",
    alt: "Annapurna Base Camp beneath the Himalayas in Nepal",
    credit: "Photo by Bijay Chaurasia · CC BY-SA 4.0",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Annapurna_Massif-IMG_5221-Pano.jpg",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/f/f3/Dashashwamedh_Ghat_in_Varanasi.jpg",
    alt: "Dashashwamedh Ghat in Kashi (Varanasi), India",
    credit: "Photo by Maskaravivek · CC BY-SA 3.0",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Dashashwamedh_Ghat_in_Varanasi.jpg",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/3/31/Pangong_Tso%2C_Ladakh_2016_June.jpg",
    alt: "Pangong Tso lake and mountains in Ladakh, India",
    credit: "Photo by Vimal Chaunkaria · CC BY-SA 4.0",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Pangong_Tso,_Ladakh_2016_June.jpg",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/4/44/Beautiful_Sunrise_view.jpg",
    alt: "Sunrise over Kanyakumari beach in southern India",
    credit: "Photo by Elavarasi Srinivasan · CC BY-SA 4.0",
    creditUrl: "https://commons.wikimedia.org/wiki/File:Beautiful_Sunrise_view.jpg",
  },
  {
    src: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=2000&q=85",
    alt: "Pink sandstone fort architecture in Rajasthan, India",
  },
];

function App() {
  const [currentHash, setCurrentHash] = useState(window.location.hash || "#home");
  const [bookingRefreshKey, setBookingRefreshKey] = useState(0);
  const [logoutError, setLogoutError] = useState("");
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);
  const { user, isLoading, authError, logout } = useAuth();

  useEffect(() => {
    function handleHashChange() {
      setCurrentHash(window.location.hash || "#home");
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setCurrentHeroSlide((slide) => (slide + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(slideTimer);
  }, []);

  const handleAuthSuccess = useCallback(() => {
    window.location.hash = "#home";
  }, []);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
    } catch (error) {
      const message = error.response?.data?.message;
      setLogoutError(
        typeof message === "string" ? message : "Could not sign out. Please try again.",
      );
    }
  }

  if (currentHash === "#login" || currentHash === "#register") {
    return (
      <div className="auth-page-shell">
        <AuthPage
          mode={currentHash === "#register" ? "register" : "login"}
          onSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="TripMaster home">
          <span className="brand-mark" aria-hidden="true">
            T
          </span>
          <span>tripmaster</span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#home">
            Home
          </a>
          <a className="nav-link" href="#destinations">
            Destinations
          </a>
          <a className="nav-link" href="#packages">
            Packages
          </a>
          <a className="nav-link" href="#bookings">
            {user?.role === "admin" ? "Bookings admin" : "My bookings"}
          </a>
        </nav>

        <div className="header-actions">
          {user ? (
            <div className="header-account">
              <span className="header-user-name">{user.name}</span>
              <button className="header-signout" type="button" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          ) : (
            <div className="header-auth-links">
              <a href="#login">Sign in</a>
              <a href="#register">Register</a>
            </div>
          )}
          <a className="header-cta" href="#booking">
            Plan your trip
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <main>
        {(authError || logoutError) && (
          <p className="auth-session-error" role="alert">
            {authError || logoutError}
          </p>
        )}
        <section className="hero" id="home" aria-labelledby="hero-title">
          {heroSlides.map((slide, index) => (
            <img
              key={slide.src}
              className={`hero-image${index === currentHeroSlide ? " is-active" : ""}`}
              src={slide.src}
              alt={slide.alt}
              aria-hidden={index !== currentHeroSlide}
              onClick={() =>
                setCurrentHeroSlide((slideIndex) => (slideIndex + 1) % heroSlides.length)
              }
            />
          ))}
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="hero-eyebrow">
              <span className="eyebrow-line" />
              Take the scenic route
            </p>
            <h1 id="hero-title">
              <span className="hero-title-line">Find your next</span>
              <span className="hero-highlight">somewhere.</span>
            </h1>
            <p className="hero-description">
              Thoughtful escapes, unforgettable places, and all the little
              details made simple. Your next great story starts here.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#destinations">
                Explore destinations
                <span aria-hidden="true">→</span>
              </a>
              <a className="button button-quiet" href="#packages">
                See travel packages
              </a>
            </div>
            <p className="hero-footnote">
              Made for curious travellers and the memories they bring home.
            </p>
          </div>
          <div className="hero-note">
            <span className="hero-note-mark" aria-hidden="true">
              +
            </span>
            <span>
              <strong>Room for wonder</strong>
              <small>Where will you go next?</small>
            </span>
          </div>
          {heroSlides[currentHeroSlide].credit && (
            <a
              className="hero-credit"
              href={heroSlides[currentHeroSlide].creditUrl}
              target="_blank"
              rel="noreferrer"
            >
              {heroSlides[currentHeroSlide].credit}
            </a>
          )}
          <div className="hero-dots" aria-label="Choose a hero image">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                className={index === currentHeroSlide ? "is-active" : ""}
                aria-label={`Show slide ${index + 1}: ${slide.alt}`}
                aria-current={index === currentHeroSlide ? "true" : undefined}
                onClick={() => setCurrentHeroSlide(index)}
              />
            ))}
          </div>
        </section>

        <section className="intro-strip" aria-label="The TripMaster approach">
          <p className="intro-kicker">A little more wonder, a lot less planning</p>
          <p className="intro-copy">
            Discover places worth the journey, compare clear package prices,
            and keep your travel plans together in one easy place.
          </p>
        </section>

        <section className="content-section" id="destinations" aria-labelledby="destinations-title">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">Go somewhere memorable</p>
              <h2 id="destinations-title">Places with a pull</h2>
            </div>
            <p className="section-description">
              A few faraway favourites to get your imagination moving. Pick a
              place and let the good planning begin.
            </p>
          </div>
          <div className="destination-grid">
            {destinations.map((destination) => (
              <DestinationCard key={destination.name} {...destination} />
            ))}
          </div>
        </section>

        <section className="package-section" id="packages" aria-labelledby="packages-title">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">Good trips, thoughtfully put together</p>
              <h2 id="packages-title">A package for your kind of getaway</h2>
            </div>
            <p className="section-description">
              Clear sample prices per traveller, so it is easier to compare
              before you book.
            </p>
          </div>
          <div className="package-grid">
            {travelPackages.map((travelPackage) => (
              <PackageCard key={travelPackage.name} {...travelPackage} />
            ))}
          </div>
        </section>

        <BookingForm
          packages={travelPackages}
          user={user}
          isAuthLoading={isLoading}
          onBookingCreated={() => setBookingRefreshKey((current) => current + 1)}
        />
        <BookingManagement
          user={user}
          isAuthLoading={isLoading}
          refreshKey={bookingRefreshKey}
        />
      </main>
    </div>
  );
}

export default App;
