const grid = document.querySelector("#offerGrid");
const primaryCta = document.querySelector("#primaryCta");

init();

async function init() {
  try {
    const offers = await getOffers();
    renderOffers(offers);
  } catch {
    grid.innerHTML = `<p class="empty">Affiliate resources are not available right now.</p>`;
  }
}

function renderOffers(offers) {
  const activeOffers = offers.filter((offer) => offer.active && offer.url);
  const featured = activeOffers.find((offer) => offer.featured) || activeOffers[0];

  if (featured) {
    primaryCta.href = withTracking(featured.url, featured.id, "hero");
    primaryCta.textContent = featured.cta;
  }

  if (activeOffers.length === 0) {
    grid.innerHTML = `<p class="empty">Add affiliate URLs in config/affiliate-offers.json to publish resources here.</p>`;
    return;
  }

  grid.innerHTML = activeOffers.map((offer) => {
    const url = withTracking(offer.url, offer.id, "landing-card");
    const featuredClass = offer.featured ? " featured" : "";
    return `
      <article class="offer${featuredClass}">
        <div class="offer-topline">
          <span>${escapeHtml(offer.category || "Resource")}</span>
          ${offer.featured ? "<b>Featured</b>" : ""}
        </div>
        <h3>${escapeHtml(offer.name)}</h3>
        <p>${escapeHtml(offer.headline)}</p>
        <a class="offer-link" href="${escapeHtml(url)}" target="_blank" rel="sponsored noopener">${escapeHtml(offer.cta)}</a>
        <small>${escapeHtml(offer.commission || "Affiliate link")}</small>
      </article>
    `;
  }).join("");
}

function withTracking(url, offerId, slot) {
  const parsed = new URL(url, window.location.href);
  parsed.searchParams.set("utm_source", "landing_page");
  parsed.searchParams.set("utm_medium", "affiliate");
  parsed.searchParams.set("utm_campaign", "ai_creator_toolkit");
  parsed.searchParams.set("utm_content", `${offerId}-${slot}`);
  return parsed.toString();
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed: ${url}`);
  return response.json();
}

async function getOffers() {
  try {
    return await getJson("api/affiliate-offers");
  } catch {
    return getJson("affiliate-offers.json");
  }
}
