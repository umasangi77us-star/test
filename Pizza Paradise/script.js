
/* =========================================
   PIZZA PARADISE
   Complete Vanilla JavaScript
   Burgundy + Champagne Gold
========================================= */

/* =========================================
   1. PRODUCT DATA
========================================= */

const products = [
  {
    id: 1,
    name: "Margherita",
    category: "Veg",
    price: 249,
    description: "Classic cheese, fresh basil and tomato.",
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600"
  },
  {
    id: 2,
    name: "Farmhouse",
    category: "Veg",
    price: 329,
    description: "Fresh capsicum, onion, mushroom and olives.",
    badge: "Popular",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600"
  },
  {
    id: 3,
    name: "Pepperoni",
    category: "Non-Veg",
    price: 399,
    description: "Loaded with pepperoni and melting cheese.",
    badge: "Chef's Pick",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600"
  },
  {
    id: 4,
    name: "BBQ Chicken",
    category: "Non-Veg",
    price: 429,
    description: "Smoky barbecue chicken with creamy cheese.",
    badge: "Special",
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=600"
  },
  {
    id: 5,
    name: "Paneer Tikka",
    category: "Veg",
    price: 349,
    description: "Spicy paneer, onion and signature tikka sauce.",
    badge: "Favourite",
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=600"
  },
  {
    id: 6,
    name: "Paradise Supreme",
    category: "Special",
    price: 499,
    description: "Our signature pizza with premium toppings.",
    badge: "Premium",
    image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=600"
  }
];


/* =========================================
   2. APPLICATION STATE
========================================= */

let cart = [];
let activeProduct = null;
let customizeQuantity = 1;
let editingCartKey = null;
let currentCategory = "All";
let cartKeyCounter = 0;

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const productGrid = $("#productGrid");
const cartCount = $("#cartCount");
const cartItems = $("#cartItems");

const subtotalElement = $("#subtotal");
const totalElement = $("#total");

const cartDrawer = $("#cartDrawer");
const overlay = $("#overlay");

const checkoutModal = $("#checkoutModal");
const successModal = $("#successModal");
const customizeModal = $("#customizeModal");


/* =========================================
   3. HELPER FUNCTIONS
========================================= */

function formatPrice(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function createCartKey() {
  cartKeyCounter++;
  return `pizza-${Date.now()}-${cartKeyCounter}`;
}

function showToast(message) {
  let toast = $("#pizzaToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "pizzaToast";

    toast.style.cssText = `
      position:fixed;
      bottom:95px;
      left:50%;
      transform:translate(-50%,20px);
      background:#521B2B;
      color:#FFF5E9;
      padding:14px 22px;
      border-radius:50px;
      font-size:13px;
      font-weight:600;
      z-index:99999;
      opacity:0;
      pointer-events:none;
      transition:.3s ease;
      box-shadow:0 8px 25px rgba(0,0,0,.2);
      max-width:calc(100vw - 30px);
      text-align:center;
    `;

    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translate(-50%,0)";

  clearTimeout(toast.hideTimer);

  toast.hideTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translate(-50%,20px)";
  }, 2400);
}


/* =========================================
   4. SPLASH SCREEN
========================================= */

window.addEventListener("load", () => {
  const splash = $("#splashScreen");

  setTimeout(() => {
    splash?.classList.add("hide");
    document.body.classList.add("loaded");
  }, 1800);
});


/* =========================================
   5. DISPLAY PRODUCTS
========================================= */

