const FEATURED_IDS = [1,2, 7, 4];
const HOME_SERVICE_COUNT = 4;
let cartModal = null;
let products = [

  { id: 4,  name: "Grocery Essentials Pack", price: 20.0, category: "mart", image: "Grocery Essentials Pack,.jpg" },
  { id: 5,  name: "Toiletries Bundle",       price: 12.0, category: "mart", image: "Toiletries Bundle.jpg" },
  { id: 6,  name: "Cleaning Supplies Set",   price: 10.0, category: "mart", image: "Cleaning Supplies.jpg" },
  { id: 7,  name: "Rice (5kg)",              price: 9.0,  category: "mart", image: "Rice.jpg" },
  { id: 8,  name: "Cooking Oil (2L)",        price: 6.5,  category: "mart", image: "Cooking Oi.jpg" },
  { id: 9,  name: "Bottled Water (12 pack)", price: 4.0,  category: "mart", image: "Bottled Water.jpg" },
  { id: 10, name: "Fresh Bread Loaf",        price: 2.0,  category: "mart", image: "Fresh Bread.jpg" },
  { id: 11, name: "Laundry Detergent",       price: 7.5,  category: "mart", image: "Laundry Detergent,.jpg" },
  { id: 12, name: "Toothpaste & Brush Set",  price: 3.5,  category: "mart", image: "Toothpaste & Brush.jpg" },
  { id: 13, name: "Breakfast Cereal",        price: 5.5,  category: "mart", image: "Breakfast Cereal.jpg" },
  { id: 14, name: "Tissue Paper (6 rolls)",  price: 4.5,  category: "mart", image: "Tissue Paper.jpg" },


  { id: 1,  name: "Pain Relief Tablets",     price: 5.0,  category: "pharmacy", image: "Pain Relief.jpg" },
  { id: 2,  name: "Vitamin C Pack",          price: 8.5,  category: "pharmacy", image: "vatamin.jpg" },
  { id: 3,  name: "First Aid Kit",           price: 15.0, category: "pharmacy", image: "First Aid.jpg" },
  { id: 15, name: "Malaria Test Kit",        price: 6.0,  category: "pharmacy", image: "malariatest.jpg" },
  { id: 16, name: "Cough Syrup",             price: 7.0,  category: "pharmacy", image: "Cough Syrup.jpg" },
  { id: 17, name: "Digital Thermometer",     price: 10.0, category: "pharmacy", image: "Thermometer.jpg" },
  { id: 18, name: "Hand Sanitizer",          price: 3.0,  category: "pharmacy", image: "saniter.jpg" },
  { id: 19, name: "Antiseptic Solution",     price: 4.5,  category: "pharmacy", image: "AntisepticDisinfectant.jpg" },
  { id: 20, name: "Multivitamin Tablets",    price: 12.0, category: "pharmacy", image: "Multivitamin Tablets.jpg" },
  { id: 21, name: "Blood Pressure Monitor",  price: 35.0, category: "pharmacy", image: "Blood Pressure Monitor.jpg" }
];

const services = [
  { name: "Dispensing",
    text: "Accurate dispensing of your prescribed medicines by licensed pharmacists.",
    image: "images/products/Pain Relief.jpg" },
  { name: "Special Medication Ordering",
    text: "Can't find a medicine? We order it in specially for you.",
    image: "images/services/special-ordering.jpg" },
  { name: "Counselling & Expert Medication Advice",
    text: "Talk to a pharmacist about your medicines, doses and health needs.",
    image: "images/consultant.jpg" },
  { name: "Blood Pressure Ordering & Monitoring",
    text: "Get your blood pressure checked and monitored regularly.",
    image: "images/products/Blood Pressure Monitor.jpg" },
  { name: "Blood Sugar Testing",
    text: "Quick and reliable blood sugar tests done in-store.",
    image: "images/services/blood-sugar.jpg" },
  { name: "Malaria Testing (RDT)",
    text: "Rapid diagnostic malaria tests with results in minutes.",
    image: "images/products/malariatest.jpg" },
  { name: "BMI Measurement & Weight Control Advice",
    text: "Know your BMI and get practical advice on healthy weight control.",
    image: "images/services/bmi.jpg" },
  { name: "Reordering of First Aid Boxes",
    text: "Restock first aid boxes for homes, schools, offices and institutions.",
    image: "images/products/First Aid.jpg" },
  { name: "Pregnancy Testing",
    text: "Private and accurate pregnancy testing.",
    image: "images/services/pregnancy-testing.jpg" },
  { name: "Baby Products & Services",
    text: "Everything your baby needs, from diapers to baby care essentials.",
    image: "images/services/baby-products.jpg" }
];

