async function loadCatalog() {
  const grid = document.getElementById("catalog-grid");
  try {
    const res = await fetch("catalog.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    renderItems(items, "all");

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderItems(items, btn.dataset.filter || "all");
      });
    });
  } catch (err) {
    grid.innerHTML = '<div class="loading">Unable to load catalog.json (' + err.message + ').</div>';
  }
}

function formatUsd(val) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(val);
}

function renderItems(items, filter) {
  const grid = document.getElementById("catalog-grid");
  const filtered = filter === "all" ? items : items.filter((i) => i.category === filter);
  if (!filtered.length) {
    grid.innerHTML = '<div class="loading">No approved items in this category yet.</div>';
    return;
  }
  grid.innerHTML = filtered
    .map((item) => {
      const specs = item.specs || {};
      const ndaaBadge = specs.ndaa_compliant ? '<span class="badge badge-green">NDAA / TAA</span>' : '<span class="badge">Local AI PoE</span>';
      const buyBtn = item.stripe_payment_link
        ? '<a class="btn btn-primary" href="' + item.stripe_payment_link + '" target="_blank" rel="noopener noreferrer">Buy Now — Stripe</a>'
        : '<a class="btn btn-secondary" href="mailto:john@gd3co.net?subject=Order%20' + encodeURIComponent(item.sku_code) + '">Request Invoice</a>';

      return (
        '<article class="sku-card">' +
        (item.image_path ? '<img src="' + item.image_path + '" alt="' + item.title + '" />' : '') +
        '<div class="sku-body">' +
        '<div class="sku-badges">' + ndaaBadge + '<span class="badge badge-green">Policy-Verified</span></div>' +
        '<h3 class="sku-title">' + item.title + '</h3>' +
        (item.subtitle ? '<div class="sku-sub">' + item.subtitle + '</div>' : '') +
        '<p class="sku-desc">' + item.description + '</p>' +
        '<ul class="sku-specs">' +
        (specs.cameras ? '<li><strong>Cameras:</strong> ' + specs.cameras + '</li>' : '') +
        (specs.nvr ? '<li><strong>NVR Hub:</strong> ' + specs.nvr + '</li>' : '') +
        (specs.est_c2d_install ? '<li><strong>Est. Licensed NV C-2d Install:</strong> ' + specs.est_c2d_install + '</li>' : '') +
        '</ul>' +
        '<div class="sku-footer">' +
        '<div class="sku-price">' + formatUsd(item.retail_price_usd) + '<small>Hardware + Remote Commissioning</small></div>' +
        buyBtn +
        '</div>' +
        '</div>' +
        '</article>'
      );
    })
    .join("");
}

loadCatalog();