function displayProducts(category = "All") {
  if (!productGrid) return;

  currentCategory = category;

  const filteredProducts = category === "All"
    ? products
    : products.filter(product => product.category === category);

  productGrid.innerHTML = "";

  filteredProducts.forEach((product, index) => {
    const card = document.createElement("article");

    card.className = "product-card";
    card.dataset.id = product.id;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Customize ${product.name}`);

    card.style.animationDelay = `${index * 0.09}s`;

    card.innerHTML = `
      <div class="product-image">
        <img
          src="${product.image}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
        >
        <span class="product-badge">
          ${escapeHTML(product.badge)}
        </span>
      </div>

      <div class="product-info">
        <h3>${escapeHTML(product.name)}</h3>
        <p>${escapeHTML(product.description)}</p>

        <div class="product-bottom">
          <span class="product-price">
            ${formatPrice(product.price)}
          </span>

          <button
            class="add-btn"
            data-id="${product.id}"
            aria-label="Customize ${escapeHTML(product.name)}"
            type="button"
          >+</button>
        </div>
      </div>
    `;

    productGrid.appendChild(card);
  });
}

displayProducts();


/* =========================================
   6. CATEGORY FILTER
========================================= */

$$(".category-chip").forEach(button => {
  button.addEventListener("click", () => {
    $$(".category-chip").forEach(chip => {
      chip.classList.remove("active");
    });

    button.classList.add("active");

    displayProducts(button.dataset.category || "All");
  });
});


/* =========================================
   7. PRODUCT CARD CLICK
========================================= */

productGrid?.addEventListener("click", event => {
  const card = event.target.closest(".product-card");

  if (!card) return;

  event.preventDefault();

  const productId = Number(card.dataset.id);

  openCustomizeModal(productId);
});

productGrid?.addEventListener("keydown", event => {
  if (
    event.target.closest("button") ||
    !["Enter", " "].includes(event.key)
  ) return;

  const card = event.target.closest(".product-card");

  if (!card) return;

  event.preventDefault();

  openCustomizeModal(Number(card.dataset.id));
});


/* =========================================
   8. CUSTOMIZATION PRICING
========================================= */

const customizationPrices = {
  size: {
    Regular: 0,
    Medium: 80,
    Large: 150
  },

  cheese: {
    "Regular Cheese": 0,
    "Extra Cheese": 30,
    "Double Cheese": 50,
    "Less Cheese": 0,
    "No Cheese": 0,
    "Cheese Burst": 60
  },

  crust: {
    "Classic Hand Tossed": 0,
    "Thin Crust": 0,
    "Cheese Burst": 60,
    "Wheat Crust": 30,
    "Pan Crust": 40,
    "Stuffed Crust": 80
  },

  sauce: {
    "Pizza Sauce": 0,
    "BBQ Sauce": 15,
    "Peri Peri Sauce": 15,
    "Garlic Sauce": 15,
    "Chipotle Sauce": 20,
    "Pesto Sauce": 25
  }
};


/* =========================================
   9. OPEN CUSTOMIZATION MODAL
========================================= */

function setDefaultOption(group, value) {
  const input = $$(
    `input[name="${group}"]`,
    customizeModal
  ).find(item => item.value === value);

  if (input) input.checked = true;
}

function openCustomizeModal(productId, existingItem = null) {
  if (!customizeModal) {
    showToast("Customization popup is missing in HTML.");
    return;
  }

  const product = products.find(item => item.id === productId);

  if (!product) return;

  activeProduct = product;
  editingCartKey = existingItem?.cartKey || null;
  customizeQuantity = existingItem?.quantity || 1;

  const image = $("#customizeImage", customizeModal);
  const name = $("#customizeName", customizeModal);
  const description = $("#customizeDescription", customizeModal);

  if (image) {
    image.src = product.image;
    image.alt = product.name;
  }

  if (name) name.textContent = product.name;
  if (description) description.textContent = product.description;

  $$("input", customizeModal).forEach(input => {
    if (input.type === "radio" || input.type === "checkbox") {
      input.checked = false;
    }
  });

  const instructions = $("#customizeInstructions", customizeModal);

  if (instructions) {
    instructions.value = existingItem?.instructions || "";
  }

  if (existingItem?.options) {
    Object.entries(existingItem.options).forEach(([group, value]) => {
      $$(`input[name="${group}"]`, customizeModal).forEach(input => {
        if (input.type === "checkbox") {
          input.checked = Array.isArray(value) && value.includes(input.value);
        } else {
          input.checked = input.value === value;
        }
      });
    });
  } else {
    setDefaultOption("size", "Regular");
    setDefaultOption("cheese", "Regular Cheese");
    setDefaultOption("spice", "Medium");
    setDefaultOption("crust", "Classic Hand Tossed");
    setDefaultOption("sauce", "Pizza Sauce");
  }

  updateCustomizeQuantity();
  updateCustomizationTotal();

  customizeModal.classList.add("active");
  document.body.style.overflow = "hidden";
}


/* =========================================
   10. CLOSE CUSTOMIZATION MODAL
========================================= */

function closeCustomizeModal() {
  customizeModal?.classList.remove("active");

  if (
    !cartDrawer?.classList.contains("active") &&
    !checkoutModal?.classList.contains("active") &&
    !successModal?.classList.contains("active")
  ) {
    document.body.style.overflow = "";
  }

  activeProduct = null;
  editingCartKey = null;
}

$("#closeCustomize")?.addEventListener("click", closeCustomizeModal);

customizeModal?.addEventListener("click", event => {
  if (event.target === customizeModal) {
    closeCustomizeModal();
  }
});


/* =========================================
   11. GET CUSTOMIZATION OPTIONS
========================================= */

function getCustomizationOptions() {
  const options = {};

  ["size", "cheese", "spice", "crust", "sauce"].forEach(group => {
    const selected = $(
      `input[name="${group}"]:checked`,
      customizeModal
    );

    options[group] = selected ? selected.value : "";
  });

  options.toppings = $$(
    'input[type="checkbox"]:checked',
    customizeModal
  )
    .filter(input =>
      input.name === "toppings" || input.dataset.topping
    )
    .map(input => input.value);

  return options;
}


/* =========================================
   12. CALCULATE CUSTOMIZATION PRICE
========================================= */

function calculateCustomizationPrice() {
  if (!activeProduct) return 0;

  const options = getCustomizationOptions();

  let price = activeProduct.price;

  price += customizationPrices.size[options.size] || 0;
  price += customizationPrices.cheese[options.cheese] || 0;
  price += customizationPrices.crust[options.crust] || 0;
  price += customizationPrices.sauce[options.sauce] || 0;

  const selectedToppings = $$(
    'input[type="checkbox"]:checked',
    customizeModal
  ).filter(input =>
    input.name === "toppings" || input.dataset.topping
  );

  selectedToppings.forEach(input => {
    price += Number(input.dataset.price || 25);
  });

  return price;
}


/* =========================================
   13. UPDATE CUSTOMIZATION TOTAL
========================================= */

function updateCustomizationTotal() {
  if (!activeProduct) return;

  const unitPrice = calculateCustomizationPrice();
  const total = unitPrice * customizeQuantity;

  const totalElement = $("#customizeTotal", customizeModal);
  const priceElement = $("#customizePrice", customizeModal);

  if (totalElement) {
    totalElement.textContent = formatPrice(total);
  }

  if (priceElement) {
    priceElement.textContent = formatPrice(unitPrice);
  }
}

customizeModal?.addEventListener("change", event => {
  if (
    event.target.matches(
      'input[type="radio"], input[type="checkbox"]'
    )
  ) {
    updateCustomizationTotal();
  }
});


/* =========================================
   14. CUSTOMIZATION QUANTITY
========================================= */

function updateCustomizeQuantity() {
  const quantityElement = $("#customizeQuantity", customizeModal);

  if (quantityElement) {
    quantityElement.textContent = customizeQuantity;
  }

  updateCustomizationTotal();
}

customizeModal?.addEventListener("click", event => {
  const button = event.target.closest(
    "#customizeMinus, #customizePlus"
  );

  if (!button) return;

  if (button.id === "customizeMinus") {
    customizeQuantity = Math.max(1, customizeQuantity - 1);
  }

  if (button.id === "customizePlus") {
    customizeQuantity++;
  }

  updateCustomizeQuantity();
});


/* =========================================
   15. PAY NOW - CUSTOMIZED PIZZA
========================================= */

const payNowButton = $("#addCustomizedPizza");

if (payNowButton) {
  payNowButton.textContent = "Pay Now →";
}

payNowButton?.addEventListener("click", () => {
  if (!activeProduct) return;

  const unitPrice = calculateCustomizationPrice();
  const options = getCustomizationOptions();

  const instructions =
    $("#customizeInstructions", customizeModal)?.value.trim() || "";

  const customizedItem = {
    ...activeProduct,
    price: unitPrice,
    quantity: customizeQuantity,
    options,
    instructions,
    cartKey: editingCartKey || createCartKey()
  };

  if (editingCartKey) {
    const index = cart.findIndex(
      item => item.cartKey === editingCartKey
    );

    if (index !== -1) {
      cart[index] = customizedItem;
    } else {
      cart.push(customizedItem);
    }
  } else {
    cart.push(customizedItem);
  }

  updateCart();
  closeCustomizeModal();

  if (cart.length > 0) {
    checkoutModal?.classList.add("active");
    document.body.style.overflow = "hidden";
  }
});


/* =========================================
   16. CART UPDATE
========================================= */

function updateCart() {
  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const deliveryCharge = subtotal > 0 ? 40 : 0;

  if (cartCount) {
    cartCount.textContent = totalQuantity;
  }

  if (subtotalElement) {
    subtotalElement.textContent = formatPrice(subtotal);
  }

  if (totalElement) {
    totalElement.textContent = formatPrice(
      subtotal + deliveryCharge
    );
  }

  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <p class="empty-cart">
        Your cart is waiting for something delicious 🍕
      </p>
    `;
    return;
  }

  cartItems.innerHTML = cart.map(item => {
    const optionSummary = [
      item.options?.size,
      item.options?.crust,
      item.options?.cheese,
      item.options?.spice,
      item.options?.sauce
    ].filter(Boolean).join(" · ");

    const toppingsSummary = item.options?.toppings?.length
      ? `<p class="cart-custom-details">
          Toppings: ${escapeHTML(item.options.toppings.join(", "))}
        </p>`
      : "";

    return `
      <div class="cart-item" data-key="${escapeHTML(item.cartKey)}">

        <img
          src="${item.image}"
          alt="${escapeHTML(item.name)}"
        >

        <div class="cart-item-info">
          <h4>${escapeHTML(item.name)}</h4>

          <p class="cart-custom-details">
            ${escapeHTML(optionSummary)}
          </p>

          ${toppingsSummary}

          <strong>
            ${formatPrice(item.price * item.quantity)}
          </strong>

          <button
            class="cart-edit-btn"
            data-action="edit"
            data-key="${escapeHTML(item.cartKey)}"
            type="button"
          >Edit</button>
        </div>

        <div class="quantity-control">
          <button
            data-action="decrease"
            data-key="${escapeHTML(item.cartKey)}"
            aria-label="Decrease quantity"
            type="button"
          >−</button>

          <span>${item.quantity}</span>

          <button
            data-action="increase"
            data-key="${escapeHTML(item.cartKey)}"
            aria-label="Increase quantity"
            type="button"
          >+</button>
        </div>

      </div>
    `;
  }).join("");
}


/* =========================================
   17. CART QUANTITY AND EDIT
========================================= */

cartItems?.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const key = button.dataset.key;
  const item = cart.find(product => product.cartKey === key);

  if (!item) return;

  const action = button.dataset.action;

  if (action === "edit") {
    closeCart();
    openCustomizeModal(item.id, item);
    return;
  }

  if (action === "increase") {
    item.quantity++;
  }

  if (action === "decrease") {
    item.quantity--;

    if (item.quantity <= 0) {
      cart = cart.filter(product => product.cartKey !== key);
    }
  }

  updateCart();
});


