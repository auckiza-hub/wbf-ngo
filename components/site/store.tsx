"use client";
import { useState, useEffect, type PointerEvent } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  X,
  Search,
  ArrowUpRight,
  Heart,
  UserRound,
  ArrowRight,
  ArrowLeft,
  HandHeart,
  Truck,
  ShieldCheck,
  Zap,
  Gem,
  Flower2,
  Shirt,
} from "@/components/icons";
import { useSite } from "./context";
import { Empty } from "./shared";
import { WbfLogo } from "./brand-logos";
import { money, type Entry } from "@/lib/content";
import { productImages } from "@/lib/product-images";
import { lockPageScroll } from "@/lib/scroll-lock";
import { StoreCheckout, StoreOrder } from "./store-checkout";
const price = (p: Entry) =>
  p.data.salePrice && new Date(p.data.saleUntil).getTime() > Date.now()
    ? p.data.salePrice
    : p.data.price;
function category(p: Entry) {
  if (/bag|purse|tote|clutch|pouch/i.test(p.title)) return "Bags & accessories";
  if (/neck|earring|jewel|bracelet|bead|pendant/i.test(p.title))
    return "Jewellery";
  if (/crochet|knit|wool/i.test(p.title)) return "Crochet";
  if (/shirt|dress|scarf|wear|clothing/i.test(p.title)) return "Clothing";
  return p.category || "Handcrafted";
}
function ProductArt({ product, size = 60 }: { product: Entry; size?: number }) {
  const image = productImages(product)[0];
  const Icon =
    category(product) === "Jewellery"
      ? Gem
      : category(product) === "Bags & accessories"
        ? ShoppingBag
        : category(product) === "Clothing"
          ? Shirt
          : Flower2;
  return image ? (
    <img src={image} alt={product.title} loading="lazy" decoding="async" />
  ) : (
    <>
      <Icon size={size} strokeWidth={1} aria-hidden="true" />
      <span>Product photo coming soon</span>
    </>
  );
}
function ProductGallery({ product }: { product: Entry }) {
  const images = productImages(product);
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const active = Math.min(selected, Math.max(0, images.length - 1));
  function followPointer(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse") return;
    const frame = event.currentTarget;
    const bounds = frame.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    frame.style.setProperty("--zoom-x", `${x}%`);
    frame.style.setProperty("--zoom-y", `${y}%`);
  }
  return (
    <div className="shop-product-gallery" aria-label="Product photos">
      {images.length ? (
        <button
          type="button"
          className="product-placeholder shop-product-zoom"
          aria-label={`Zoom ${product.title} photo ${active + 1}`}
          aria-pressed={zoomed}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
              followPointer(event);
              setZoomed(true);
            }
          }}
          onPointerMove={followPointer}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") setZoomed(false); }}
          onPointerCancel={() => setZoomed(false)}
          onBlur={() => setZoomed(false)}
          onClick={(event) => {
            if (event.detail === 0 || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
              event.currentTarget.style.setProperty("--zoom-x", "50%");
              event.currentTarget.style.setProperty("--zoom-y", "50%");
              setZoomed((value) => !value);
            }
          }}
          onKeyDown={(event) => { if (event.key === "Escape") setZoomed(false); }}
        >
          <img src={images[active]} alt={`${product.title} — photo ${active + 1} of ${images.length}`} draggable={false} />
          <span className="shop-zoom-hint" aria-hidden="true"><Search size={14} />{zoomed ? "Zoomed · 2×" : <><span className="shop-zoom-hover-hint">Hover to zoom</span><span className="shop-zoom-tap-hint">Tap to zoom</span></>}</span>
        </button>
      ) : <div className="product-placeholder"><ProductArt product={product} size={110} /></div>}
      {images.length > 1 && <div className="shop-product-thumbnails" role="group" aria-label="Choose a product photo">
        {images.map((image, index) => <button key={image} type="button" aria-label={`View photo ${index + 1} of ${product.title}`} aria-pressed={index === active} onClick={() => { setSelected(index); setZoomed(false); }}><img src={image} alt="" /></button>)}
      </div>}
    </div>
  );
}
export function Store({ slug }: { slug?: string }) {
  const { content, user } = useSite();
  const products = content.filter((p) => p.kind === "product"),
    product = products.find((p) => p.slug === slug);
  const [q, setQ] = useState(""),
    [sort, setSort] = useState("name"),
    [selectedCategory, setSelectedCategory] = useState("All"),
    [favorites, setFavorites] = useState<string[]>([]),
    [favoritesOnly, setFavoritesOnly] = useState(false),
    [cart, setCart] = useState<Record<string, number>>({}),
    [show, setShow] = useState(false),
    [page, setPage] = useState(1),
    [ready, setReady] = useState(false),
    [checkoutView, setCheckoutView] = useState(false),
    [orderId, setOrderId] = useState<string | null>(null),
    [buyNowItems, setBuyNowItems] = useState<Record<string, number> | null>(
      null,
    ),
    [quantity, setQuantity] = useState(1);
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("wbf-cart") || "{}"));
    } catch {}
    try {
      const saved = JSON.parse(localStorage.getItem("wbf-favorites") || "[]");
      if (Array.isArray(saved))
        setFavorites(saved.filter((id) => typeof id === "string"));
    } catch {}
    setFavoritesOnly(new URLSearchParams(location.search).get("saved") === "1");
    const params = new URLSearchParams(location.search);
    setQ(params.get("q") || "");
    setOrderId(params.get("order"));
    setCheckoutView(params.get("checkout") === "1");
    setShow(params.get("bag") === "1");
    if (params.get("buy") === "1") {
      try {
        setBuyNowItems(JSON.parse(localStorage.getItem("wbf-buy-now") || "{}"));
      } catch {}
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("wbf-cart", JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (!show) return;
    const unlock = lockPageScroll();
    return () => {
      unlock();
      document.querySelector<HTMLButtonElement>(".shop-bag-button")?.focus();
    };
  }, [show]);
  useEffect(() => {
    if (ready) localStorage.setItem("wbf-favorites", JSON.stringify(favorites));
  }, [favorites, ready]);
  const toggleFavorite = (id: string) =>
    setFavorites((old) =>
      old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
    );
  const categories = ["All", ...new Set(products.map(category))];
  const categoryCards = categories.filter((c) => c !== "All").slice(0, 6).map((name) => ({
    name,
    product: products.find((p) => category(p) === name)!,
    count: products.filter((p) => category(p) === name).length,
  }));
  function chooseCategory(name: string) {
    setSelectedCategory(name);
    setQ("");
    setFavoritesOnly(false);
    setPage(1);
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
  }
  const bagCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const update = (id: string, delta: number) =>
    setCart((old) => {
      const c = { ...old };
      c[id] = Math.max(
        0,
        Math.min(
          20,
          products.find((p) => p.id === id)?.data.stock ?? 20,
          (c[id] || 0) + delta,
        ),
      );
      if (!c[id]) delete c[id];
      return c;
    });
  const cartItems = products.filter((p) => cart[p.id] > 0);
  const total = cartItems.reduce((s, p) => s + price(p) * cart[p.id], 0);
  const filtered = products
    .filter(
      (p) =>
        p.title.toLowerCase().includes(q.toLowerCase()) &&
        (selectedCategory === "All" || category(p) === selectedCategory) &&
        (!favoritesOnly || favorites.includes(p.id)),
    )
    .sort((a, b) =>
      sort === "low"
        ? price(a) - price(b)
        : sort === "high"
          ? price(b) - price(a)
          : a.title.localeCompare(b.title),
    );
  function buyNow() {
    if (!product) return;
    localStorage.setItem(
      "wbf-buy-now",
      JSON.stringify({ [product.id]: quantity }),
    );
    location.assign("/store/?checkout=1&buy=1");
  }
  return (
    <>
      <div className="shop-header-wrap">
      <header className="shop-header shop-width">
        <a className="shop-brand" href="/store/" aria-label="WBF E-Store home">
          <WbfLogo size={42} />
          <span>
            WBF Store<span>WELL BEING FOUNDATION</span>
          </span>
        </a>
        <form className="shop-header-search" role="search" onSubmit={(event) => {
          event.preventDefault();
          if (slug || checkoutView || orderId) location.assign(`/store/?q=${encodeURIComponent(q)}#collection`);
          else { setSelectedCategory("All"); setFavoritesOnly(false); setPage(1); document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }); }
        }}>
          <input aria-label="Search the store" placeholder="Search for something special" value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} />
          <button aria-label="Submit product search"><Search size={17} /></button>
        </form>
        <div className="shop-header-actions">
          <button
            aria-label="Show saved products"
            aria-pressed={favoritesOnly}
            onClick={() => {
              setFavoritesOnly(!favoritesOnly);
              setPage(1);
              if (slug || checkoutView)
                location.assign("/store/?saved=1#collection");
              else
                document
                  .getElementById("collection")
                  ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <Heart size={22} fill={favoritesOnly ? "currentColor" : "none"} />
            <span className="shop-action-label">Loved</span>
          </button>
          <a
            href={user ? "/user/" : "/login/?next=/store/"}
            aria-label={user ? "My account" : "Sign in to your account"}
          >
            <UserRound size={18} /><span className="shop-action-label">{user ? "Account" : "Login / Signup"}</span>
          </a>
          <button
            className="shop-bag-button"
            onClick={() =>
              checkoutView ? location.assign("/store/?bag=1") : setShow(true)
            }
            aria-label={`Shopping bag, ${bagCount} items`}
          >
            <ShoppingBag size={20} /><span className="shop-action-label">Cart</span>
            <span className="shop-bag-count">{bagCount}</span>
          </button>
        </div>
      </header>
      <div className="shop-nav-row shop-width">
        <nav aria-label="Store navigation"><a href="/store/">Shop</a><a href="/store/#categories">Categories</a><a href="/store/#collection">Our collection</a><a href="/about/">About WBF <ArrowUpRight size={13} /></a></nav>
        <nav aria-label="Store help"><a href="/privacy/">Policy</a><a href="/contact/">Help & support <ArrowUpRight size={13} /></a></nav>
      </div>
      </div>
      {orderId ? (
        <StoreOrder id={orderId} />
      ) : checkoutView ? (
        ready && (
          <StoreCheckout
            onComplete={() =>
              setCart(JSON.parse(localStorage.getItem("wbf-cart") || "{}"))
            }
            buyNow={buyNowItems !== null}
            items={products
              .filter((product) => (buyNowItems || cart)[product.id] > 0)
              .map((product) => ({
                product,
                quantity: (buyNowItems || cart)[product.id],
                price: price(product),
              }))}
          />
        )
      ) : (
        <>
          {!slug && (
            <>
              <section className="shop-supplied-banner shop-width" aria-labelledby="shop-banner-heading">
                <div className="shop-banner-artwork">
                  <img src="/images/store-handprinted-clean.png" alt="WBF E-Store handprinted collection, featuring floral apparel and a matching tote bag." width={1604} height={981} fetchPriority="high" />
                  <span className="shop-banner-label">Handprinted products</span>
                </div>
                <div className="shop-banner-copy">
                  <p className="shop-banner-eyebrow">WBF E-STORE <span>Handcrafted with care</span></p>
                  <h1 id="shop-banner-heading">Every piece.<br /><em>A personal<br /> touch.</em></h1>
                  <p className="shop-banner-description">Explore handprinted clothing, home décor and accessories, thoughtfully crafted by skilled artisans.</p>
                  <div className="shop-banner-actions">
                    <a href="#collection" className="shop-banner-cta">Shop the collection <span><ArrowRight size={19} aria-hidden="true" /></span></a>
                    <a href="#categories" className="shop-banner-secondary">Explore categories <ArrowUpRight size={16} aria-hidden="true" /></a>
                  </div>
                  <p className="shop-banner-details">Clothing <span aria-hidden="true">·</span> Home décor <span aria-hidden="true">·</span> Accessories</p>
                </div>
              </section>
              <section className="shop-category-section shop-width" id="categories" aria-labelledby="category-title">
                <div className="shop-section-title"><h2 id="category-title">Popular Categories</h2><button className="shop-dark-link" onClick={() => chooseCategory("All")}>Show all <ArrowUpRight size={16} /></button></div>
                <div className="shop-category-grid">{categoryCards.map((item) => <button key={item.name} className="shop-category-card" onClick={() => chooseCategory(item.name)}><span className="shop-category-photo"><ProductArt product={item.product} /></span><strong>{item.name}</strong><span>{item.count} pieces <ArrowUpRight size={15} /></span></button>)}</div>
              </section>
              <section className="shop-discover shop-width" aria-labelledby="discover-title">
                <div><p className="shop-kicker">THOUGHTFULLY MADE. JOYFULLY CHOSEN.</p><h2 id="discover-title">A little handmade.<br />A whole lot of heart.</h2><p>Find your next favourite. From bags to jewellery, make room for pieces with personality.</p><a className="shop-dark-link" href="#collection">Find your favourite <ArrowUpRight size={17} /></a></div>
                <img src="/images/store-collection-hero.png" alt="Illustration of a woman carrying a handmade tote bag" loading="lazy" />
              </section>
            </>
          )}
          <section
            className="shop-catalog shop-width"
            id="collection"
            aria-label="Product collection"
          >
            {slug && (
              <nav className="shop-breadcrumbs" aria-label="Breadcrumb">
                <a href="/store/">E-Store</a>
                <span>/</span>
                <span aria-current="page">
                  {product?.title || "Product not found"}
                </span>
              </nav>
            )}
            {slug && !product ? (
              <Empty
                title="This piece is unavailable"
                text="Explore the collection to find something else you love."
                href="/store/"
                label="Back to collection"
              />
            ) : product ? (
              <div className="product-detail">
                <ProductGallery key={product.id} product={product} />
                <div>
                  <p className="eyebrow">{product.category}</p>
                  <h1>{product.title}</h1>
                  <strong className="product-price">
                    {money(price(product))}
                  </strong>
                  <p>{product.summary}</p>
                  <p>{product.body}</p>
                  <p className="shop-stock-status">
                    {product.data.stock === 0
                      ? "Currently out of stock"
                      : "Available to order"}
                  </p>
                  <label className="shop-product-quantity">
                    Quantity{" "}
                    <select
                      aria-label="Product quantity"
                      value={quantity}
                      onChange={(event) =>
                        setQuantity(Number(event.target.value))
                      }
                    >
                      {Array.from(
                        {
                          length: Math.max(
                            1,
                            Math.min(20, product.data.stock ?? 20),
                          ),
                        },
                        (_, index) => (
                          <option key={index} value={index + 1}>
                            {index + 1}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                  <div className="shop-product-actions">
                    <button
                      className="button"
                      disabled={!ready || product.data.stock === 0}
                      onClick={() => {
                        update(product.id, quantity);
                        setShow(true);
                      }}
                    >
                      {product.data.stock === 0 ? "Out of stock" : "Add to bag"}{" "}
                      <Plus size={18} />
                    </button>
                    <button
                      className="button shop-buy-now"
                      disabled={!ready || product.data.stock === 0}
                      onClick={buyNow}
                    >
                      <Zap size={18} />
                      Buy now
                    </button>
                  </div>
                  <div className="shop-product-benefits">
                    <span>
                      <ShieldCheck size={18} />
                      Secure online payment
                    </span>
                    <span>
                      <Truck size={18} />
                      Delivery to your address
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="shop-collection-heading">
                  <div>
                    <p className="shop-kicker">THE WBF COLLECTION</p>
                    <h2>
                      {favoritesOnly ? "Your saved pieces" : "Handpicked for you"}
                    </h2>
                    <p>
                      Little details. Thoughtful gifts. Everyday favourites.
                    </p>
                  </div>
                  <button
                    className="shop-text-link"
                    onClick={() => {
                      setQ("");
                      setSelectedCategory("All");
                      setFavoritesOnly(false);
                      setPage(1);
                    }}
                  >
                    View all <ArrowUpRight size={17} />
                  </button>
                </div>
                <div className="shop-collection-controls">
                <div className="shop-filter-row">
                <div
                  className="shop-categories"
                  aria-label="Product categories"
                >
                  {categories.map((c) => (
                    <button
                      key={c}
                      aria-pressed={selectedCategory === c}
                      onClick={() => {
                        setSelectedCategory(c);
                        setPage(1);
                      }}
                    >
                      {c}
                      <span className="shop-category-count" aria-hidden="true">
                        {c === "All" ? products.length : products.filter((p) => category(p) === c).length}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="shop-result-count" role="status">
                  <strong>{filtered.length}</strong> {filtered.length === 1 ? "piece" : "pieces"}
                  {favoritesOnly ? " saved" : " to discover"}
                </p>
                </div>
                <div className="listing-toolbar">
                  <label className="search-field">
                    <Search size={18} />
                    <input
                      placeholder="Search the collection…"
                      aria-label="Search products"
                      value={q}
                      onChange={(e) => {
                        setQ(e.target.value);
                        setPage(1);
                      }}
                    />
                  </label>
                  <label className="shop-sort-field">
                  <span>Sort by</span>
                  <select
                    aria-label="Sort products"
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="name">Name, A–Z</option>
                    <option value="low">Price, low to high</option>
                    <option value="high">Price, high to low</option>
                  </select>
                  </label>
                </div>
                </div>
                <div className="store-grid">
                  {filtered.slice((page - 1) * 15, page * 15).map((p) => (
                    <article className="product-card" key={p.id}>
                      <button
                        className="shop-save"
                        aria-label={
                          (favorites.includes(p.id) ? "Unsave " : "Save ") +
                          p.title
                        }
                        aria-pressed={favorites.includes(p.id)}
                        disabled={!ready}
                        onClick={() => toggleFavorite(p.id)}
                      >
                        <Heart
                          size={19}
                          fill={
                            favorites.includes(p.id) ? "currentColor" : "none"
                          }
                        />
                      </button>
                      <a
                        href={"/product/?slug=" + p.slug}
                        className="product-placeholder"
                      >
                        <ProductArt product={p} />
                      </a>
                      <div className="shop-product-info">
                        <p className="shop-product-category">{category(p)}</p>
                        <a href={"/product/?slug=" + p.slug}>
                          <h3>{p.title}</h3>
                        </a>
                        <div className="shop-product-price-row">
                          <strong>{money(price(p))}</strong>
                          <small aria-live="polite">{cart[p.id] > 0 ? `${cart[p.id]} in your bag` : ""}</small>
                        </div>
                        <button
                          className="shop-add"
                          disabled={!ready || p.data.stock === 0}
                          aria-label={
                            p.data.stock === 0
                              ? p.title + " is out of stock"
                              : "Add " + p.title + " to bag"
                          }
                          onClick={() => update(p.id, 1)}
                        >
                          <span>{p.data.stock === 0 ? "Out of stock" : "Add to bag"}</span>
                          {p.data.stock !== 0 && <Plus size={18} aria-hidden="true" />}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                {!filtered.length && (
                  <Empty title="No products match" text="Try another search." />
                )}
                {filtered.length > 15 && (
                  <div className="pagination">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </button>
                    <span>
                      {page} / {Math.ceil(filtered.length / 15)}
                    </span>
                    <button
                      disabled={page * 15 >= filtered.length}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
            <div className="shop-service-note">
              <Truck size={23} />
              <div>
                <strong>Find it. Bag it. Make it yours.</strong>
                <p>
                  Add your favourites to your bag or choose Buy Now. Enter your
                  delivery address and pay securely with UPI, cards or
                  netbanking.
                </p>
              </div>
            </div>
          </section>
        </>
      )}
      {!slug && !checkoutView && !orderId && (
        <section className="shop-story-tiles shop-width" aria-label="Discover more from WBF">
          <button className="shop-story-tile" onClick={() => chooseCategory("Bags & accessories")}><span>MADE TO GO<br />EVERYWHERE.</span><img src="/images/products/crystal-beaded-bag-1.webp" alt="Handmade beaded bag" loading="lazy" /><span className="shop-tile-bottom">Carry a little character.<ArrowUpRight /></span></button>
          <button className="shop-story-tile" onClick={() => chooseCategory("Crochet")}><span>LITTLE THINGS.<br />LOVELY DETAILS.</span><img src="/images/products/crochet-sunglasses-mat-1.webp" alt="Handmade crochet accessory" loading="lazy" /><span className="shop-tile-bottom">Discover the joy of crochet.<ArrowUpRight /></span></button>
          <a className="shop-story-tile" href="/about/"><span>PEOPLE.<br />PURPOSE. POSSIBILITY.</span><HandHeart className="shop-tile-heart" strokeWidth={1} /><span className="shop-tile-bottom">Meet Well Being Foundation.<ArrowUpRight /></span></a>
        </section>
      )}
      <footer className="shop-footer shop-width">
        <a className="shop-back" href="/">
          <ArrowLeft size={17} /> Back to Well Being Foundation
        </a>
        <span>WBF E-Store · Made with purpose</span>
        <nav aria-label="Store policies">
          <a href="/contact/">Contact</a>
          <a href="/privacy/">Privacy</a>
          <a href="/terms/">Terms</a>
        </nav>
      </footer>
      {show && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          onClick={() => setShow(false)}
        >
          <div className="cart-panel" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              autoFocus
              onClick={() => setShow(false)}
              aria-label="Close shopping bag"
            >
              <X />
            </button>
            <p className="eyebrow">MADE WITH PURPOSE</p>
            <h2>Your bag</h2>
            {cartItems.length ? (
              <>
                <div className="cart-items">
                  {cartItems.map((p) => (
                    <div key={p.id}>
                      <div>
                        <h3>{p.title}</h3>
                        <p>{money(price(p))}</p>
                        <button
                          className="shop-remove-item"
                          onClick={() =>
                            setCart((old) => {
                              const next = { ...old };
                              delete next[p.id];
                              return next;
                            })
                          }
                        >
                          Remove {p.title}
                        </button>
                      </div>
                      <div className="quantity">
                        <button
                          onClick={() => update(p.id, -1)}
                          aria-label={"Remove one " + p.title}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{cart[p.id]}</span>
                        <button
                          disabled={
                            cart[p.id] >= Math.min(20, p.data.stock ?? 20)
                          }
                          onClick={() => update(p.id, 1)}
                          aria-label={"Add one " + p.title}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-total">
                  <span>Total</span>
                  <strong>{money(total)}</strong>
                </div>
                <a className="button full" href="/store/?checkout=1">
                  Proceed to checkout <ArrowRight size={18} />
                </a>
                <p className="shop-cart-secure">
                  <ShieldCheck size={15} />
                  Pay securely with UPI, cards or netbanking
                </p>
              </>
            ) : (
              <Empty
                title="Your bag is waiting"
                text="Add something you love, then proceed to checkout."
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
