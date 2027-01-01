import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Instagram,
  Mail,
  Menu,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import "./styles.css";

const A = "/assets/brand/";
const API = import.meta.env.VITE_API_BASE_URL || "/api";
const PRODUCTS = [
  {
    id: "lamp-collection",
    name: "Colour Mosaic Lamp Collection",
    category: "Mosaic Lamps",
    image: "mosaic-lamp-collection.png",
    description:
      "Handcrafted colour mosaic lamp forms that bring traditional art into modern spaces.",
    price: null,
    stock: "Available",
    cod: true,
  },
  {
    id: "madhubani-pot",
    name: "Madhubani Mosaic Pot",
    category: "Mosaic Pots",
    image: "mosaic-pot-madhubani.png",
    description:
      "A handcrafted mosaic pot inspired by Madhubani art, paired with a natural indoor plant.",
    price: null,
    stock: "Available",
    cod: true,
  },
  {
    id: "mandala-pot",
    name: "Mandala Mosaic Pot",
    category: "Mosaic Pots",
    image: "mosaic-pot-mandala.png",
    description:
      "A vibrant mosaic pot with natural indoor plant and mandala-inspired art.",
    price: null,
    stock: "Available",
    cod: true,
  },
  {
    id: "lucky-bamboo",
    name: "Mosaic Flower Pot",
    category: "Flower Pots",
    image: "mosaic-flower-pot.png",
    description:
      "A handcrafted mosaic flower pot with a natural lucky bamboo plant.",
    price: null,
    stock: "Available",
    cod: false,
  },
];
const formatPrice = (value) =>
  value == null ? "Price on request" : `INR ${value.toLocaleString("en-IN")}`;

const productImage = (product) =>
  product.image?.startsWith("http")
    ? product.image
    : product.image
      ? `${A}${product.image}`
      : `${A}brand-hero.png`;