/* =========================================
   18. OPEN AND CLOSE CART
========================================= */

function openCart() {
  cartDrawer?.classList.add("active");
  overlay?.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer?.classList.remove("active");
  overlay?.classList.remove("active");

  if (
    !checkoutModal?.classList.contains("active") &&
    !customizeModal?.classList.contains("active")
  ) {
    document.body.style.overflow = "";
  }
}

$("#headerCart")?.addEventListener("click", openCart);
$("#mobileCart")?.addEventListener("click", openCart);
$("#closeCart")?.addEventListener("click", closeCart);
overlay?.addEventListener("click", closeCart);


/* =========================================
   19. CHECKOUT MODAL
========================================= */

$("#checkoutBtn")?.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Please add a pizza first!");
    return;
  }

  closeCart();

  checkoutModal?.classList.add("active");
  document.body.style.overflow = "hidden";
});

$("#closeCheckout")?.addEventListener("click", () => {
  checkoutModal?.classList.remove("active");
  document.body.style.overflow = "";
});


/* =========================================
   20. PLACE ORDER
========================================= */

$("#checkoutForm")?.addEventListener("submit", event => {
  event.preventDefault();

  if (cart.length === 0) {
    showToast("Your cart is empty!");
    return;
  }

  const phone = $("#customerPhone")?.value.trim() || "";

  if (!/^[0-9]{10}$/.test(phone)) {
    showToast("Enter a valid 10-digit phone number.");
    return;
  }

  checkoutModal?.classList.remove("active");
  successModal?.classList.add("active");

  document.body.style.overflow = "hidden";

  cart = [];
  updateCart();

  event.target.reset();
});


