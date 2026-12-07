import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import ProductGrid from "./ProductGrid";
import { useCatalog } from "../hooks/useCatalog";
import { pluralProducts } from "../lib/utils";

const SORTS = [
  ["featured", "Featured"],
  ["name", "Name A–Z"],
  ["price-asc", "Price low to high"],
  ["price-desc", "Price high to low"],
];

function matchingProducts(products, { category, search, sort }) {
  let result = [...products];
  if (category !== "all")
    result = result.filter((product) => product.category_id === category);
  const q = search.trim().toLocaleLowerCase();
  if (q) {
    result = result.filter((product) =>
      [product.name, product.short_description, product.description, product.categories?.name]
        .some((value) => String(value || "").toLocaleLowerCase().includes(q)),
    );
  }
  if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price-asc") result.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === "price-desc") result.sort((a, b) => Number(b.price) - Number(a.price));
  if (sort === "featured")
    result.sort(
      (a, b) =>
        Number(b.is_featured) - Number(a.is_featured) || a.name.localeCompare(b.name),
    );
  return result;
}

/* Catalog section shared by the Plants and Plant care pages. */
export default function Catalog({
  page,
  eyebrow,
  heading,
  allLabel,
  sortLabel,
  filterLabel,
  searchPlaceholder,
}) {
  const { status, products, categories } = useCatalog(page);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const shown = useMemo(
    () => matchingProducts(products, { category, search, sort }),
    [products, category, search, sort],
  );

  const chips = [
    { id: "all", name: allLabel },
    ...categories
      .filter((item) => products.some((product) => product.category_id === item.id))
      .map((item) => ({ id: item.id, name: item.name })),
  ];

  let statusText = "";
  let statusKind = "info";
  if (status === "loading") [statusText, statusKind] = ["Loading products…", "loading"];
  else if (status === "error")
    [statusText, statusKind] = ["The product catalog could not be loaded.", "error"];
  else if (!products.length)
    [statusText, statusKind] = ["There are no active products to show yet.", "empty"];
  else [statusText, statusKind] = [pluralProducts(shown.length), "success"];

  return (
    <section className="section wrap catalog-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{heading}</h2>
        </div>
        <label className="sort-control">
          Sort by
          <select aria-label={sortLabel} value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <nav className="filter-chips" aria-label={filterLabel}>
        {chips.map((chip) => (
          <a
            key={chip.id}
            href="#collection"
            className={category === chip.id ? "active" : ""}
            aria-pressed={category === chip.id}
            onClick={(event) => {
              event.preventDefault();
              setCategory(chip.id);
            }}
          >
            {chip.name}
          </a>
        ))}
      </nav>
      <div className="catalog-tools">
        <label className="catalog-search">
          <span className="sr-only">Search products</span>
          <Search />
          <input
            type="search"
            placeholder={searchPlaceholder}
            autoComplete="off"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <p className="catalog-status" data-state={statusKind} role="status" aria-live="polite">
          {statusText}
        </p>
      </div>
      <ProductGrid id="collection" products={shown} status={status} />
    </section>
  );
}
