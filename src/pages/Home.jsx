import { Link } from "react-router-dom";
import {
  Armchair,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Droplets,
  HeartHandshake,
  House,
  MoveDiagonal,
  Search,
  Sun,
  TrendingUp,
  UserRound,
} from "lucide-react";
import ProductGrid from "../components/ProductGrid";
import { useCatalog } from "../hooks/useCatalog";

const FINDER = [
  [Sun, "Light", "Bright, gentle or low"],
  [MoveDiagonal, "Space", "Small shelves to big corners"],
  [Clock3, "Care", "Easy-going to hands-on"],
  [Armchair, "Room", "Find the right feeling"],
];

export default function Home() {
  const { status, products } = useCatalog("home");

  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy reveal">
          <p className="eyebrow">A little more nature, every day</p>
          <h1>
            Bring <span>GREEN</span> to<br className="desktop-only" />
            your home and
            <br />
            make you feel <span>BETTER</span>
          </h1>
          <p className="hero-intro">
            Bring more nature into your everyday life. Discover beautiful indoor plants and
            everything you need to help them grow and thrive.
          </p>
          <div className="stats">
            <div>
              <strong>Thoughtfully</strong><i></i><small>selected plants</small>
            </div>
            <div>
              <strong>All the way</strong><i></i><small>from soil to sprayer</small>
            </div>
            <div>
              <strong>Growing</strong><i></i><small>with your community</small>
            </div>
          </div>
          <Link className="button button-primary" to="/plants">
            Find your plant <ArrowUpRight />
          </Link>
        </div>
        <div className="hero-art reveal">
          <div className="placeholder landscape hero-image" data-image-purpose="homepage-hero">
            <img
              className="homepage-photo hero-photo"
              src="/assets/images/pexels-gezerasph-23910315.jpg"
              alt="Leafy indoor plants gathered around a bright living room"
              fetchPriority="high"
            />
          </div>
          <div className="round-type" aria-label="Grow a little every day">
            <svg viewBox="0 0 120 120">
              <defs>
                <path
                  id="circlePath"
                  d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
                />
              </defs>
              <text>
                <textPath href="#circlePath">GROW A LITTLE · GROW A LITTLE ·</textPath>
              </text>
            </svg>
            <span>✳</span>
          </div>
        </div>
      </section>

      <section className="wrap feature-strip" aria-label="What you will find">
        <article className="feature-card">
          <span className="feature-symbol"><House /></span>
          <p>
            <b>Plants for every home.</b>
            <br />
            Find a green friend for your space.
          </p>
          <ArrowUpRight />
        </article>
        <article className="feature-card">
          <span className="feature-symbol">
            <img
              className="feature-photo"
              src="/assets/images/pexels-thirdman-7655610.jpg"
              data-image-purpose="homepage-care-feature"
              alt="Gardening hands preparing a plant"
              loading="lazy"
            />
          </span>
          <p>
            <b>Everything for healthy growth.</b>
            <br />
            Good soil, tools and thoughtful care.
          </p>
          <ArrowUpRight />
        </article>
        <article className="feature-card">
          <span className="feature-symbol"><HeartHandshake /></span>
          <p>
            <b>Easy plant care.</b>
            <br />
            Simple guidance for greener days.
          </p>
          <ArrowUpRight />
        </article>
      </section>

      <section className="section wrap editorial intro-grid">
        <div className="editorial-copy">
          <p className="eyebrow">Rooted in the everyday</p>
          <h2>
            A softer kind
            <br />
            of <span>green living.</span>
          </h2>
          <p>
            We believe plants make a house feel more like home. We make it easy to discover the
            right plant, the right pot and the small rituals that help everything flourish.
          </p>
          <Link className="text-link" to="/about">
            Get to know us <ArrowUpRight />
          </Link>
        </div>
        <div>
          <div className="placeholder landscape intro-image" data-image-purpose="brand-introduction">
            <img
              className="homepage-photo"
              src="/assets/images/pexels-teona-swift-6912794.jpg"
              alt="Close-up of rich green leaves in a woven planter"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Meet your new favourite</p>
              <h2>
                Plants to <span>live with.</span>
              </h2>
            </div>
            <Link className="text-link" to="/plants">
              Explore all plants <ArrowUpRight />
            </Link>
          </div>
          <ProductGrid
            className="product-grid product-grid-four"
            products={products.slice(0, 4)}
            status={status}
            emptyText="There are no active products to show yet."
          />
        </div>
      </section>

      <section className="section wrap split-feature">
        <div>
          <div className="placeholder portrait" data-image-purpose="plant-care-editorial">
            <img
              className="homepage-photo"
              src="/assets/images/pexels-gary-barnes-6231753.jpg"
              alt="Small potted plants and garden tools arranged on a work table"
              loading="lazy"
            />
          </div>
        </div>
        <div className="editorial-copy">
          <p className="eyebrow">Good things grow with care</p>
          <h2>
            Little rituals.
            <br />
            <span>Lovely results.</span>
          </h2>
          <p>
            From airy soil and nourishing feed to watering cans, sprayers and well-made tools,
            discover the essentials for happy plants.
          </p>
          <ul className="check-list">
            <li><Check /> Soil &amp; growing substrates</li>
            <li><Check /> Fertilizers &amp; plant food</li>
            <li><Check /> Watering, misting &amp; tools</li>
          </ul>
          <Link className="button button-outline" to="/care">
            Explore plant care <ArrowUpRight />
          </Link>
        </div>
      </section>

      <section className="section finder-band">
        <div className="wrap">
          <p className="eyebrow">A good match changes everything</p>
          <h2>
            Start with your <span>space.</span>
          </h2>
          <p className="section-lead">
            Think about the light, the room and the time you have. Your perfect plant is closer
            than you think.
          </p>
          <div className="finder-grid">
            {FINDER.map(([Icon, title, text]) => (
              <Link to="/plants" className="finder-card" key={title}>
                <Icon />
                <span>{title}</span>
                <small>{text}</small>
                <ArrowUpRight />
              </Link>
            ))}
          </div>
          <Link className="text-link" to="/plants">
            Browse all plants <ArrowUpRight />
          </Link>
        </div>
      </section>

      <section className="section wrap philosophy">
        <div className="philosophy-visual">
          <div className="placeholder square" data-image-purpose="plant-care-philosophy">
            <img
              className="homepage-photo"
              src="/assets/images/pexels-gary-barnes-6231836.jpg"
              alt="Plant care tools resting in a woven basket"
              loading="lazy"
            />
          </div>
          <span className="floating-note">
            <Droplets /> Care can be simple.
          </span>
        </div>
        <div className="editorial-copy">
          <p className="eyebrow">Make room to grow</p>
          <h2>
            Plant care should feel like <span>pleasure.</span>
          </h2>
          <p>
            No pressure to be perfect. Just thoughtful advice, dependable essentials and a little
            encouragement as you learn what each plant loves.
          </p>
          <Link className="text-link" to="/care">
            Our care philosophy <ArrowUpRight />
          </Link>
        </div>
      </section>

      <section className="app-section" id="app">
        <div className="wrap app-layout">
          <div className="app-copy">
            <span className="coming-pill">
              <span></span> Coming soon
            </span>
            <p className="eyebrow">A new way to grow together</p>
            <h2>
              Your plants.
              <br />
              <span>One smart way</span>
              <br />
              to care.
            </h2>
            <p>
              Meet your future plant care companion. Track your plants, build healthy routines and
              discover what each plant needs — all in one place.
            </p>
            <a className="button button-primary" href="#app">
              Discover the app <ArrowUpRight />
            </a>
            <small className="app-footnote">Our app is in development. Coming soon.</small>
          </div>
          <div className="phone-stage">
            <div className="notification-float">
              <Droplets />
              <span>
                <b>Watering day</b>
                <small>Your Monstera is ready for a drink</small>
              </span>
            </div>
            <div className="phone phone-back">
              <div className="phone-screen">
                <span className="mini-label">YOUR PLANTS</span>
                <img
                  className="phone-placeholder"
                  data-image-purpose="app-secondary-screen"
                  src="/assets/images/Homepage_app_secondary_screen_Image_qq6633qq6633qq66.jpeg"
                  alt="Plant care app plant list screen"
                  loading="lazy"
                />
                <div className="phone-lines"></div>
              </div>
            </div>
            <div className="phone phone-front">
              <div className="phone-screen">
                <span className="mini-label">GOOD MORNING</span>
                <strong>Grow at your own pace.</strong>
                <div className="phone-plant">
                  <img
                    className="placeholder app-shot"
                    data-image-purpose="app-main-screen"
                    src="/assets/images/Homepage_app_main_screen_Image_x8ep88x8ep88x8ep.jpeg"
                    alt="Plant care app home screen"
                    loading="lazy"
                  />
                </div>
                <div className="phone-bottom">
                  <House />
                  <Search />
                  <CalendarDays />
                  <UserRound />
                </div>
              </div>
            </div>
            <div className="growth-float">
              <TrendingUp />
              <span>
                <b>Growing well</b>
                <small>3 care moments this week</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="newsletter-section" id="newsletter">
        <div className="wrap newsletter">
          <div>
            <p className="eyebrow">A little green in your inbox</p>
            <h2>
              Let&apos;s grow <span>together.</span>
            </h2>
            <p>Plant notes, new arrivals and a first look at our upcoming app.</p>
          </div>
          <form className="newsletter-form" onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="newsletter-email">
              Email address
            </label>
            <input id="newsletter-email" type="email" placeholder="Your email address" />
            <button className="button button-primary" type="button">
              Keep me posted <ArrowUpRight />
            </button>
          </form>
        </div>
      </section>

      <section className="final-cta wrap">
        <p className="eyebrow">Make yourself at home</p>
        <h2>
          Bring a little <span>green</span>
          <br />
          into your everyday.
        </h2>
        <Link className="button button-light" to="/plants">
          Find your plant <ArrowUpRight />
        </Link>
      </section>
    </>
  );
}