/* =========================================
   21. CONTINUE SHOPPING
========================================= */

$("#continueShopping")?.addEventListener("click", () => {
  successModal?.classList.remove("active");

  document.body.style.overflow = "";

  $("#menu")?.scrollIntoView({
    behavior: "smooth"
  });
});


/* =========================================
   22. THEME TOGGLE
========================================= */

const themeToggle = $("#themeToggle");

function applyTheme(theme) {
  document.body.classList.toggle(
    "dark-theme",
    theme === "dark"
  );

  if (themeToggle) {
    themeToggle.textContent = theme === "dark" ? "☀" : "☾";
  }

  try {
    localStorage.setItem("pizzaTheme", theme);
  } catch (error) {
    console.warn("Theme preference could not be saved.");
  }
}

let savedTheme = "light";

try {
  savedTheme = localStorage.getItem("pizzaTheme") || "light";
} catch (error) {
  console.warn("Theme preference could not be loaded.");
}

applyTheme(savedTheme);

themeToggle?.addEventListener("click", () => {
  const isDark = document.body.classList.contains("dark-theme");

  applyTheme(isDark ? "light" : "dark");

  showToast(isDark ? "Light mode enabled" : "Dark mode enabled");
});


/* =========================================
   23. EXPLORE MENU BUTTONS
========================================= */