const PLACEHOLDER = "images/placeholder.jpg";
const onError = `onerror="this.onerror=null;this.src='${PLACEHOLDER}'"`;

const productImg = p => /^https?:|^images\//.test(p.image) ? p.image : `images/products/${encodeURIComponent(p.image)}`;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const finalPrice = p => Math.round(p.price * (100 - (p.discount || 0))) / 100;

const serviceImg = s => encodeURI(s.image);

const productCard = p => `
  <div class="card product">
    ${p.discount ? `<span class="badge">-${p.discount}%</span>` : ""}
    <img class="contain" src="${productImg(p)}" alt="${esc(p.name)}" loading="lazy" ${onError}>
    <h3>${esc(p.name)}</h3>
    <p class="price">${p.discount ? `<s>GHC${p.price.toFixed(2)}</s> ` : ""}GHC${finalPrice(p).toFixed(2)}</p>
    <button class="add-btn" data-id="${p.id}">Add to Cart</button>
  </div>`;

const serviceCard = s => `
  <div class="card">
    <img src="${serviceImg(s)}" alt="${s.name}" loading="lazy" ${onError}>
    <h3>${s.name}</h3>
    <p>${s.text}</p>
  </div>`;

const byCategory = cat => products.filter(p => p.category === cat);
const clean = s => s.toLowerCase().trim();

const sections = {

  homeProducts: () => [...products]
    .sort((a, b) => FEATURED_IDS.includes(b.id) - FEATURED_IDS.includes(a.id))
    .slice(0, FEATURED_IDS.length).map(productCard),
  homeServices: () => services.slice(0, HOME_SERVICE_COUNT).map(serviceCard),

  martProducts:     q => byCategory("mart").filter(p => matches(p, q)).map(productCard),
  pharmacyProducts: q => byCategory("pharmacy").filter(p => matches(p, q)).map(productCard),
  shopServices:     q => services.filter(s => matches(s, q)).map(serviceCard)
};

const matches = (item, q) =>
  !q || clean(`${item.name} ${item.text || ""} ${item.category || ""}`).includes(clean(q));

function fillSections(query = "") {
  Object.entries(sections).forEach(([id, build]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const cards = build(query);
    el.innerHTML = cards.length ? cards.join("") : `<p class="no-results">No matches found.</p>`;
  });
}

fillSections();

// Load the latest items saved in the admin page. The list above is the fallback.
fetch("/api/catalog", { cache: "no-store" })
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(data => {
    products = data.products;
    fillSections(document.getElementById("searchInput")?.value || "");
    saveCart(getCart().filter(c => products.some(p => p.id === c.id)));
  })
  .catch(() => {});

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

if (searchForm && searchInput) {
  searchInput.addEventListener("input", () => fillSections(searchInput.value));

  searchForm.addEventListener("submit", e => {
    e.preventDefault();
    fillSections(searchInput.value);
    const first = ["martProducts", "pharmacyProducts", "shopServices"]
      .map(id => document.getElementById(id))
      .find(el => el && el.querySelector(".card"));
    if (first) first.closest("section").scrollIntoView({ behavior: "smooth" });
  });
}

const getCart = () => {
  try { return JSON.parse(localStorage.getItem("cart")) || []; }
  catch { return []; }
};

const saveCart = cart => {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  if (cartModal?.classList.contains("open")) renderCart();
};

const updateCartCount = () => {
  const badge = document.getElementById("cartCount");
  if (badge) badge.textContent = getCart().reduce((sum, i) => sum + i.qty, 0);
};

const addToCart = id => {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  item ? item.qty++ : cart.push({ id, qty: 1 });
  saveCart(cart);
};

document.addEventListener("click", e => {
  const btn = e.target.closest(".add-btn[data-id]");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
  btn.textContent = "Added ✓";
  setTimeout(() => (btn.textContent = "Add to Cart"), 1000);
});


const cartBtn = document.getElementById("cartBtn");

