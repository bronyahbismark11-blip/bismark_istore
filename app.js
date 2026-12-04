(() => {
  const { usdToGhs, promoCode, promoRate } = window.ISTORE_CONFIG;
  const products = window.ISTORE_PRODUCTS;
  const guides = window.ISTORE_GUIDES;

  const state = {
    currency: "GHS",
    activeFilter: "all",
    searchQuery: "",
    sortBy: "featured",
    heroIndex: 0,
    promoApplied: false,
    // Track selected colorIndex and variantIndex per product ID
    selections: {},
    bag: loadBag()
  };

  products.forEach((p) => {
    state.selections[p.id] = { colorIdx: 0, variantIdx: 0 };
  });

  function loadBag() {
    try {
      const raw = localStorage.getItem("mbi_bag_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem("mbi_bag_v1", JSON.stringify(state.bag));
    } catch {
      // Ignore storage errors
    }
  }

  function formatMoney(usdAmount) {
    if (state.currency === "USD") {
      return `$${Math.round(usdAmount).toLocaleString("en-US")}`;
    }
    const ghs = Math.round(usdAmount * usdToGhs);
    return `GHS ${ghs.toLocaleString("en-US")}`;
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  /* ---------- Render Static Hero & Bento Art ---------- */
  function initStudioArt() {
    document.querySelectorAll("[data-art]").forEach((el) => {
      el.innerHTML = window.StudioArt.renderHeroOrBento(el.dataset.art);
    });
  }

  /* ---------- Currency Sync ---------- */
  function updateAllPrices() {
    document.querySelectorAll(".price-display").forEach((el) => {
      const usd = Number(el.dataset.usd || 0);
      el.textContent = formatMoney(usd);
    });
    updateTradeEstimate();
    renderCatalog();
    renderBag();
  }

  document.querySelectorAll(".currency-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currency = btn.dataset.currency;
      document.querySelectorAll(".currency-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.currency === state.currency);
      });
      updateAllPrices();
      showToast(`Prices updated to ${state.currency}`);
    });
  });

  /* ---------- Hero Slider ---------- */
  const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
  const heroDots = Array.from(document.querySelectorAll(".hero-dot"));

  function goToSlide(idx) {
    state.heroIndex = (idx + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((s, i) => s.classList.toggle("active", i === state.heroIndex));
    heroDots.forEach((d, i) => d.classList.toggle("active", i === state.heroIndex));
  }

  document.getElementById("heroPrevBtn").addEventListener("click", () => goToSlide(state.heroIndex - 1));
  document.getElementById("heroNextBtn").addEventListener("click", () => goToSlide(state.heroIndex + 1));
  heroDots.forEach((dot) => {
    dot.addEventListener("click", () => goToSlide(Number(dot.dataset.slide)));
  });

  let heroTimer = setInterval(() => goToSlide(state.heroIndex + 1), 6500);
  const heroSection = document.querySelector(".hero-section");
  heroSection.addEventListener("mouseenter", () => clearInterval(heroTimer));
  heroSection.addEventListener("mouseleave", () => {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => goToSlide(state.heroIndex + 1), 6500);
  });

  /* ---------- Header Search & Mobile Drawer ---------- */
  const searchToggleBtn = document.getElementById("searchToggleBtn");
  const headerSearchBar = document.getElementById("headerSearchBar");
  const globalSearchInput = document.getElementById("globalSearchInput");
  const catalogSearchInput = document.getElementById("catalogSearchInput");
  const searchCloseBtn = document.getElementById("searchCloseBtn");

  searchToggleBtn.addEventListener("click", () => {
    const isHidden = headerSearchBar.hasAttribute("hidden");
    if (isHidden) {
      headerSearchBar.removeAttribute("hidden");
      globalSearchInput.focus();
    } else {
      headerSearchBar.setAttribute("hidden", "");
    }
  });

  function syncSearch(value) {
    state.searchQuery = value.trim().toLowerCase();
    globalSearchInput.value = value;
    catalogSearchInput.value = value;
    renderCatalog();
  }

  globalSearchInput.addEventListener("input", (e) => {
    syncSearch(e.target.value);
    if (e.target.value.trim().length > 0) {
      document.getElementById("catalog").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  catalogSearchInput.addEventListener("input", (e) => {
    syncSearch(e.target.value);
  });

  searchCloseBtn.addEventListener("click", () => {
    syncSearch("");
    headerSearchBar.setAttribute("hidden", "");
  });

  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNavDrawer = document.getElementById("mobileNavDrawer");
  mobileMenuBtn.addEventListener("click", () => {
    const isHidden = mobileNavDrawer.hasAttribute("hidden");
    if (isHidden) {
      mobileNavDrawer.removeAttribute("hidden");
      mobileMenuBtn.setAttribute("aria-expanded", "true");
    } else {
      mobileNavDrawer.setAttribute("hidden", "");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Category Filtering ---------- */
  function setCategoryFilter(filter, scrollToCatalog = true) {
    state.activeFilter = filter;
    document.querySelectorAll("[data-filter]").forEach((el) => {
      el.classList.toggle("active", el.dataset.filter === filter);
    });
    renderCatalog();
    if (scrollToCatalog) {
      document.getElementById("catalog").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    mobileNavDrawer.setAttribute("hidden", "");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const shouldScroll = !btn.classList.contains("filter-pill");
      setCategoryFilter(btn.dataset.filter, shouldScroll);
    });
  });

  document.querySelectorAll(".nav-anchor-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNavDrawer.setAttribute("hidden", "");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.getElementById("catalogSortSelect").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderCatalog();
  });

  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    syncSearch("");
    setCategoryFilter("all", false);
  });

  /* ---------- Catalog Rendering ---------- */
  function getFilteredProducts() {
    let list = products.filter((p) => {
      const matchesCat = state.activeFilter === "all" || p.category === state.activeFilter;
      if (!matchesCat) return false;
      if (!state.searchQuery) return true;
      const haystack = `${p.name} ${p.categoryLabel} ${p.tagline} ${p.specs.join(" ")}`.toLowerCase();
      return haystack.includes(state.searchQuery);
    });

    list = [...list];
    switch (state.sortBy) {
      case "price-asc":
        list.sort((a, b) => a.variants[0].usd - b.variants[0].usd);
        break;
      case "price-desc":
        list.sort((a, b) => b.variants[0].usd - a.variants[0].usd);
        break;
      case "name-asc":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        list.sort((a, b) => a.featuredRank - b.featuredRank);
    }
    return list;
  }

  function renderCatalog() {
    const grid = document.getElementById("productGrid");
    const emptyState = document.getElementById("catalogEmptyState");
    const countText = document.getElementById("catalogCountText");
    const list = getFilteredProducts();

    countText.textContent = `Showing ${list.length} product${list.length === 1 ? "" : "s"}`;

    if (list.length === 0) {
      grid.innerHTML = "";
      emptyState.removeAttribute("hidden");
      return;
    }

    emptyState.setAttribute("hidden", "");
    grid.innerHTML = list
      .map((p) => {
        const sel = state.selections[p.id];
        const color = p.colors[sel.colorIdx] || p.colors[0];
        const variant = p.variants[sel.variantIdx] || p.variants[0];
        const art = window.StudioArt.renderProduct(p.category, color.hex, p.id);

        return `
          <article class="product-card" data-product-id="${p.id}">
            <div>
              <div class="product-card-top">
                <span class="stock-badge ${p.limited ? "stock-badge--limited" : ""}">${p.stock}</span>
                <span class="warranty-pill">${p.warranty}</span>
              </div>

              <div class="product-stage" data-quickview="${p.id}" role="button" tabindex="0" aria-label="Quick view ${p.name}">
                ${art}
              </div>

              <span class="product-category-label">${p.categoryLabel}</span>
              <h3 class="product-title">${p.name}</h3>
              <p class="product-tagline">${p.tagline}</p>

              <div class="swatch-row">
                ${p.colors
                  .map(
                    (c, idx) => `
                  <button
                    type="button"
                    class="swatch-btn ${idx === sel.colorIdx ? "active" : ""}"
                    style="background:${c.hex}"
                    title="${c.name}"
                    aria-label="Select finish ${c.name}"
                    data-card-color="${p.id}:${idx}"
                  ></button>
                `
                  )
                  .join("")}
                <span class="swatch-name">${color.name}</span>
              </div>

              <div class="variant-row">
                ${p.variants
                  .map(
                    (v, idx) => `
                  <button
                    type="button"
                    class="variant-chip ${idx === sel.variantIdx ? "active" : ""}"
                    data-card-variant="${p.id}:${idx}"
                  >${v.label}</button>
                `
                  )
                  .join("")}
              </div>
            </div>

            <div class="product-footer">
              <div>
                <span class="product-price">${formatMoney(variant.usd)}</span>
                <span class="product-price-sub">${state.currency === "GHS" ? `Approx. $${variant.usd}` : `Approx. GHS ${(variant.usd * usdToGhs).toLocaleString("en-US")}`}</span>
              </div>
              <div class="product-actions">
                <button type="button" class="btn btn-outline-dark btn-sm" data-quickview="${p.id}">Specs</button>
                <button type="button" class="btn btn-primary btn-sm" data-add-bag="${p.id}">Add</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* Delegated events on product grid */
  document.getElementById("productGrid").addEventListener("click", (e) => {
    const colorBtn = e.target.closest("[data-card-color]");
    if (colorBtn) {
      const [id, idx] = colorBtn.dataset.cardColor.split(":");
      state.selections[id].colorIdx = Number(idx);
      renderCatalog();
      return;
    }

    const varBtn = e.target.closest("[data-card-variant]");
    if (varBtn) {
      const [id, idx] = varBtn.dataset.cardVariant.split(":");
      state.selections[id].variantIdx = Number(idx);
      renderCatalog();
      return;
    }

    const qvBtn = e.target.closest("[data-quickview]");
    if (qvBtn) {
      openProductModal(qvBtn.dataset.quickview);
      return;
    }

    const addBtn = e.target.closest("[data-add-bag]");
    if (addBtn) {
      addToBag(addBtn.dataset.addBag);
    }
  });

  /* Hero & Bento "Shop" shortcut buttons */
  document.querySelectorAll(".hero-shop-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProductModal(btn.dataset.productId);
    });
  });

  /* ---------- Product Quick-View Modal ---------- */
  const productModalBackdrop = document.getElementById("productModalBackdrop");
  const modalProductContent = document.getElementById("modalProductContent");

  function openProductModal(productId) {
    const p = products.find((item) => item.id === productId);
    if (!p) return;
    const sel = state.selections[p.id];
    const color = p.colors[sel.colorIdx] || p.colors[0];
    const variant = p.variants[sel.variantIdx] || p.variants[0];

    modalProductContent.innerHTML = `
      <div class="modal-visual-box">
        ${window.StudioArt.renderProduct(p.category, color.hex, p.id)}
      </div>
      <div>
        <span class="section-kicker">${p.categoryLabel} &bull; ${p.stock}</span>
        <h2 id="modalProductTitle" style="margin:0 0 8px;">${p.name}</h2>
        <p style="margin:0 0 14px; color:var(--ink-muted); font-size:14px;">${p.tagline}</p>

        <div class="swatch-row">
          ${p.colors
            .map(
              (c, idx) => `
            <button
              type="button"
              class="swatch-btn ${idx === sel.colorIdx ? "active" : ""}"
              style="background:${c.hex}"
              title="${c.name}"
              data-modal-color="${p.id}:${idx}"
            ></button>
          `
            )
            .join("")}
          <span class="swatch-name">Finish: <strong>${color.name}</strong></span>
        </div>

        <div class="variant-row">
          ${p.variants
            .map(
              (v, idx) => `
            <button
              type="button"
              class="variant-chip ${idx === sel.variantIdx ? "active" : ""}"
              data-modal-variant="${p.id}:${idx}"
            >${v.label}</button>
          `
            )
            .join("")}
        </div>

        <ul class="modal-specs-list">
          ${p.specs.map((s) => `<li>${s}</li>`).join("")}
        </ul>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; padding-top:14px; border-top:1px solid var(--border-light);">
          <div>
            <span style="font-size:12px; color:var(--ink-muted); display:block;">Mr Bismark iStore Price</span>
            <strong style="font-size:1.45rem;">${formatMoney(variant.usd)}</strong>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-outline-dark" data-modal-rfq="${p.id}">Quote Bulk</button>
            <button type="button" class="btn btn-primary" data-modal-add="${p.id}">Add to Bag</button>
          </div>
        </div>
      </div>
    `;

    productModalBackdrop.removeAttribute("hidden");
  }

  modalProductContent.addEventListener("click", (e) => {
    const colorBtn = e.target.closest("[data-modal-color]");
    if (colorBtn) {
      const [id, idx] = colorBtn.dataset.modalColor.split(":");
      state.selections[id].colorIdx = Number(idx);
      openProductModal(id);
      renderCatalog();
      return;
    }

    const varBtn = e.target.closest("[data-modal-variant]");
    if (varBtn) {
      const [id, idx] = varBtn.dataset.modalVariant.split(":");
      state.selections[id].variantIdx = Number(idx);
      openProductModal(id);
      renderCatalog();
      return;
    }

    const addBtn = e.target.closest("[data-modal-add]");
    if (addBtn) {
      addToBag(addBtn.dataset.modalAdd);
      productModalBackdrop.setAttribute("hidden", "");
      openBagDrawer();
      return;
    }

    const rfqBtn = e.target.closest("[data-modal-rfq]");
    if (rfqBtn) {
      const p = products.find((item) => item.id === rfqBtn.dataset.modalRfq);
      const sel = state.selections[p.id];
      const color = p.colors[sel.colorIdx];
      const variant = p.variants[sel.variantIdx];
      document.getElementById("rfqDetails").value = `Requesting corporate quote for: ${p.name} (${variant.label}, ${color.name})`;
      productModalBackdrop.setAttribute("hidden", "");
      document.getElementById("trade-in-rfq").scrollIntoView({ behavior: "smooth" });
      showToast("Pre-filled RFQ form with selected configuration");
    }
  });

  document.getElementById("closeProductModal").addEventListener("click", () => {
    productModalBackdrop.setAttribute("hidden", "");
  });
  productModalBackdrop.addEventListener("click", (e) => {
    if (e.target === productModalBackdrop) productModalBackdrop.setAttribute("hidden", "");
  });

  /* ---------- Shopping Bag ---------- */
  const bagDrawerBackdrop = document.getElementById("bagDrawerBackdrop");

  function addToBag(productId) {
    const p = products.find((item) => item.id === productId);
    if (!p) return;
    const sel = state.selections[p.id];
    const color = p.colors[sel.colorIdx] || p.colors[0];
    const variant = p.variants[sel.variantIdx] || p.variants[0];
    const sku = `${p.id}__${color.name}__${variant.label}`;

    const existing = state.bag.find((item) => item.sku === sku);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        sku,
        id: p.id,
        name: p.name,
        category: p.category,
        colorName: color.name,
        colorHex: color.hex,
        variantLabel: variant.label,
        usd: variant.usd,
        qty: 1
      });
    }
    saveBag();
    renderBag();
    showToast(`Added ${p.name} (${variant.label}) to Bag`);
  }

  function openBagDrawer() {
    renderBag();
    bagDrawerBackdrop.removeAttribute("hidden");
  }

  function closeBagDrawer() {
    bagDrawerBackdrop.setAttribute("hidden", "");
  }

  document.getElementById("openBagBtn").addEventListener("click", openBagDrawer);
  document.getElementById("closeBagBtn").addEventListener("click", closeBagDrawer);
  bagDrawerBackdrop.addEventListener("click", (e) => {
    if (e.target === bagDrawerBackdrop) closeBagDrawer();
  });

  function renderBag() {
    const bagCount = document.getElementById("bagCount");
    const bagDrawerSub = document.getElementById("bagDrawerSub");
    const bagItemsList = document.getElementById("bagItemsList");
    const bagFooter = document.getElementById("bagFooter");

    const totalUnits = state.bag.reduce((sum, item) => sum + item.qty, 0);
    bagCount.textContent = String(totalUnits);
    bagDrawerSub.textContent = `${totalUnits} item${totalUnits === 1 ? "" : "s"} selected`;

    if (state.bag.length === 0) {
      bagItemsList.innerHTML = `
        <div class="bag-empty">
          <p><strong>Your Mr Bismark iStore bag is empty.</strong></p>
          <p style="font-size:13px;">Explore iPhone, MacBook, iPad, Watch, or MagSafe accessories to get started.</p>
        </div>
      `;
      bagFooter.setAttribute("hidden", "");
      return;
    }

    bagFooter.removeAttribute("hidden");
    bagItemsList.innerHTML = state.bag
      .map(
        (item) => `
      <div class="bag-item">
        <div class="bag-item-thumb">
          ${window.StudioArt.renderProduct(item.category, item.colorHex, item.id)}
        </div>
        <div>
          <p class="bag-item-title">${item.name}</p>
          <div class="bag-item-meta">${item.colorName} &bull; ${item.variantLabel}</div>
          <div class="qty-controls">
            <button type="button" data-qty-delta="${item.sku}:-1" aria-label="Decrease quantity">&minus;</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-delta="${item.sku}:1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="bag-item-right">
          <strong>${formatMoney(item.usd * item.qty)}</strong>
          <button type="button" class="remove-item-btn" data-remove-sku="${item.sku}">Remove</button>
        </div>
      </div>
    `
      )
      .join("");

    const subtotalUsd = state.bag.reduce((sum, item) => sum + item.usd * item.qty, 0);
    const discountUsd = state.promoApplied ? subtotalUsd * promoRate : 0;
    const finalUsd = subtotalUsd - discountUsd;

    document.getElementById("bagSubtotal").textContent = formatMoney(subtotalUsd);
    const discountRow = document.getElementById("bagDiscountRow");
    if (state.promoApplied) {
      discountRow.removeAttribute("hidden");
      document.getElementById("bagDiscount").textContent = `-${formatMoney(discountUsd)}`;
    } else {
      discountRow.setAttribute("hidden", "");
    }
    document.getElementById("bagTotal").textContent = formatMoney(finalUsd);
  }

  document.getElementById("bagItemsList").addEventListener("click", (e) => {
    const qtyBtn = e.target.closest("[data-qty-delta]");
    if (qtyBtn) {
      const [sku, deltaStr] = qtyBtn.dataset.qtyDelta.split(":");
      const item = state.bag.find((i) => i.sku === sku);
      if (!item) return;
      item.qty += Number(deltaStr);
      if (item.qty <= 0) {
        state.bag = state.bag.filter((i) => i.sku !== sku);
      }
      saveBag();
      renderBag();
      return;
    }

    const remBtn = e.target.closest("[data-remove-sku]");
    if (remBtn) {
      const sku = remBtn.dataset.removeSku;
      state.bag = state.bag.filter((i) => i.sku !== sku);
      saveBag();
      renderBag();
    }
  });

  document.getElementById("applyPromoBtn").addEventListener("click", () => {
    const code = document.getElementById("promoCodeInput").value.trim().toUpperCase();
    const status = document.getElementById("promoStatus");
    if (code === promoCode) {
      state.promoApplied = true;
      status.textContent = `Code ${promoCode} applied — 10% Mr Bismark Welcome Discount active!`;
      renderBag();
    } else {
      state.promoApplied = false;
      status.textContent = `Invalid code. Try ${promoCode} for 10% off.`;
      renderBag();
    }
  });

  document.getElementById("placeOrderBtn").addEventListener("click", () => {
    const fb = document.getElementById("checkoutFeedback");
    const ref = `MBI-${Math.floor(100000 + Math.random() * 900000)}`;
    const totalStr = document.getElementById("bagTotal").textContent;
    fb.textContent = `Order ${ref} reserved (${totalStr})! Our Accra/Kumasi dispatch team will confirm pickup or same-day delivery shortly.`;
    fb.removeAttribute("hidden");
    state.bag = [];
    state.promoApplied = false;
    saveBag();
    renderBag();
    // Keep feedback visible even when footer hides on empty bag by showing toast too
    showToast(`Order ${ref} confirmed (${totalStr})!`);
  });

  document.getElementById("whatsappOrderBtn").addEventListener("click", () => {
    const lines = state.bag.map((i) => `• ${i.qty}x ${i.name} (${i.variantLabel}, ${i.colorName}) - ${formatMoney(i.usd * i.qty)}`);
    const totalStr = document.getElementById("bagTotal").textContent;
    const summary = `Hello Mr Bismark iStore! I would like to order:\n${lines.join("\n")}\nTotal: ${totalStr}`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    showToast("WhatsApp order summary copied to clipboard!");
  });

  /* ---------- Trade-In Estimator ---------- */
  const tradeDevice = document.getElementById("tradeDevice");
  const tradeStorage = document.getElementById("tradeStorage");
  const tradeCondition = document.getElementById("tradeCondition");

  function updateTradeEstimate() {
    const baseUsd = Number(tradeDevice.value);
    const storageMult = Number(tradeStorage.value);
    const condMult = Number(tradeCondition.value);
    const estUsd = Math.round(baseUsd * storageMult * condMult);
    document.getElementById("tradeEstimateValue").textContent = formatMoney(estUsd);
  }

  [tradeDevice, tradeStorage, tradeCondition].forEach((sel) => {
    sel.addEventListener("change", updateTradeEstimate);
  });

  document.getElementById("tradeInForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const deviceLabel = tradeDevice.options[tradeDevice.selectedIndex].text;
    const est = document.getElementById("tradeEstimateValue").textContent;
    const fb = document.getElementById("tradeInFeedback");
    fb.textContent = `Trade-in pass locked for ${deviceLabel} at an estimated ${est}. Present this estimate at Mr Bismark iStore Accra or Kumasi within 7 days.`;
    fb.removeAttribute("hidden");
    showToast("Trade-in estimate locked!");
  });

  /* ---------- Corporate RFQ Form ---------- */
  document.getElementById("rfqForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rfqName").value.trim();
    const qty = document.getElementById("rfqQty").value;
    const ref = `RFQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const fb = document.getElementById("rfqFeedback");
    fb.textContent = `Quote ${ref} received for ${name} (${qty} units). Our Business Desk will send your official pro-forma invoice within 2 business hours.`;
    fb.removeAttribute("hidden");
    e.target.reset();
    showToast(`Quote request ${ref} submitted!`);
  });

  /* ---------- Warranty Checker ---------- */
  document.getElementById("warrantyForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const serial = document.getElementById("warrantySerialInput").value.trim().toUpperCase();
    const res = document.getElementById("warrantyResult");
    if (serial.length < 6) {
      res.style.borderLeftColor = "#d97706";
      res.innerHTML = `<strong>Serial too short:</strong> Please enter a valid Mr Bismark iStore receipt ID (e.g. <code>MBI-2026-PRO</code>) or 10+ character Apple serial number.`;
      res.removeAttribute("hidden");
      return;
    }
    res.style.borderLeftColor = "#16a34a";
    res.innerHTML = `<strong>Active Coverage Confirmed (${serial}):</strong> Eligible for Mr Bismark iStore 1-Year Hardware Warranty &amp; Priority Diagnostics at Accra and Kumasi service desks (Valid through Dec 2027).`;
    res.removeAttribute("hidden");
  });

  /* ---------- Guide Modal ---------- */
  const guideModalBackdrop = document.getElementById("guideModalBackdrop");
  const guideModalContent = document.getElementById("guideModalContent");

  document.querySelectorAll(".open-guide-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = guides[btn.dataset.guide];
      if (!g) return;
      guideModalContent.innerHTML = `
        <span class="section-kicker">${g.kicker}</span>
        <h2 id="guideModalTitle" style="margin:0 0 14px;">${g.title}</h2>
        ${g.paragraphs.map((p) => `<p style="color:var(--ink-muted); font-size:15px; line-height:1.65;">${p}</p>`).join("")}
      `;
      guideModalBackdrop.removeAttribute("hidden");
    });
  });

  document.getElementById("closeGuideModal").addEventListener("click", () => {
    guideModalBackdrop.setAttribute("hidden", "");
  });
  guideModalBackdrop.addEventListener("click", (e) => {
    if (e.target === guideModalBackdrop) guideModalBackdrop.setAttribute("hidden", "");
  });

  /* ---------- Callback & Newsletter Forms ---------- */
  document.getElementById("callbackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("cbName").value.trim();
    const branch = document.getElementById("cbBranch").value;
    const fb = document.getElementById("callbackFeedback");
    fb.textContent = `Thanks ${name}! A specialist from our ${branch} desk will reach out within 15 minutes during store hours.`;
    fb.removeAttribute("hidden");
    e.target.reset();
    showToast("Callback scheduled!");
  });

  document.getElementById("newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value.trim();
    const fb = document.getElementById("newsletterFeedback");
    fb.textContent = `${email} subscribed to Mr Bismark iStore launch alerts & member offers.`;
    fb.removeAttribute("hidden");
    e.target.reset();
    showToast("Subscribed to launch alerts!");
  });

  /* ---------- Escape Key Closes Modals/Drawer ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      productModalBackdrop.setAttribute("hidden", "");
      guideModalBackdrop.setAttribute("hidden", "");
      closeBagDrawer();
    }
  });

  /* ---------- Init ---------- */
  initStudioArt();
  updateTradeEstimate();
  renderCatalog();
  renderBag();
})();