function scrollToMenu() {
  $("#menu")?.scrollIntoView({
    behavior: "smooth"
  });
}

$("#exploreBtn")?.addEventListener("click", scrollToMenu);
$("#offerExplore")?.addEventListener("click", scrollToMenu);


/* =========================================
   24. MOBILE NAVIGATION
========================================= */

$$(".nav-item").forEach(item => {
  item.addEventListener("click", () => {
    $$(".nav-item").forEach(nav => {
      nav.classList.remove("active");
    });

    item.classList.add("active");
  });
});


/* =========================================
   25. ESCAPE KEY SUPPORT
========================================= */

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;

  closeCustomizeModal();
  closeCart();

  checkoutModal?.classList.remove("active");
  successModal?.classList.remove("active");

  document.body.style.overflow = "";
});


/* =========================================
   26. INITIALIZE APPLICATION
========================================= */

updateCart();

console.log("🍕 Pizza Paradise application initialized!");


/* =================================
   COMBO OFFERS - DIRECT CHECKOUT
================================= */

document.querySelectorAll(".combo-order-btn").forEach((button) => {

  button.addEventListener("click", () => {

    const id = button.dataset.id;
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: id,
        name: name,
        price: price,
        quantity: 1,
        image: "",
        isCombo: true
      });
    }

    // Update cart
    renderCart();

    // Open existing checkout popup
    const checkoutButton = document.getElementById("checkoutBtn");

    if (checkoutButton) {
      checkoutButton.click();
    }

    showToast(`${name} selected!`);

  });

});

/* ==========================================
   SCROLL REVEAL ANIMATION
========================================== */

const revealElements = document.querySelectorAll(
  ".product-card, .combo-card, .section-heading, .about-content, .offer-card"
);

revealElements.forEach((element) => {
  element.classList.add("reveal-element");
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12
  }
);

revealElements.forEach((element) => {
  revealObserver.observe(element);
});

/* ==========================================
   GET IN TOUCH - CONTACT FORM
========================================== */

const pizzaContactForm = document.getElementById("pizzaContactForm");
const contactSuccessModal = document.getElementById("contactSuccessModal");
const closeContactSuccess = document.getElementById("closeContactSuccess");

pizzaContactForm?.addEventListener("submit", function (event) {
  event.preventDefault();

  const phone = document.getElementById("contactPhone").value.trim();

  if (!/^[6-9]\d{9}$/.test(phone)) {
    showContactToast("Please enter a valid 10-digit mobile number.");
    return;
  }

  // Frontend demo success
  contactSuccessModal.classList.add("active");
  pizzaContactForm.reset();
});

closeContactSuccess?.addEventListener("click", () => {
  contactSuccessModal.classList.remove("active");
});

contactSuccessModal?.addEventListener("click", (event) => {
  if (event.target === contactSuccessModal) {
    contactSuccessModal.classList.remove("active");
  }
});


/* ==========================================
   CONTACT TOAST
========================================== */

function showContactToast(message) {
  const toast = document.getElementById("contactToast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.contactToastTimer);

  window.contactToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}


/* ==========================================
   CUSTOMER REVIEW - STAR RATING
========================================== */

let selectedReviewRating = 0;

const reviewRatingButtons = document.querySelectorAll(
  "#reviewRatingInput button"
);

reviewRatingButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedReviewRating = Number(button.dataset.rating);

    reviewRatingButtons.forEach((star) => {
      star.classList.toggle(
        "selected",
        Number(star.dataset.rating) <= selectedReviewRating
      );
    });
  });
});


