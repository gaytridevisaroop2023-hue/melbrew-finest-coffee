// Add the shop's WhatsApp number with country code and digits only to enable ordering.
const MELBREW_CONFIG = {
  whatsappPhone: "",
  contactEmail: "hello@melbrew.coffee",
};

const PRODUCTS = {
  espresso: { name: "Espresso", price: 300, detail: "A rich, smooth shot" },
  cappuccino: { name: "Cappuccino", price: 450, detail: "Velvety foam, just right" },
  latte: { name: "Latte", price: 475, detail: "Silky steamed milk" },
  mocha: { name: "Mocha", price: 500, detail: "House espresso and dark chocolate" },
  americano: { name: "Americano", price: 350, detail: "Clean, bold, uncomplicated" },
  "iced-coffee": { name: "Iced Coffee", price: 450, detail: "Slow-brewed and poured over ice" },
  "sunday-kind": { name: "Sunday Kind · 250g", price: 1800, detail: "Milk chocolate, orange, honey" },
  "good-company": { name: "Good Company · 250g", price: 1900, detail: "Dark cocoa, pecan, maple" },
};

const STORAGE_KEY = "melbrew-cart-v1";
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const cartDrawer = document.querySelector("#cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartFooter = document.querySelector(".cart-footer");
const cartTrigger = document.querySelector(".cart-trigger");
const cartClose = document.querySelector(".cart-close");
const toast = document.querySelector(".toast");
const whatsappButton = document.querySelector(".whatsapp-order");
const whatsappHint = document.querySelector(".whatsapp-hint");
const cart = loadCart();
let toastTimeout;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};

    return Object.fromEntries(
      Object.entries(saved).filter(([id, quantity]) =>
        Object.hasOwn(PRODUCTS, id) && Number.isInteger(quantity) && quantity > 0 && quantity < 100
      )
    );
  } catch (error) {
    console.warn("Could not read the saved MELBREW bag; starting with an empty bag.", error);
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.warn("Could not save the MELBREW bag in this browser.", error);
  }
}

function formatPrice(cents) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function renderCart() {
  const entries = Object.entries(cart);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [id, quantity]) => sum + PRODUCTS[id].price * quantity, 0);

  document.querySelector(".cart-count").textContent = String(itemCount);
  document.querySelector(".cart-subtotal strong").textContent = formatPrice(subtotal);
  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const product = PRODUCTS[id];
    return `<article class="cart-line">
      <div>
        <h3>${product.name}</h3>
        <p>${product.detail} · ${formatPrice(product.price)} each</p>
        <div class="quantity-control" aria-label="Quantity for ${product.name}">
          <button type="button" data-cart-action="decrease" data-id="${id}" aria-label="Remove one ${product.name}">−</button>
          <span>${quantity}</span>
          <button type="button" data-cart-action="increase" data-id="${id}" aria-label="Add one ${product.name}">+</button>
        </div>
      </div>
      <strong class="cart-line-total">${formatPrice(product.price * quantity)}</strong>
    </article>`;
  }).join("");

  cartEmpty.classList.toggle("is-visible", itemCount === 0);
  cartFooter.hidden = itemCount === 0;
  whatsappButton.disabled = itemCount === 0 || !MELBREW_CONFIG.whatsappPhone;
  whatsappHint.hidden = Boolean(MELBREW_CONFIG.whatsappPhone) || itemCount === 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function addToCart(id) {
  if (!Object.hasOwn(PRODUCTS, id)) return;
  cart[id] = Math.min((cart[id] || 0) + 1, 99);
  saveCart();
  renderCart();
  showToast(`${PRODUCTS[id].name} added to your bag`);
}

function setCartOpen(isOpen) {
  cartDrawer.classList.toggle("is-open", isOpen);
  cartDrawer.setAttribute("aria-hidden", String(!isOpen));
  cartDrawer.inert = !isOpen;
  cartTrigger.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("cart-open", isOpen);

  if (isOpen) {
    cartBackdrop.hidden = false;
    window.requestAnimationFrame(() => cartBackdrop.classList.add("is-visible"));
    cartClose.focus();
  } else {
    cartBackdrop.classList.remove("is-visible");
    window.setTimeout(() => { cartBackdrop.hidden = true; }, 250);
    cartTrigger.focus();
  }
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isOpen);
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("is-open");
  });
});

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    addToCart(addButton.dataset.add);
    return;
  }

  const quantityButton = event.target.closest("[data-cart-action]");
  if (!quantityButton) return;
  const { id } = quantityButton.dataset;
  if (!Object.hasOwn(cart, id)) return;

  if (quantityButton.dataset.cartAction === "increase") {
    cart[id] = Math.min(cart[id] + 1, 99);
  } else if (quantityButton.dataset.cartAction === "decrease") {
    cart[id] -= 1;
    if (cart[id] <= 0) delete cart[id];
  }
  saveCart();
  renderCart();
});

cartTrigger.addEventListener("click", () => setCartOpen(true));
cartClose.addEventListener("click", () => setCartOpen(false));
cartBackdrop.addEventListener("click", () => setCartOpen(false));
document.querySelector(".cart-continue").addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) setCartOpen(false);
});

whatsappButton.addEventListener("click", () => {
  if (!MELBREW_CONFIG.whatsappPhone || Object.keys(cart).length === 0) return;
  const orderLines = Object.entries(cart).map(([id, quantity]) =>
    `${quantity} × ${PRODUCTS[id].name} — ${formatPrice(PRODUCTS[id].price * quantity)}`
  );
  const total = Object.entries(cart).reduce((sum, [id, quantity]) => sum + PRODUCTS[id].price * quantity, 0);
  const message = `Hello MELBREW! I'd like to order:\n${orderLines.join("\n")}\nSubtotal: ${formatPrice(total)}`;
  const phone = MELBREW_CONFIG.whatsappPhone.replace(/\D/g, "");
  if (!phone) {
    showToast("Add a valid WhatsApp number in script.js to order.");
    return;
  }
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const subject = `A note from ${formData.get("name")}`;
  const body = `From: ${formData.get("name")} (${formData.get("email")})\n\n${formData.get("message")}`;
  document.querySelector("#form-status").textContent = "Opening an email draft for you to send.";
  window.location.href = `mailto:${MELBREW_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.querySelector("#year").textContent = String(new Date().getFullYear());
renderCart();

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}
