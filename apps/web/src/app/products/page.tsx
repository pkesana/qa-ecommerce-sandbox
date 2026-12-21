"use client";

import Link from "next/link";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";

interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  priceCents: number;
  stock: number;
  emoji: string;
}

const CATEGORIES = ["All", "Electronics", "Lifestyle", "Workspace"];

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(200);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState("featured");
  const [engravingFileName, setEngravingFileName] = useState<string>("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category !== "All") params.set("category", category);
      params.set("maxPrice", String(maxPrice));
      if (inStockOnly) params.set("inStock", "true");
      params.set("sort", sort);

      const res = await fetch(`/api/products?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      setProducts(data.products ?? []);
    } finally {
      setLoading(false);
    }
  }, [search, category, maxPrice, inStockOnly, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setEngravingFileName(file ? file.name : "");
  }

  async function handleAddToCart(product: Product) {
    setAddingId(product.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1,
          engravingFile: engravingFileName || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error ?? "Unable to add item to cart.");
        return;
      }
      setFeedback(`Added "${product.name}" to cart.`);
      window.dispatchEvent(new Event("qa-cart-updated"));
    } finally {
      setAddingId(null);
    }
  }

  function handleResetFilters() {
    setSearch("");
    setCategory("All");
    setMaxPrice(200);
    setInStockOnly(false);
    setSort("featured");
    setEngravingFileName("");
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">
            Filter, sort, attach an engraving design file, and add items to your
            cart.
          </p>
        </div>
        <Link
          href="/cart"
          className="btn btn-primary"
          data-testid="products-view-cart-link"
        >
          Go to Cart
        </Link>
      </div>

      <section className="card mb-2" aria-label="Product filters">
        <div className="grid-2">
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="product-search" className="label">
              Search Products
            </label>
            <input
              id="product-search"
              type="search"
              className="input"
              placeholder="Search by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="products-search-input"
            />
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="product-category" className="label">
              Category
            </label>
            <select
              id="product-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              data-testid="products-category-select"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2 mt-2">
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="product-price-range" className="label">
              Max Price:{" "}
              <span data-testid="products-price-value">${maxPrice}</span>
            </label>
            <input
              id="product-price-range"
              type="range"
              min={10}
              max={200}
              step={5}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              data-testid="products-price-slider"
            />
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="engraving-upload" className="label">
              Custom Engraving File (Optional)
            </label>
            <input
              id="engraving-upload"
              type="file"
              className="input"
              accept=".png,.jpg,.jpeg,.svg,.pdf,.txt"
              onChange={handleFileChange}
              data-testid="products-engraving-file-input"
            />
            {engravingFileName && (
              <span
                className="muted"
                style={{ fontSize: "0.82rem" }}
                data-testid="products-engraving-filename"
              >
                Selected file: {engravingFileName}
              </span>
            )}
          </div>
        </div>

        <div className="row-between mt-2">
          <div className="row" style={{ gap: "1rem" }}>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                data-testid="products-instock-checkbox"
              />
              <span>In stock only</span>
            </label>

            <div className="row" role="radiogroup" aria-label="Sort products">
              <span className="label">Sort:</span>
              {SORT_OPTIONS.map((opt) => (
                <label key={opt.value} className="radio-row">
                  <input
                    type="radio"
                    name="sort"
                    value={opt.value}
                    checked={sort === opt.value}
                    onChange={() => setSort(opt.value)}
                    data-testid={`products-sort-${opt.value}-radio`}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm"
            onClick={handleResetFilters}
            data-testid="products-reset-filters-button"
          >
            Reset Filters
          </button>
        </div>
      </section>

      {feedback && (
        <div className="alert alert-success" data-testid="products-feedback-banner">
          {feedback}
        </div>
      )}

      {loading ? (
        <p className="muted" data-testid="products-loading">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <div className="card" data-testid="products-empty-state">
          <p className="muted">No products match your current filters.</p>
        </div>
      ) : (
        <div className="grid-3" data-testid="products-grid">
          {products.map((product) => (
            <article
              key={product.id}
              className="card"
              data-testid={`product-card-${product.slug}`}
              style={{ display: "flex", flexDirection: "column" }}
            >
              <div className="product-emoji" aria-hidden="true">
                {product.emoji}
              </div>

              <div className="row-between mb-1">
                <span className="badge badge-neutral">{product.category}</span>
                {product.stock > 0 ? (
                  <span className="badge badge-success">
                    {product.stock} in stock
                  </span>
                ) : (
                  <span className="badge badge-danger">Out of stock</span>
                )}
              </div>

              <h2 style={{ fontSize: "1.05rem", fontWeight: 600 }}>
                {product.name}
              </h2>
              <p
                className="muted mt-1"
                style={{ fontSize: "0.86rem", flex: 1 }}
              >
                {product.description}
              </p>

              <div className="row-between mt-2">
                <span className="product-price">
                  {formatPrice(product.priceCents)}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={product.stock <= 0 || addingId === product.id}
                  onClick={() => handleAddToCart(product)}
                  data-testid={`product-add-${product.slug}-button`}
                >
                  {addingId === product.id
                    ? "Adding..."
                    : product.stock <= 0
                      ? "Sold Out"
                      : "Add to Cart"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