/* ==========================================
   SUBMIT CUSTOMER REVIEW
========================================== */

const pizzaReviewForm = document.getElementById("pizzaReviewForm");

pizzaReviewForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (selectedReviewRating === 0) {
    showContactToast("Please select your star rating.");
    return;
  }

  const name = document.getElementById("reviewName").value.trim();
  const message = document.getElementById("reviewMessage").value.trim();

  if (!name || !message) {
    showContactToast("Please complete all review fields.");
    return;
  }

  const reviewsGrid = document.getElementById("reviewsGrid");

  const reviewCard = document.createElement("div");
  reviewCard.className = "review-card";

  const stars = "★".repeat(selectedReviewRating);

  const starElement = document.createElement("div");
  starElement.className = "review-stars";
  starElement.textContent = stars;

  const messageElement = document.createElement("p");
  messageElement.textContent = `"${message}"`;

  const customer = document.createElement("div");
  customer.className = "review-customer";

  const avatar = document.createElement("div");
  avatar.className = "review-avatar";
  avatar.textContent = name.charAt(0).toUpperCase();

  const customerInfo = document.createElement("div");

  const customerName = document.createElement("h4");
  customerName.textContent = name;

  const customerLabel = document.createElement("span");
  customerLabel.textContent = "Customer Review";

  customerInfo.append(customerName, customerLabel);
  customer.append(avatar, customerInfo);

  reviewCard.append(starElement, messageElement, customer);

  reviewsGrid.prepend(reviewCard);

  updateReviewSummary();

  pizzaReviewForm.reset();
  selectedReviewRating = 0;

  reviewRatingButtons.forEach((star) => {
    star.classList.remove("selected");
  });

  showContactToast("Thank you! Your review has been added.");
});


/* ==========================================
   UPDATE REVIEW SUMMARY
========================================== */

function updateReviewSummary() {
  const cards = document.querySelectorAll(
    "#reviewsGrid .review-card"
  );

  let total = 0;

  cards.forEach((card) => {
    total += card.querySelector(".review-stars").textContent.length;
  });

  const average = cards.length ? (total / cards.length).toFixed(1) : "0.0";

  document.getElementById("averageRating").textContent = average;
  document.getElementById("reviewCount").textContent =
    `${cards.length} Customer Reviews`;
}


/* ==========================================
   FAQ ACCORDION
========================================== */

document.querySelectorAll(".faq-question").forEach((button) => {
  button.addEventListener("click", () => {

    const currentItem = button.closest(".faq-item");
    const answer = currentItem.querySelector(".faq-answer");
    const isOpen = currentItem.classList.contains("active");

    // Close other FAQ items
    document.querySelectorAll(".faq-item").forEach((item) => {
      item.classList.remove("active");
      item.querySelector(".faq-answer").style.maxHeight = null;
    });

    // Open selected item
    if (!isOpen) {
      currentItem.classList.add("active");
      answer.style.maxHeight = answer.scrollHeight + "px";
    }

  });
});

/* =========================================
   PREMIUM INTERACTION ANIMATIONS
========================================= */

// 1. Scroll reveal animation
document.addEventListener("DOMContentLoaded", () => {
  const revealElements = document.querySelectorAll(
    ".product-card, .menu-card, .pizza-card, .combo-card, " +
    ".luxury-story, .contact-info-grid, .contact-form-box, " +
    ".contact-location-box, .customer-reviews-section, " +
    ".faq-list, .opening-hours-section"
  );

  revealElements.forEach((element) => {
    element.classList.add("reveal-on-scroll");
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach((element) => {
      element.classList.add("is-visible");
    });
  }
});

// 2. Add-to-cart button click animation
document.addEventListener("click", (event) => {
  const clickedButton = event.target.closest(
    ".add-to-cart-btn, .combo-order-btn, .order-btn"
  );

  if (!clickedButton) return;

  clickedButton.classList.remove("button-clicked");

  // Restart animation
  void clickedButton.offsetWidth;

  clickedButton.classList.add("button-clicked");

  setTimeout(() => {
    clickedButton.classList.remove("button-clicked");
  }, 450);
});