const imageUrls = (images, fallback) =>
  (images?.length ? images : [fallback]).map((image) =>
    image?.startsWith("http") || image?.startsWith("/") ? image : `${A}${image}`,
  );

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 30" aria-hidden="true">
      <path d="M16 28C15 22 11 18 5 17c4-1 7-3 8-7-3 1-6 0-8-3 5 0 9 1 11 5 2-4 6-5 11-5-2 3-5 4-8 3 1 4 4 6 8 7-6 1-10 5-11 11Z" />
      <path d="M16 13C16 8 18 4 21 1c1 5 0 9-3 12M16 13C16 8 14 4 11 1c-1 5 0 9 3 12M8 17c3-2 5-4 8-4 3 0 5 2 8 4" />
    </svg>
  );
}
function Brand({ footer = false }) {
  return (
    <span className={footer ? "brand footer-brand" : "brand"}>
      <img
        className="brand-logo"
        src={`${A}logo-transparent.png`}
        alt="Kanchkriti - Art, Craft, Empower"
      />
    </span>
  );
}
function Header({
  onNav,
  cartCount,
  onCart,
  onLogin,
  onLogout,
  currentUser,
  overlay = false,
}) {
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  return (
    <header
      className={overlay ? "site-header site-header-overlay" : "site-header"}
    >
      <div className="nav-shell">
        <button
          className="icon-button mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>
        <a className="brand-link" href="#home" onClick={() => onNav("home")}>
          <Brand />
        </a>
        <nav className={open ? "nav-links open" : "nav-links"}>
          <button
            onClick={() => {
              onNav("home");
              setOpen(false);
            }}
          >
            Home
          </button>
          <button
            onClick={() => {
              onNav("catalog");
              setOpen(false);
            }}
          >
            Our Products
          </button>
          <button
            onClick={() => {
              onNav("about");
              setOpen(false);
            }}
          >
            About Us
          </button>
          <button
            onClick={() => {
              onNav("contact");
              setOpen(false);
            }}
          >
            Contact Us
          </button>
        </nav>
        <div className="nav-actions">
          {currentUser && (
            <span className="welcome-user">Welcome, {currentUser.name}</span>
          )}
          <div className="account-area">
            <button
              className="icon-button"
              onClick={() =>
                currentUser ? setAccountOpen(!accountOpen) : onLogin()
              }
              aria-label="Customer account"
            >
              <UserRound size={19} />
            </button>
            {currentUser && accountOpen && (
              <div className="account-menu">
                <button
                  onClick={() => {
                    setAccountOpen(false);
                    onLogout();
                  }}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
          <button className="cart-trigger" onClick={onCart}>
            <ShoppingBag size={19} />
            <span>Cart {cartCount > 0 && <em>{cartCount}</em>}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function ProductCard({ product, onDetails }) {
  return (
    <article
      className="product-card"
      role="link"
      tabIndex="0"
      onClick={() => onDetails(product)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onDetails(product);
      }}
      aria-label={`View ${product.name}`}
    >
      <div className="product-image-wrap">
        <img src={productImage(product)} alt={product.name} />
        <span className="availability">
          <span className="dot" /> {product.stock}
        </span>
        <button
          className="heart"
          aria-label="Save product"
          onClick={(e) => e.stopPropagation()}
        >
          <Heart size={17} />
        </button>
      </div>
      <div className="product-info">
        <p className="eyebrow">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="price-row">
          <strong>{formatPrice(product.price)}</strong>
          {product.cod && <span className="cod">COD available</span>}
        </div>
        <div className="card-actions">
          <button
            className="text-button"
            onClick={(e) => {
              e.stopPropagation();
              onDetails(product);
            }}
          >
            View details <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

function PageHero({ eyebrow, title, accent, description }) {
  return (
    <section className="page-hero">
      <img
        src={`${A}brand-hero.png`}
        alt="Kanchkriti handcrafted mosaic collection"
      />
      <div className="page-hero-overlay" />
      <div className="page-hero-copy">
        <p className="eyebrow gold">{eyebrow}</p>
        <h1>
          {title}
          <br />
          <i>{accent}</i>
        </h1>
        {description && <p>{description}</p>}
      </div>
    </section>
  );
}

function ImageSlider({ images, alt, className = "" }) {
  const slides = images?.length ? images : [`${A}brand-hero.png`];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return undefined;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      5000,
    );
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const move = (direction) =>
    setIndex(
      (current) => (current + direction + slides.length) % slides.length,
    );

  return (
    <div className={`image-slider ${className}`}>
      <img src={slides[index]} alt={alt} />
      {slides.length > 1 && (
        <>
          <button
            className="image-slider-arrow image-slider-arrow-left"
            onClick={() => move(-1)}
            aria-label="Previous image"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            className="image-slider-arrow image-slider-arrow-right"
            onClick={() => move(1)}
            aria-label="Next image"
          >
            <ArrowRight size={20} />
          </button>
          <div className="image-slider-dots" aria-label="Image selection">
            {slides.map((slide, slideIndex) => (
              <button
                key={`${slide}-${slideIndex}`}
                className={slideIndex === index ? "active" : ""}
                onClick={() => setIndex(slideIndex)}
                aria-label={`Show image ${slideIndex + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const categoryItems = [
  { name: "Sale", image: `${A}brand-hero.png` },
  { name: "Decor", image: `${A}mosaic-pot-mandala.png` },
  { name: "Art", image: `${A}mosaic-pot-madhubani.png` },
  { name: "Craft", image: `${A}mosaic-lamp-collection.png` },
  { name: "Accessories", image: `${A}mosaic-lamp-collection.png` },
  { name: "Gifts", image: `${A}mosaic-flower-pot.png` },
  { name: "Interior", image: `${A}mosaic-pot-mandala.png` },
  { name: "Exterior", image: `${A}mosaic-flower-pot.png` },
  { name: "Plants", image: `${A}mosaic-flower-pot.png` },
];

function CategoryStrip({ onSelect }) {
  return (
    <nav className="category-strip" aria-label="Kanchkriti categories">
      <div className="category-strip-inner">
        {categoryItems.map((category) => (
          <button
            className="category-button"
            key={category.name}
            onClick={() => onSelect(category.name)}
            type="button"
          >
            <span className="category-circle">
              <img src={category.image} alt="" />
            </span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

function Home({ onNav, onDetails, onAdd, products, heroImages }) {
  return (
    <>
      <CategoryStrip onSelect={() => onNav("catalog")} />
      <section className="hero">
        <div className="hero-copy">
          
          <p className="hero-text">
            Discover vibrant, handcrafted pieces that bring nature, story and
            Indian artistry into your home.
          </p>
          <button className="gold-button" onClick={() => onNav("catalog")}>
            Explore the collection <ArrowRight size={10} />
          </button>
        </div>
        <div className="hero-visual">
          <ImageSlider
            images={heroImages}
            alt="Kanchkriti handcrafted mosaic collection"
          />
        </div>
      </section>
      <section className="intro section">
        <div>
          <p className="eyebrow gold">THE KANCHKRITI STORY</p>
          <h2>
            Made by hand.
            <br />
            <i>Meant to be felt.</i>
          </h2>
        </div>
        <p>
          At Kanchkriti, every mosaic is a small celebration of colour, craft and
          connection. We create artful home accents inspired by Indian folk
          traditions and designed for the rhythms of modern living.
        </p>
      </section>
      <section className="section collection-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow gold">THE COLLECTION</p>
            <h2>
              Pieces with a <i>pulse.</i>
            </h2>
          </div>
          <button className="outline-button" onClick={() => onNav("catalog")}>
            View all products <ArrowRight size={16} />
          </button>
        </div>
        <div className="product-grid">
          {products.slice(0, 3).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onDetails={onDetails}
              onAdd={onAdd}
            />
          ))}
        </div>
      </section>
      <section className="statement">
        <div>
          <Sparkles size={22} />
          <p className="eyebrow gold">ART / CRAFT / EMPOWER</p>
          <h2>
            One-of-a-kind,
            <br />
            <i>like you.</i>
          </h2>
          <button className="outline-light" onClick={() => onNav("about")}>
            Our story <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
}

function Catalog({ onDetails, onAdd, products }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const list = useMemo(
    () =>
      products
        .filter(
          (p) =>
            (category === "All" || p.category === category) &&
            p.name.toLowerCase().includes(query.toLowerCase()),
        )
        .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : 0)),
    [query, category, sort],
  );
  return (
    <>
      <PageHero
        eyebrow="SHOP KANCHKRITI"
        title="The"
        accent="collection."
        description="Handcrafted mosaics and artful objects for the spaces you call home."
      />
      <section className="section catalog">
        <div className="filters">
          <label className="searchbox">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the collection"
            />
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>All</option>
            <option>Mosaic Lamps</option>
            <option>Mosaic Pots</option>
            <option>Flower Pots</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>
        <div className="product-grid">
          {list.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onDetails={onDetails}
              onAdd={onAdd}
            />
          ))}
        </div>
      </section>
    </>
  );
}

function ProductPage({ product, onBack, onAdd }) {
  return (
    <section className="product-page section">
      <button className="text-button product-back" onClick={onBack}>
        <ArrowRight size={16} className="back-arrow" /> Back to products
      </button>
      <div className="product-page-grid">
        <div className="product-page-image">
          <ImageSlider
            images={imageUrls(product.images, productImage(product))}
            alt={product.name}
          />
        </div>
        <div className="product-page-copy">
          <p className="eyebrow gold">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-page-description">{product.description}</p>
          <div className="product-page-price">{formatPrice(product.price)}</div>
          <div className="detail-line">
            <span>
              <span className="dot" /> {product.stock}
            </span>
            <span>
              {product.cod ? "COD available" : "Advance payment required"}
            </span>
          </div>
          <p className="notice">
            Final price, shipping and advance payment rules are confirmed by the
            administrator before checkout.
          </p>
          <button className="gold-button" onClick={() => onAdd(product)}>
            Add to cart <ShoppingBag size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}

function Cart({ items, onClose, onUpdate, onLogin }) {
  const total = items.reduce((s, i) => s + (i.product.price || 0) * i.qty, 0);
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-title">
          <div>
            <p className="eyebrow gold">YOUR SELECTION</p>
            <h2>Shopping cart</h2>
          </div>
          <button className="close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {items.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={34} />
            <p>Your cart is waiting for something special.</p>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map(({ product, qty }) => (
                <div className="cart-item" key={product.id}>
                  <img src={productImage(product)} alt="" />
                  <div>
                    <b>{product.name}</b>
                    <span>{formatPrice(product.price)}</span>
                    <div className="quantity">
                      <button onClick={() => onUpdate(product, -1)}>
                        <Minus size={13} />
                      </button>
                      {qty}
                      <button onClick={() => onUpdate(product, 1)}>
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-summary">
              <div>
                <span>Subtotal</span>
                <b>{total ? formatPrice(total) : "Price on request"}</b>
              </div>
              <small>
                Shipping is calculated at checkout. Products without configured
                prices cannot be ordered yet.
              </small>
              <button className="gold-button full" onClick={onLogin}>
                Continue to checkout <ArrowRight size={17} />
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function LoginModal({ onClose, onAuthenticated }) {
  const [mode, setMode] = useState("signup");
  const [step, setStep] = useState("form");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    otp: "",
    username: "",
    password: "",
    confirmPassword: "",
    verificationToken: "",
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const requestOtp = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`${API}/auth/signup/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
        }),
      });
      const data = await response.json();
      if (response.status === 409) {
        setForm({ ...form, username: form.phone });
        setMode("signin");
        setStep("form");
        setMessage(data.message);
        return;
      }
      if (!response.ok) throw new Error(data.message);
      setMessage(data.message);
      setStep("otp");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  const verifyOtp = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`${API}/auth/signup/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          otp: form.otp,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setForm({
        ...form,
        verificationToken: data.verificationToken,
        username: form.phone,
      });
      setStep("credentials");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  const completeSignup = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`${API}/auth/signup/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verificationToken: form.verificationToken,
          username: form.username,
          password: form.password,
          confirmPassword: form.confirmPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setMessage(`${data.message} Customer ID: ${data.customerId}`);
      setStep("success");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  const signIn = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`${API}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      onAuthenticated(data.customer, data.token);
      setMessage(`Welcome, ${data.customer.name}.`);
      setStep("success");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose}>
          <X size={20} />
        </button>
        {mode === "signup" && step === "form" && (
          <>
            <p className="eyebrow gold">WELCOME TO KANCHKRITI</p>
            <h2>Create your account</h2>
            <input
              name="fullName"
              value={form.fullName}
              onChange={update}
              placeholder="User name"
            />
            <input
              name="email"
              value={form.email}
              onChange={update}
              placeholder="Email address"
              type="email"
            />
            <input
              name="phone"
              value={form.phone}
              onChange={update}
              placeholder="Phone number"
              inputMode="tel"
            />
            <button
              className="gold-button full"
              onClick={requestOtp}
              disabled={busy}
            >
              {busy ? "Sending..." : "Send 6-digit OTP"}{" "}
              <ArrowRight size={17} />
            </button>
            <button
              className="text-button centered"
              onClick={() => {
                setMode("signin");
                setStep("form");
                setMessage("");
              }}
            >
              Account already exists? Sign in
            </button>
          </>
        )}
        {mode === "signup" && step === "otp" && (
          <>
            <p className="eyebrow gold">EMAIL VERIFICATION</p>
            <h2>Enter your OTP</h2>
            <p className="muted">
              We have sent a 6-digit OTP to your email address.
            </p>
            <input
              name="otp"
              value={form.otp}
              onChange={update}
              placeholder="6-digit OTP"
              inputMode="numeric"
              maxLength="6"
            />
            <button
              className="gold-button full"
              onClick={verifyOtp}
              disabled={busy}
            >
              {busy ? "Verifying..." : "Verify OTP"} <Check size={17} />
            </button>
            <button className="text-button centered" onClick={requestOtp}>
              Resend OTP
            </button>
          </>
        )}
        {mode === "signup" && step === "credentials" && (
          <>
            <p className="eyebrow gold">SET YOUR LOGIN</p>
            <h2>Create username and password</h2>
            <input
              name="username"
              value={form.username}
              onChange={update}
              placeholder="Enter your phone number as username"
              inputMode="tel"
            />
            <input
              name="password"
              value={form.password}
              onChange={update}
              placeholder="Password"
              type="password"
            />
            <input
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={update}
              placeholder="Confirm password"
              type="password"
            />
            <button
              className="gold-button full"
              onClick={completeSignup}
              disabled={busy}
            >
              {busy ? "Creating..." : "Create account"} <Check size={17} />
            </button>
          </>
        )}
        {mode === "signin" && step !== "success" && (
          <>
            <p className="eyebrow gold">WELCOME BACK</p>
            <h2>Sign in</h2>
            <input
              name="username"
              value={form.username}
              onChange={update}
              placeholder="Enter your phone number as username"
              inputMode="tel"
            />
            <input
              name="password"
              value={form.password}
              onChange={update}
              placeholder="Password"
              type="password"
            />
            <button
              className="gold-button full"
              onClick={signIn}
              disabled={busy}
            >
              {busy ? "Signing in..." : "Sign in"} <ArrowRight size={17} />
            </button>
            <button
              className="text-button centered"
              onClick={() => {
                setMode("signup");
                setStep("form");
                setMessage("");
              }}
            >
              Create a new account
            </button>
          </>
        )}
        {step === "success" && (
          <>
            <p className="eyebrow gold">SUCCESS</p>
            <h2>Account ready</h2>
            <p className="muted">{message}</p>
            <button className="gold-button full" onClick={onClose}>
              Continue
            </button>
          </>
        )}
        {message && step !== "success" && (
          <p className="auth-message">{message}</p>
        )}
      </div>
    </div>
  );
}

const TEAM_BLOB_BASE = "https://kanchkritistorage2026.blob.core.windows.net/team-member/";
const teamMembers = [
  {
    name: "Sujeet Gupta",
    role: "Founder",
    image: `${TEAM_BLOB_BASE}sujeet.jpeg`,
    qualification: "Bachelor of Design, NIFT Bangalore",
    experience: "12 years as an empanelled designer with the Development Commissioner for Handicrafts (GOI).",
  },
  {
    name: "Satendra Kumar",
    role: "Designing Head",
    image: `${TEAM_BLOB_BASE}satendra.jpeg`,
    qualification: "Master of Fashion Management, NIFT Delhi",
    experience: "20+ years of experience in product designing.",
  },
  {
    name: "Satyam Kumar",
    role: "Sales and Marketing Head",
    image: `${TEAM_BLOB_BASE}satyam.jpeg`,
    qualification: "Master of Fashion Management, NIFT Delhi",
    experience: "10+ years of experience with Bihar Foundation.",
  },
  {
    name: "Rahul Dixit",
    role: "Technical Head, Kanchkriti.com",
    image: `${TEAM_BLOB_BASE}rahul.png`,
    qualification: "Founder, PI-Infotech.in",
    experience: "Expertise in software designing and data engineering.",
  },
  {
    name: "Ritu Kumari",
    role: "Art and Craft Design",
    image: `${TEAM_BLOB_BASE}ritu.jpeg`,
    qualification: "Diploma in Art and Craft Design",
    experience: "3+ years of experience.",
  },
];

function About({ onNav }) {
  return (
    <>
      <PageHero
        eyebrow="ABOUT KANCHKRITI"
        title="Art - Craft -"
        accent="Empower."
        description="Celebrating Indian Heritage Through Contemporary Design"
      />
      <section className="section content-page about-content">
        <div className="about-introduction">
          <p className="eyebrow gold">ABOUT KANCHKRITI</p>
          <h2>Celebrating Indian Heritage Through Contemporary Design</h2>
          <p>
            Kanchkriti is a creative handicraft and lifestyle brand dedicated to
            celebrating India's rich artistic heritage through innovative
            craftsmanship and contemporary design.
          </p>
          <p>
            We believe that every craft has a story, every artisan has a unique
            skill, and every creation carries a piece of our cultural identity.
          </p>
          <p>
            At Kanchkriti, we bring together traditional craftsmanship, artistic
            creativity and modern design to create distinctive products for
            homes, interiors and architectural spaces. Our collection includes
            handcrafted home decor, decorative art pieces, and innovative
            interior and exterior wall panels that blend traditional aesthetics
            with contemporary lifestyles.
          </p>
        </div>
        <div className="about-columns">
          <div>
            <h2>Our Vision</h2>
            <p>
              To become a recognised Indian brand that transforms traditional
              craftsmanship into contemporary lifestyle products while creating
              sustainable opportunities for artisans and craft communities.
            </p>
          </div>
          <div>
            <h2>Our Mission</h2>
            <ul className="about-list">
              <li><strong>Preserve Traditional Crafts:</strong> Promote India's rich handicraft heritage through innovative products.</li>
              <li><strong>Empower Artisans:</strong> Create employment and livelihood opportunities, especially for women artisans, through skill development and craftsmanship.</li>
              <li><strong>Innovative Design:</strong> Combine traditional techniques with modern aesthetics to create unique products.</li>
              <li><strong>Sustainable Creativity:</strong> Encourage responsible production and the creative use of materials.</li>
              <li><strong>Global Recognition:</strong> Take Indian craftsmanship and artistic excellence to national and international markets.</li>
            </ul>
          </div>
        </div>
        <div className="about-columns">
          <div>
            <h2>What We Create</h2>
            <ul className="about-list">
              <li>Handcrafted Home Decor</li>
              <li>Artistic Decorative Products</li>
              <li>Interior and Exterior Wall Panels</li>
              <li>Contemporary Craft-Based Designs</li>
              <li>Customised Decorative Solutions</li>
            </ul>
          </div>
          <div className="about-philosophy">
            <h2>Our Philosophy</h2>
            <p className="about-quote">Tradition in Every Detail. Creativity in Every Creation.</p>
            <p>
              At Kanchkriti, we do not just create products; we create meaningful
              connections between art, culture, people and modern living. Every
              creation reflects our commitment to craftsmanship, creativity,
              sustainability and empowerment.
            </p>
          </div>
        </div>
      </section>
      <section className="section team-section">
        <div className="section-heading team-heading">
          <div>
            <p className="eyebrow gold">THE KANCHKRITI TEAM</p>
            <h2>Meet our leadership team</h2>
          </div>
          <p>Experienced people bringing design, craft, technology and growth together.</p>
        </div>
        <div className="team-grid">
          {teamMembers.map((member) => (
            <article className="team-card" key={member.name}>
              <div className="team-photo"><img src={member.image} alt={member.name} /></div>
              <h3>{member.name}</h3>
              <p className="team-role">{member.role}</p>
              <p className="team-qualification">{member.qualification}</p>
              <p>{member.experience}</p>
            </article>
          ))}
        </div>
        <button className="outline-button" onClick={() => onNav("contact")}>
          Talk to us <ArrowRight size={16} />
        </button>
      </section>
    </>
  );
}
function Contact() {
  return (
    <>
      <PageHero
        eyebrow="GET IN TOUCH"
        title="Let's make space"
        accent="for beautiful things."
        description="We would love to hear from you about your next handcrafted piece."
      />
      <section className="section content-page">
        <div className="contact-grid">
          <div>
            <p className="muted">
              We would love to hear from you about handcrafted art, interior
              projects, custom designs and collaboration opportunities.
            </p>
            <div className="contact-line">
              <Mail size={18} />
              <span>Support@kanchkriti.com</span>
            </div>
            <div className="contact-line">
              <Phone size={18} />
              <span>7979848495</span>
            </div>
            <div className="contact-office">
              <h3>Regional Office - Gaya</h3>
              <p>MIG-3, Chanakyapuri Colony, Olad Housing Board, Gaya Ji, Bihar - 823001</p>
            </div>
            <div className="contact-office">
              <h3>Head Office - Bengaluru</h3>
              <p>Purva Woodfield, Hennagara Main Road, Kanchanayakanahalli, Bommasandra, Bengaluru, Karnataka - 560105</p>
            </div>
          </div>
          <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
            <input placeholder="Your name" />
            <input type="email" placeholder="Your email" />
            <textarea rows="5" placeholder="How can we help?"></textarea>
            <button className="gold-button">
              Send enquiry <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
const footerGroups = [
  { title: "Gifts by Occasion", items: ["House Warming Gifts", "Wedding Gifts", "Birthday Gifts", "Anniversary Gifts", "Christmas Gifts", "Mother's Day Gifts"] },
  { title: "Gifts by Price", items: ["Gifts Under 1000", "Gifts Under 2000", "Gifts Under 2500", "Gifts Under 3000", "Gifts Under 5000"] },
  { title: "Gifts by Recipient", items: ["Gifts for Women", "Gifts for Girls", "Gifts for Wife", "Gifts for Girlfriend", "Gifts for Sister", "Gifts for Men"] },
  { title: "Home Decor Items", items: ["Table Wall Decor", "Planters and Pots", "Trunk Suitcase", "Carpets", "Candles"] },
  { title: "Furniture & Furnishing", items: ["Sofa", "Pouffe", "Breakfast Table", "Cushion Covers", "Wing Chairs"] },
  { title: "Kanchkriti Vintage Collection", items: ["Keyrings", "Notebooks and Stationery", "Coffee Mugs", "Bobble Heads", "Shaped Cushions"] },
  { title: "Bags for Women", items: ["Handbags", "Tote Bags", "Sling Bags", "Laptop Sleeves", "Wallets", "Laptop Backpacks"] },
  { title: "Travel Accessories", items: ["Passport Holders", "Fragrance and Perfume", "Women's Scarves", "Eyewear Cases"] },
  { title: "Wrist Watches for Women", items: ["Metal Strap Watches", "Printed Strap Watches", "Solid Strap Watches", "Watch Straps"] },
  { title: "Dining Table Accessories", items: ["Crockery Sets", "Tableware", "Storage Jars", "Bakeware Items"] },
];

function Footer({ onNav }) {
  return (
    <footer>
      <div className="footer-main">
        <Brand footer />
        <p>Handcrafted mosaic art for modern spaces.</p>
        <div className="footer-links">
          <button onClick={() => onNav("catalog")}>Shop</button>
          <button onClick={() => onNav("about")}>About</button>
          <button onClick={() => onNav("contact")}>Contact</button>
          <Instagram size={18} />
        </div>
      </div>
      <div className="footer-directory">
        {footerGroups.map((group) => (
          <div className="footer-directory-group" key={group.title}>
            <button className="footer-directory-title" onClick={() => onNav("catalog")}>{group.title}</button>
            {group.items.map((item) => (
              <button key={item} onClick={() => onNav("catalog")}>{item}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <span>(c) 2026 Kanchkriti. All rights reserved.</span>
        <span>Made with care in India</span>
      </div>
    </footer>
  );
}

function AdminPage() {
  const [token, setToken] = useState(
    () => localStorage.getItem("kanchkriti-admin-token") || "",
  );
  const [login, setLogin] = useState({ phone: "", password: "" });
  const [products, setProducts] = useState([]);
  const [heroImages, setHeroImages] = useState([]);
  const [editing, setEditing] = useState(null);
  const [activeSection, setActiveSection] = useState("products");
  const [pendingProductFiles, setPendingProductFiles] = useState([]);
  const [pendingHeroFiles, setPendingHeroFiles] = useState([]);
  const [removedHeroIds, setRemovedHeroIds] = useState([]);
  const emptyForm = {
    productId: "",
    name: "",
    category: "",
    description: "",
    price: "",
    stock: 0,
    cod: true,
    advancePaymentRequired: false,
    imageUrls: [],
  };
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const request = async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, ...(options.headers || {}) },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  };
  const load = async () => {
    try {
      const data = await request("/admin/products");
      setProducts(data.products || []);
      const heroData = await request("/admin/hero-images");
      setHeroImages(heroData.images || []);
    } catch (error) {
      setMessage(error.message);
    }
  };
  useEffect(() => {
    if (token) load();
  }, [token]);
  const signIn = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const response = await fetch(`${API}/auth/admin/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(login),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      localStorage.setItem("kanchkriti-admin-token", data.token);
      setToken(data.token);
    } catch (error) {
      setMessage(error.message);
    }
  };
  const save = async (event) => {
    event.preventDefault();
    if (pendingProductFiles.length) {
      setMessage("Click Save images before saving the product.");
      return;
    }
    try {
      await request(
        editing ? `/admin/products/${editing}` : "/admin/products",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      setMessage("Product saved successfully.");
      setEditing(null);
      setForm(emptyForm);
      load();
    } catch (error) {
      setMessage(error.message);
    }
  };
  const uploadImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (form.imageUrls.length + pendingProductFiles.length >= 5) {
      setMessage("A product can have up to 5 images.");
      return;
    }
    setPendingProductFiles((current) => [
      ...current,
      { id: `${Date.now()}-${file.name}`, file, preview: URL.createObjectURL(file) },
    ]);
    setMessage("Image selected. Review it, then click Save images.");
  };
  const saveProductImages = async () => {
    try {
      let productId = form.productId;
      if (!productId) {
        const next = await request("/admin/products/next-id");
        productId = next.productId;
      }
      let imageUrls = [...form.imageUrls];
      if (pendingProductFiles.length) {
        const body = new FormData();
        body.append("productId", productId);
        body.append("productName", form.name);
        pendingProductFiles.forEach(({ file }) => body.append("images", file));
        const data = await request("/admin/products/upload-images", { method: "POST", body });
        imageUrls = [...imageUrls, ...(data.imageUrls || [])].slice(0, 5);
      }
      if (editing) {
        await request(`/admin/products/${editing}/images`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrls }),
        });
      }
      setForm((current) => ({ ...current, productId, imageUrls }));
      pendingProductFiles.forEach(({ preview }) => URL.revokeObjectURL(preview));
      setPendingProductFiles([]);
      setMessage(editing ? "Product images saved." : "Images uploaded. Click Add product to save the product.");
    } catch (error) {
      setMessage(error.message);
    }
  };
  const uploadHeroImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const visibleHeroCount = heroImages.length - removedHeroIds.length;
    if (visibleHeroCount + pendingHeroFiles.length >= 7) {
      setMessage("The home hero can have up to 7 images.");
      return;
    }
    setPendingHeroFiles((current) => [
      ...current,
      { id: `${Date.now()}-${file.name}`, file, preview: URL.createObjectURL(file) },
    ]);
    setMessage("Hero image selected. Review it, then click Save images.");
  };
  const saveHeroImages = async () => {
    try {
      for (const imageId of removedHeroIds)
        await request(`/admin/hero-images/${imageId}`, { method: "DELETE" });
      const remaining = heroImages.filter((image) => !removedHeroIds.includes(image.image_id));
      const uploaded = [];
      for (const { file } of pendingHeroFiles) {
        const body = new FormData();
        body.append("image", file);
        const data = await request("/admin/hero-images/upload", { method: "POST", body });
        uploaded.push({ image_id: `new-${Date.now()}-${file.name}`, image_url: data.imageUrl });
      }
      setHeroImages([...remaining, ...uploaded]);
      pendingHeroFiles.forEach(({ preview }) => URL.revokeObjectURL(preview));
      setPendingHeroFiles([]);
      setRemovedHeroIds([]);
      setMessage("Home hero images saved.");
    } catch (error) {
      setMessage(error.message);
    }
  };
  const editProduct = (product) =>
    (setPendingProductFiles([]), setForm({
      productId: product.product_id,
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price ?? "",
      stock: product.stock,
      cod: Boolean(product.cod_enabled),
      advancePaymentRequired: Boolean(product.advance_payment_required),
      imageUrls:
        product.images || (product.image_url ? [product.image_url] : []),
    }));
  const remove = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await request(`/admin/products/${id}`, { method: "DELETE" });
      setProducts((current) =>
        current.filter((product) => product.product_id !== id),
      );
      setMessage("Product deleted successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };
  if (!token)
    return (
      <section className="section admin-panel">
        <p className="eyebrow gold">KANCHKRITI ADMIN</p>
        <h1>Superadmin sign in</h1>
        <form className="admin-form" onSubmit={signIn}>
          <input
            value={login.phone}
            onChange={(e) => setLogin({ ...login, phone: e.target.value })}
            placeholder="Admin phone number"
            inputMode="tel"
          />
          <input
            value={login.password}
            onChange={(e) => setLogin({ ...login, password: e.target.value })}
            placeholder="Admin password"
            type="password"
          />
          <button className="gold-button" type="submit">
            Sign in
          </button>
        </form>
        {message && <p className="auth-message">{message}</p>}
      </section>
    );
  return (
    <section className="section admin-panel">
      <div className="admin-heading">
        <div>
          <p className="eyebrow gold">KANCHKRITI ADMIN</p>
          <h1>{activeSection === "products" ? "Manage products" : "Manage home page"}</h1>
        </div>
        <button
          className="text-button"
          onClick={() => {
            localStorage.removeItem("kanchkriti-admin-token");
            setToken("");
          }}
        >
          Log out
        </button>
      </div>
      <div className="admin-section-tabs" role="tablist" aria-label="Admin sections">
        <button
          className={activeSection === "products" ? "active" : ""}
          onClick={() => {
            setActiveSection("products");
            setEditing(null);
            setForm(emptyForm);
          }}
          type="button"
        >
          Manage products
        </button>
        <button
          className={activeSection === "home" ? "active" : ""}
          onClick={() => {
            setActiveSection("home");
            setEditing(null);
            setForm(emptyForm);
          }}
          type="button"
        >
          Manage home page
        </button>
      </div>
      {activeSection === "products" && (
        <>
      <form className="admin-form" onSubmit={save}>
        <input
          value={form.productId}
          onChange={(e) => setForm({ ...form, productId: e.target.value })}
          placeholder="Auto-generated 4-digit Product ID"
          disabled={Boolean(editing)}
        />
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Product name"
          required
        />
        <input
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          placeholder="Category"
          required
        />
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Product description"
          rows="4"
          required
        />
        <input
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          placeholder="Price (leave blank for price on request)"
          type="number"
          min="0"
          step="0.01"
        />
        <input
          value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })}
          placeholder="Stock"
          type="number"
          min="0"
        />
        <label>
          <input
            checked={form.cod}
            onChange={(e) => setForm({ ...form, cod: e.target.checked })}
            type="checkbox"
          />{" "}
          COD available
        </label>
        <label>
          <input
            checked={form.advancePaymentRequired}
            onChange={(e) =>
              setForm({ ...form, advancePaymentRequired: e.target.checked })
            }
            type="checkbox"
          />{" "}
          Advance payment required
        </label>
        <label>
          Product images (up to 5)
        </label>
        <div className="admin-image-slot-grid">
          {form.imageUrls.map((image, index) => (
            <div className="admin-image-slot" key={`saved-${image}-${index}`}>
              <img src={image.startsWith("http") ? image : `${A}${image}`} alt={`Product image ${index + 1}`} />
              <span>{index + 1}</span>
              <button className="admin-image-remove" type="button" onClick={() => setForm((current) => ({ ...current, imageUrls: current.imageUrls.filter((_, imageIndex) => imageIndex !== index) }))} aria-label={`Delete product image ${index + 1}`}>Ã—</button>
            </div>
          ))}
          {pendingProductFiles.map((item, index) => (
            <div className="admin-image-slot" key={item.id}>
              <img src={item.preview} alt={`Pending product image ${form.imageUrls.length + index + 1}`} />
              <span>{form.imageUrls.length + index + 1}</span>
              <button className="admin-image-remove" type="button" onClick={() => { URL.revokeObjectURL(item.preview); setPendingProductFiles((current) => current.filter((file) => file.id !== item.id)); }} aria-label="Delete selected product image">Ã—</button>
            </div>
          ))}
          {form.imageUrls.length + pendingProductFiles.length < 5 && (
            <label className="admin-image-slot admin-image-add">
              <Plus size={30} />
              <small>Add image</small>
              <input onChange={uploadImage} type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
            </label>
          )}
        </div>
        <p className="admin-help">Remove incorrect images with Ã—, then click Save images.</p>
        <button className="outline-button" type="button" onClick={saveProductImages}>Save images</button>
        <div className="admin-actions">
          <button className="gold-button" type="submit">
            {editing ? "Update product" : "Add product"}
          </button>
          {editing && (
            <button
              className="outline-button"
              type="button"
              onClick={() => {
                setEditing(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
      {message && <p className="auth-message">{message}</p>}
      <div className="admin-products">
        {products.map((product) => (
          <article className="admin-product-row" key={product.product_id}>
            <div>
              <strong>{product.name}</strong>
              <small>
                {product.product_id} - {product.category}
              </small>
            </div>
            <div>
              <button
                className="text-button"
                onClick={() => {
                  setEditing(product.product_id);
                  editProduct(product);
                }}
              >
                Edit
              </button>
              <button
                className="text-button danger"
                onClick={() => remove(product.product_id)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
        </>
      )}
      {activeSection === "home" && (
        <div className="admin-hero-manager">
          <p className="eyebrow gold">HOME HERO SLIDESHOW</p>
          <h2>Make the home page more attractive</h2>
          <p className="admin-help">
            Upload up to 7 images. They rotate automatically every 10 seconds,
            with arrows for manual navigation. These images are visible to all
            website visitors.
          </p>
          <div className="admin-image-slot-grid">
            {heroImages.filter((image) => !removedHeroIds.includes(image.image_id)).map((image, index) => (
              <div className="admin-image-slot" key={image.image_id || image.image_url}>
                <img
                  src={image.image_url.startsWith("http") ? image.image_url : `${A}${image.image_url}`}
                  alt={`Home hero image ${index + 1}`}
                />
                <span>{index + 1}</span>
                <button className="admin-image-remove" type="button" onClick={() => setRemovedHeroIds((current) => [...current, image.image_id])} aria-label={`Delete hero image ${index + 1}`}>Ã—</button>
              </div>
            ))}
            {pendingHeroFiles.map((item, index) => (
              <div className="admin-image-slot" key={item.id}>
                <img src={item.preview} alt={`Pending hero image ${heroImages.length + index + 1}`} />
                <span>{heroImages.length + index + 1}</span>
                <button className="admin-image-remove" type="button" onClick={() => { URL.revokeObjectURL(item.preview); setPendingHeroFiles((current) => current.filter((file) => file.id !== item.id)); }} aria-label="Delete selected hero image">Ã—</button>
              </div>
            ))}
            {heroImages.length - removedHeroIds.length + pendingHeroFiles.length < 7 && (
              <label className="admin-image-slot admin-image-add">
                <Plus size={30} />
                <small>Add hero image</small>
                <input
                  onChange={uploadHeroImage}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                />
              </label>
            )}
          </div>
          <p className="admin-help">Remove incorrect images with Ã—, then click Save images.</p>
          <button className="outline-button" type="button" onClick={saveHeroImages}>Save images</button>
        </div>
      )}
    </section>
  );
}

const pageFromPath = () =>
  window.location.pathname.startsWith("/products")
    ? "catalog"
    : window.location.pathname.startsWith("/about")
      ? "about"
      : window.location.pathname.startsWith("/contact")
        ? "contact"
        : window.location.pathname.startsWith("/admin")
          ? "admin"
          : "home";
const pathForPage = {
  home: "/",
  catalog: "/products",
  about: "/about",
  contact: "/contact",
};
function App() {
  const [page, setPage] = useState(pageFromPath);
  const [productPage, setProductPage] = useState(null);
  const [cart, setCart] = useState([]);
  const [modal, setModal] = useState(null);
  const [products, setProducts] = useState([]);
  const [heroImages, setHeroImages] = useState([`${A}brand-hero.png`]);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kanchkriti-user") || "null");
    } catch {
      return null;
    }
  });
  const add = (product) =>
    setCart((items) => {
      const found = items.find((i) => i.product.id === product.id);
      return found
        ? items.map((i) =>
            i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i,
          )
        : [...items, { product, qty: 1 }];
    });
  const update = (product, delta) =>
    setCart((items) =>
      items.flatMap((i) =>
        i.product.id === product.id
          ? i.qty + delta > 0
            ? [{ ...i, qty: i.qty + delta }]
            : []
          : [i],
      ),
    );
  const authenticated = (customer, token) => {
    setUser(customer);
    localStorage.setItem("kanchkriti-user", JSON.stringify(customer));
    localStorage.setItem("kanchkriti-token", token);
  };
  const logout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      setUser(null);
      localStorage.removeItem("kanchkriti-user");
      localStorage.removeItem("kanchkriti-token");
    }
  };
  useEffect(() => {
    fetch(`${API}/products`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data.products) && data.products.length)
          setProducts(data.products);
      })
      .catch(() => {});
    fetch(`${API}/hero-images`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data.images) && data.images.length)
          setHeroImages(data.images);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    const onPopState = () => {
      setProductPage(null);
      setPage(pageFromPath());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const nav = (p) => {
    setProductPage(null);
    setPage(p);
    window.history.pushState({}, "", pathForPage[p]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openProduct = (product) => {
    setProductPage(product);
    window.history.pushState({}, "", `/products/${product.id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const backToProducts = () => {
    setProductPage(null);
    setPage("catalog");
    window.history.pushState({}, "", pathForPage.catalog);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <>
      <Header
        onNav={nav}
        overlay={false}
        cartCount={cart.reduce((s, i) => s + i.qty, 0)}
        onCart={() => setModal("cart")}
        onLogin={() => setModal("login")}
        currentUser={user}
        onLogout={logout}
      />
      <main>
        {productPage ? (
          <ProductPage
            product={productPage}
            onBack={backToProducts}
            onAdd={add}
          />
        ) : (
          <>
            {page === "home" && (
              <Home
                products={products}
                heroImages={heroImages}
                onNav={nav}
                onDetails={openProduct}
                onAdd={add}
              />
            )}{" "}
            {page === "catalog" && (
              <Catalog
                products={products}
                onDetails={openProduct}
                onAdd={add}
              />
            )}{" "}
            {page === "about" && <About onNav={nav} />}{" "}
            {page === "contact" && <Contact />}
            {page === "admin" && <AdminPage />}
          </>
        )}
      </main>
      <Footer onNav={nav} />
      {modal === "cart" && (
        <Cart
          items={cart}
          onClose={() => setModal(null)}
          onUpdate={update}
          onLogin={() => setModal("login")}
        />
      )}{" "}
      {modal === "login" && (
        <LoginModal
          onClose={() => setModal(null)}
          onAuthenticated={authenticated}
        />
      )}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);




