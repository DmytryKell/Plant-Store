import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Catalog from "../components/Catalog";

export default function Plants() {
  return (
    <>
      <section className="catalog-hero wrap">
        <p className="eyebrow">Find a little green</p>
        <h1>
          Plants to <span>live with.</span>
        </h1>
        <p>
          From easy-going leafy friends to statement plants that fill a room. Find the one that
          feels at home with you.
        </p>
        <div className="catalog-banner">
          <img
            className="placeholder landscape"
            data-image-purpose="plants-catalog-hero"
            src="/assets/images/Plants_catalogue_hero_Image_e8dntke8dntke8dn.jpeg"
            alt="A varied collection of indoor plants"
            loading="lazy"
          />
        </div>
      </section>

      <Catalog
        page="plants"
        eyebrow="Browse the collection"
        heading={
          <>
            Meet your <span>green friends.</span>
          </>
        }
        allLabel="All plants"
        sortLabel="Sort plants"
        filterLabel="Plant categories"
        searchPlaceholder="Search plants"
      />

      <section className="section section-tint">
        <div className="wrap split-feature">
          <div>
            <img
              className="placeholder portrait"
              data-image-purpose="featured-plant"
              src="/assets/images/Plants_catalogue_featured_plant_Image_yrpsq6yrpsq6yrps.jpeg"
              alt="A sculptural potted indoor plant"
              loading="lazy"
            />
          </div>
          <div className="editorial-copy">
            <p className="eyebrow">A room to grow</p>
            <h2>
              Make a little
              <br />
              <span>space for green.</span>
            </h2>
            <p>
              Choose a plant for your light, your routine and the feeling you want to bring into a
              room. We’ll help with the rest.
            </p>
            <Link className="text-link" to="/care">
              Get plant care essentials <ArrowUpRight />
            </Link>
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="app-mini">
          <div>
            <p className="eyebrow">Coming soon</p>
            <h2>
              A little help for
              <br />
              your <span>plant life.</span>
            </h2>
            <p>Our plant care companion is on its way.</p>
            <Link className="text-link" to="/#newsletter">
              Discover the app <ArrowUpRight />
            </Link>
          </div>
          <div>
            <img
              className="placeholder app-shot"
              data-image-purpose="plants-app-promo"
              src="/assets/images/Homepage_app_main_screen_Image_x8ep88x8ep88x8ep.jpeg"
              alt="Plant care app preview"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </>
  );
}
