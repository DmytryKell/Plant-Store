import { ArrowUpRight, Check, Droplets, Flower2, Shovel, SprayCan } from "lucide-react";
import Catalog from "../components/Catalog";

const RHYTHM = [
  [Droplets, "Watering cans"],
  [SprayCan, "Plant sprayers"],
  [Shovel, "Shovels & trowels"],
  [Flower2, "Pots & planters"],
];

export default function Care() {
  return (
    <>
      <section className="catalog-hero wrap">
        <p className="eyebrow">Everything plants need</p>
        <h1>
          Care for your
          <br />
          <span>green things.</span>
        </h1>
        <p>
          Soil, nourishment and useful little tools — thoughtful essentials for every stage of
          growing.
        </p>
        <div className="catalog-banner">
          <img
            className="placeholder landscape"
            data-image-purpose="care-catalog-hero"
            src="/assets/images/Plant_care_hero_Image_i56qpli56qpli56q.jpeg"
            alt="Planters, soil and plant care accessories"
            loading="lazy"
          />
        </div>
      </section>

      <Catalog
        page="care"
        eyebrow="The everyday essentials"
        heading={
          <>
            Care made <span>considered.</span>
          </>
        }
        allLabel="All care"
        sortLabel="Sort care products"
        filterLabel="Plant care categories"
        searchPlaceholder="Search plant care"
      />

      <section className="section section-tint">
        <div className="wrap split-feature">
          <div className="editorial-copy">
            <p className="eyebrow">Start from the ground up</p>
            <h2>
              The right soil
              <br />
              makes <span>room to grow.</span>
            </h2>
            <p>
              Healthy roots begin with the right mix. Pair a well-draining substrate with
              thoughtful feeding to support the plants you love through every season.
            </p>
            <ul className="check-list">
              <li><Check /> Choose a mix for your plant type</li>
              <li><Check /> Let roots breathe and water drain</li>
              <li><Check /> Feed gently as growth returns</li>
            </ul>
            <a className="text-link" href="#collection">
              Find care essentials <ArrowUpRight />
            </a>
          </div>
          <div>
            <img
              className="placeholder portrait"
              data-image-purpose="soil-and-fertilizer-guide"
              src="/assets/images/Plant_care_soil_and_nourishment_Image_lfcnvslfcnvslfcn.jpeg"
              alt="Potting mix, roots and plant food"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="category-shelf">
          <p className="eyebrow">Small tools, satisfying rituals</p>
          <h2>
            Find your <span>care rhythm.</span>
          </h2>
          <div className="category-links">
            {RHYTHM.map(([Icon, label]) => (
              <a href="#collection" key={label}>
                <Icon />
                <span>{label}</span>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
