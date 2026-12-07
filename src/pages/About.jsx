import { Link } from "react-router-dom";
import { ArrowUpRight, HandHeart, Leaf, Sparkles } from "lucide-react";

const VALUES = [
  ["01", Leaf, "Thoughtful plants", "Variety and personality for every kind of home and plant parent."],
  ["02", HandHeart, "Care that feels easy", "Helpful essentials and honest guidance at every stage of growing."],
  ["03", Sparkles, "Made for living", "Beautiful, useful things that fit naturally into your everyday."],
];

export default function About() {
  return (
    <>
      <section className="page-hero wrap">
        <p className="eyebrow">A little more nature, every day</p>
        <h1>
          We believe in
          <br />
          the <span>power of plants.</span>
        </h1>
        <p>
          We bring people and plants a little closer — with thoughtful picks, practical know-how
          and the things that make care feel natural.
        </p>
        <div>
          <img
            className="placeholder landscape page-hero-image"
            data-image-purpose="about-hero"
            src="/assets/images/About_hero_Image_8cccbz8cccbz8ccc.jpeg"
            alt="Leafy plants in a welcoming home"
            loading="lazy"
          />
        </div>
      </section>

      <section className="section wrap editorial intro-grid">
        <div className="editorial-copy">
          <p className="eyebrow">Why we began</p>
          <h2>
            More than a plant.
            <br />
            <span>A feeling at home.</span>
          </h2>
          <p>
            Verdant House grew from a simple idea: living with plants should be joyful and
            approachable. A leafy corner can change the rhythm of a room, and a small care ritual
            can make an ordinary day feel brighter.
          </p>
        </div>
        <div>
          <img
            className="placeholder portrait"
            data-image-purpose="brand-story"
            src="/assets/images/About_brand_story_Image_i2yqngi2yqngi2yq.jpeg"
            alt="A plant-filled home corner"
            loading="lazy"
          />
        </div>
      </section>

      <section className="section section-tint">
        <div className="wrap split-feature">
          <div className="editorial-copy">
            <p className="eyebrow">Chosen with care</p>
            <h2>
              Good plants.
              <br />
              <span>Good beginnings.</span>
            </h2>
            <p>
              We look for character, resilience and the right plant for real homes. Our
              collection brings together leafy statement plants and easy-going favourites, with
              clear guidance to help you choose.
            </p>
            <Link className="text-link" to="/plants">
              Meet the plants <ArrowUpRight />
            </Link>
          </div>
          <div>
            <img
              className="placeholder landscape"
              data-image-purpose="plant-selection"
              src="/assets/images/About_plant_selection_Image_ohrj4eohrj4eohrj.jpeg"
              alt="Selected plants and varied leaf textures"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="section wrap values-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">What matters to us</p>
            <h2>
              Our way of <span>growing.</span>
            </h2>
          </div>
          <p className="section-lead">
            A considered collection. Useful advice. Everyday objects made to be reached for.
          </p>
        </div>
        <div className="values-grid">
          {VALUES.map(([number, Icon, title, text]) => (
            <article key={number}>
              <span>{number}</span>
              <Icon />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section wrap editorial intro-grid">
        <div>
          <img
            className="placeholder landscape"
            data-image-purpose="quality-and-care"
            src="/assets/images/About_quality_and_care_Image_qkj7bnqkj7bnqkj7.jpeg"
            alt="Foliage, planters and plant care tools"
            loading="lazy"
          />
        </div>
        <div className="editorial-copy">
          <p className="eyebrow">The details make a difference</p>
          <h2>
            Good tools for
            <br />
            <span>good growth.</span>
          </h2>
          <p>
            From soil blends to a favourite little trowel, we gather the pieces that make plant
            care practical, beautiful and easy to come back to.
          </p>
          <Link className="button button-outline" to="/care">
            Explore plant care <ArrowUpRight />
          </Link>
        </div>
      </section>

      <section className="final-cta wrap">
        <p className="eyebrow">A new leaf awaits</p>
        <h2>
          Find the plant that
          <br />
          feels like <span>you.</span>
        </h2>
        <Link className="button button-light" to="/plants">
          Explore plants <ArrowUpRight />
        </Link>
      </section>
    </>
  );
}
