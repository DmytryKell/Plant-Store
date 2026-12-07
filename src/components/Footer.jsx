import { Link } from "react-router-dom";
import { Bookmark, Camera, Globe, Smartphone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-main">
        <div className="footer-brand">
          <Link className="wordmark wordmark-light" to="/">
            <img className="brand-logo" src="/assets/icons/brand-logo.png" alt="Monsterra" />
          </Link>
          <p>Thoughtful plants and everyday essentials for greener living.</p>
          <div className="socials">
            <a href="#instagram" aria-label="Instagram"><Camera /></a>
            <a href="#pinterest" aria-label="Pinterest"><Bookmark /></a>
            <a href="#facebook" aria-label="Facebook"><Globe /></a>
          </div>
        </div>
        <div className="footer-col">
          <h3>Explore</h3>
          <Link to="/plants">Indoor plants</Link>
          <Link to="/care">Plant care</Link>
          <Link to="/about">Our story</Link>
          <Link to="/account">Your account</Link>
        </div>
        <div className="footer-col">
          <h3>Plant care</h3>
          <Link to="/care">Soil &amp; substrates</Link>
          <Link to="/care">Fertilizers</Link>
          <Link to="/care">Watering &amp; sprayers</Link>
          <Link to="/care">Tools &amp; planters</Link>
        </div>
        <div className="footer-col">
          <h3>Say hello</h3>
          <a href="mailto:hello@example.com">hello@example.com</a>
          <span>Contact details coming soon</span>
          <Link className="app-footer-link" to="/#newsletter">
            <Smartphone /> Plant care app · Coming soon
          </Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 Verdant House. All rights reserved.</span>
        <span>Made for growing days.</span>
      </div>
    </footer>
  );
}