if (cartBtn) {
  cartModal = document.createElement("div");
  cartModal.className = "cart-modal";
  cartModal.innerHTML = `
    <div class="cart-box" role="dialog" aria-modal="true" aria-label="Your cart">
      <div class="cart-head">
        <h2>Your Cart</h2>
        <button class="cart-close" data-action="close" aria-label="Close cart">✕</button>
      </div>
      <div id="cartContent"></div>
    </div>`;
  document.body.appendChild(cartModal);

  const openCart = () => {
    renderCart();
    cartModal.classList.add("open");
    document.body.classList.add("no-scroll");
  };
  const closeCart = () => {
    cartModal.classList.remove("open");
    document.body.classList.remove("no-scroll");
  };

  cartBtn.addEventListener("click", e => { e.preventDefault(); openCart(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

  cartModal.addEventListener("click", e => {
    if (e.target === cartModal) return closeCart();            

    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    let cart = getCart();

    switch (btn.dataset.action) {
      case "close":  return closeCart();
      case "plus":   cart.find(i => i.id === id).qty++; break;
      case "minus":  cart.find(i => i.id === id).qty--; cart = cart.filter(i => i.qty > 0); break;
      case "remove": cart = cart.filter(i => i.id !== id); break;
      case "clear":  cart = []; break;
      case "deliver":  return;
      case "shop":   return closeCart();
    }
    saveCart(cart);
  });
}

const cartItems = () =>
  getCart()
    .map(c => { const p = products.find(p => p.id === c.id); return p ? { ...p, price: finalPrice(p), qty: c.qty } : {}; })
    .filter(i => i.name);

function renderCart() {
  const box = document.getElementById("cartContent");
  const items = cartItems();

  if (!items.length) {
    box.innerHTML = `<p class="cart-empty">Your cart is empty.</p>
      <div class="cart-summary"><button class="add-btn" data-action="shop">Continue Shopping</button></div>`;
    return;
  }

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  box.innerHTML = `
    <div class="cart-list">
      ${items.map(i => `
        <div class="cart-item">
          <img class="cart-img" src="${productImg(i)}" alt="${esc(i.name)}" ${onError}>
          <div class="cart-info">
            <h3>${esc(i.name)}</h3>
            <p>GHC${i.price.toFixed(2)} each</p>
          </div>
          <div class="qty-box">
            <button class="qty-btn" data-action="minus" data-id="${i.id}" aria-label="Less">−</button>
            <span>${i.qty}</span>
            <button class="qty-btn" data-action="plus" data-id="${i.id}" aria-label="More">+</button>
          </div>
          <p class="cart-line">GHC${(i.price * i.qty).toFixed(2)}</p>
          <button class="remove-btn" data-action="remove" data-id="${i.id}" aria-label="Remove">✕</button>
        </div>`).join("")}
    </div>
    <div class="cart-summary">
      <h3>Total: GHC${total.toFixed(2)}</h3>
      <div class="cart-actions">
        <button class="clear-btn" data-action="clear">Clear Cart</button>
        <button class="add-btn" data-action="order">Deliver</button>
      </div>
    </div>`;
}

function sendOrder() {
  const items = cartItems();
  if (!items.length) return;
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const message =
    "Hello, I'd like to order:\n" +
    items.map(i => `• ${i.name} x${i.qty} = GHC${(i.price * i.qty).toFixed(2)}`).join("\n") +
    `\n\nTotal: GHC${total.toFixed(2)}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
}

updateCartCount();


const navbar = document.querySelector(".navbar");
const navLinks = document.getElementById("navLinks");
const menuToggle = document.getElementById("menuToggle");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => navLinks.classList.toggle("active"));
  navLinks.addEventListener("click", e => {
    if (e.target.closest("a")) navLinks.classList.remove("active");
  });
}

if (navbar) {
  const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}


const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (contactForm) {
  contactForm.addEventListener("submit", async e => {
    e.preventDefault();
    formStatus.style.color = "";
    formStatus.textContent = "Sending...";

    try {
      const res = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      });
      if (!res.ok) throw new Error();
      formStatus.textContent = "Message sent! We'll reply soon.";
      formStatus.style.color = "green";
      contactForm.reset();
    } catch {
      formStatus.textContent = "Something went wrong. Please try again.";
      formStatus.style.color = "red";
    }
  });
}
