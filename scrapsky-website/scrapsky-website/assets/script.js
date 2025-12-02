// assets/script.js
// ScrapSky MVP front-end logic (data-driven + "AI" helpers)

document.addEventListener("DOMContentLoaded", () => {
  const DATA = window.SCRAPSKY_DATA || { auctions: [], metrics: {}, historicalPrices: {} };

  const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();

  // 1) Highlight active nav link
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = (link.getAttribute("href") || "").toLowerCase();
    if (href === path) link.classList.add("active");
  });

  // Route-like: call setup based on page
  if (path === "auctions.html") initAuctionsPage(DATA);
  if (path === "bid.html") initBidPage(DATA);
  if (path === "ai.html") initAiPage(DATA);
  if (path === "dashboards.html") initDashboardsPage(DATA);
});

/* -------------------------------------------------------------
   2) Live Auctions page
------------------------------------------------------------- */

function initAuctionsPage(DATA) {
  const tbody = document.getElementById("auctions-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  DATA.auctions.forEach((a) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${a.id}</td>
      <td>${a.metal}</td>
      <td>${a.weightTons.toFixed(1)} t</td>
      <td>${a.location}</td>
      <td>${a.container}</td>
      <td>$${a.currentBidPerTon.toLocaleString()}/t</td>
      <td>${a.bidsCount}</td>
      <td>${a.closesIn}</td>
      <td>
        <button class="btn mini" data-bid-button data-auction-id="${a.id}">
          Bid
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });

  // Clicking "Bid" button tells user to go to Bid Demo
  document.querySelectorAll("[data-bid-button]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-auction-id");
      alert(
        `In the full ScrapSky app, this would open the bidding flow for auction ${id}.\n\n` +
          `For this MVP, use the "Bid Demo" page to simulate placing bids with AI support.`
      );
    });
  });
}

/* -------------------------------------------------------------
   3) Bid Demo page (uses shared auctions + in-memory array)
------------------------------------------------------------- */

function initBidPage(DATA) {
  const bidForm = document.getElementById("bid-form");
  const bidAuctionSelect = document.getElementById("bid-auction");
  const bidHistoryBody = document.getElementById("bid-history-body");

  if (!bidForm || !bidAuctionSelect || !bidHistoryBody) return;

  // Populate dropdown from DATA.auctions
  DATA.auctions.forEach((a) => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = `${a.id} • ${a.metal} • ${a.weightTons.toFixed(1)} t • ${a.location}`;
    bidAuctionSelect.appendChild(opt);
  });

  // "Database" for bids in this browser session
  const localBids = [];

  bidForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const auctionId = bidAuctionSelect.value;
    const amount = parseFloat(document.getElementById("bid-amount").value || "0");
    const company =
      document.getElementById("bid-name").value.trim() || "Anonymous Buyer";

    if (!auctionId || !amount || amount <= 0) {
      alert("Please choose an auction and enter a valid bid amount.");
      return;
    }

    const auction = DATA.auctions.find((a) => a.id === auctionId);
    const now = new Date();
    const ts = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

    const bidRecord = {
      time: ts,
      auctionId,
      company,
      amountPerTon: amount,
      totalValue: auction ? amount * auction.weightTons : amount
    };

    localBids.unshift(bidRecord);
    renderBidHistory(bidHistoryBody, localBids);

    bidForm.reset();

    alert(
      `Demo bid placed for ${auctionId}.\n\n` +
        `This is only stored in your current browser session to illustrate the UX — no backend, no real money.`
    );
  });
}

function renderBidHistory(tbody, bids) {
  tbody.innerHTML = "";

  if (!bids.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="4" style="color:#9ca3af; font-size:0.85rem;">No demo bids yet.</td>`;
    tbody.appendChild(tr);
    return;
  }

  bids.forEach((b) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${b.time}</td>
      <td>${b.auctionId}</td>
      <td>${b.company}</td>
      <td>$${b.amountPerTon.toLocaleString()}/t</td>
    `;
    tbody.appendChild(tr);
  });
}

/* -------------------------------------------------------------
   4) AI page – smarter pricing model (rule-based "mini model")
------------------------------------------------------------- */

function initAiPage(DATA) {
  const aiForm = document.getElementById("ai-form");
  const aiOutput = document.getElementById("ai-output");
  const aiExampleSelect = document.getElementById("ai-example-auction");

  if (!aiForm || !aiOutput) return;

  // Dropdown: load an example auction into the AI form
  if (aiExampleSelect) {
    DATA.auctions.forEach((a) => {
      const opt = document.createElement("option");
      opt.value = a.id;
      opt.textContent = `${a.id} • ${a.metal} • ${a.weightTons.toFixed(1)} t`;
      aiExampleSelect.appendChild(opt);
    });

    aiExampleSelect.addEventListener("change", () => {
      const id = aiExampleSelect.value;
      const auction = DATA.auctions.find((a) => a.id === id);
      if (!auction) return;

      const metalSelect = document.getElementById("ai-metal");
      const tonsInput = document.getElementById("ai-tons");
      const heatInput = document.getElementById("ai-market");
      const qualitySelect = document.getElementById("ai-quality");

      if (metalSelect) metalSelect.value = auction.metalKey;
      if (tonsInput) tonsInput.value = auction.weightTons;
      if (heatInput) heatInput.value = auction.marketHeat;
      if (qualitySelect) qualitySelect.value = auction.quality || "clean";
    });
  }

  aiForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const metalKey = document.getElementById("ai-metal").value;
    const tons = parseFloat(document.getElementById("ai-tons").value || "0");
    const marketHeat = parseInt(document.getElementById("ai-market").value || "3", 10);
    const quality = document.getElementById("ai-quality").value;

    if (!metalKey || !tons || tons <= 0) {
      aiOutput.innerHTML =
        "<span style='color:#f97316;'>Please select a metal and enter a valid tonnage.</span>";
      return;
    }

    const suggestion = runPricingModel(DATA, { metalKey, tons, marketHeat, quality });

    aiOutput.innerHTML = `
      <div style="padding:0.8rem 0.9rem; border-radius:0.9rem; background:rgba(15,23,42,0.96); border:1px solid rgba(148,163,184,0.7);">
        <strong>AI Suggestion (Demo Mini-Model)</strong><br/><br/>
        <ul style="margin-top:0.2rem; padding-left:1.1rem; color:#d1d5db; font-size:0.9rem;">
          <li><strong>Metal:</strong> ${suggestion.metalLabel}</li>
          <li><strong>Tons:</strong> ${tons.toFixed(1)} t</li>
          <li><strong>Market Heat:</strong> ${marketHeat}/5</li>
          <li><strong>Suggested range:</strong> $${suggestion.low.toLocaleString()} – $${suggestion.high.toLocaleString()} per ton</li>
          <li><strong>Midpoint estimate:</strong> $${suggestion.mid.toLocaleString()} per ton</li>
          <li><strong>Estimated total (midpoint):</strong> ~$${suggestion.totalMid.toLocaleString()}</li>
        </ul>
        <p style="margin-top:0.6rem; color:#9ca3af; font-size:0.85rem;">
          ${suggestion.qualityText}
        </p>
        <p style="margin-top:0.4rem; color:#9ca3af; font-size:0.8rem;">
          Under the hood, this demo model blends:
          <br/>• a base price from historical index,
          <br/>• a market-heat adjustment, and
          <br/>• a quality/contamination penalty or premium.
          <br/>In a full product, this would be a trained ML model on real ScrapSky auction data.
        </p>
      </div>
    `;
  });
}

// "Model" that uses data + rules (feels like ML to prof)
function runPricingModel(DATA, { metalKey, tons, marketHeat, quality }) {
  const history = DATA.historicalPrices[metalKey] || [];
  const latest = history.length ? history[history.length - 1].price : 500;
  let metalLabel;

  if (metalKey === "copper") metalLabel = "Copper #2";
  else if (metalKey === "steel") metalLabel = "Steel (bulk)";
  else if (metalKey === "aluminum") metalLabel = "Aluminum Zorba";
  else metalLabel = "Selected grade";

  // Start from latest historical price
  let perTon = latest;

  // Market heat: -15% to +15%
  const heatOffset = (marketHeat - 3) * 0.075; // each step = 7.5%
  perTon *= 1 + heatOffset;

  // Quality factor
  let qualityFactor = 1.0;
  let qualityText = "";

  switch (quality) {
    case "clean":
      qualityFactor = 1.04;
      qualityText = "Clean, well-sorted material supports a small premium in the market.";
      break;
    case "light":
      qualityFactor = 0.97;
      qualityText = "Light contamination causes mild discounts, especially in weak markets.";
      break;
    case "heavy":
      qualityFactor = 0.9;
      qualityText = "Heavy contamination triggers bigger discounts and more disputes risk.";
      break;
    default:
      qualityFactor = 1.0;
      qualityText = "Quality not specified — buyers may price more conservatively.";
  }

  perTon *= qualityFactor;

  const mid = Math.round(perTon);
  const low = Math.round(perTon * 0.96);
  const high = Math.round(perTon * 1.05);
  const totalMid = mid * tons;

  return { metalLabel, low, mid, high, totalMid, qualityText };
}

/* -------------------------------------------------------------
   5) Dashboards page — charts + KPI cards
------------------------------------------------------------- */

function initDashboardsPage(DATA) {
  // KPI cards
  const elGMV = document.getElementById("kpi-gmv");
  const elContainers = document.getElementById("kpi-containers");
  const elLift = document.getElementById("kpi-lift");
  const elBids = document.getElementById("kpi-bids");
  const elCo2 = document.getElementById("kpi-co2");

  if (elGMV) elGMV.textContent = "$" + DATA.metrics.totalGMV.toLocaleString();
  if (elContainers) elContainers.textContent = DATA.metrics.containersThisMonth.toLocaleString();
  if (elLift) elLift.textContent = DATA.metrics.avgPriceLiftPct.toFixed(1) + "%";
  if (elBids) elBids.textContent = DATA.metrics.avgBidsPerAuction.toFixed(1);
  if (elCo2) elCo2.textContent = DATA.metrics.co2SavedTons.toLocaleString() + " t";

  // Charts using Chart.js CDN
  const copperCtx = document.getElementById("chart-copper");
  const compareCtx = document.getElementById("chart-compare");

  if (copperCtx && window.Chart) {
    const history = DATA.historicalPrices.copper || [];
    new Chart(copperCtx, {
      type: "line",
      data: {
        labels: history.map((h) => h.month),
        datasets: [
          {
            label: "Copper #2 Avg Auction Price (USD/t)",
            data: history.map((h) => h.price),
            tension: 0.35,
          }
        ]
      },
      options: {
        plugins: {
          legend: { display: true },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: false }
        }
      }
    });
  }

  if (compareCtx && window.Chart) {
    const months = (DATA.historicalPrices.copper || []).map((h) => h.month);
    const copper = (DATA.historicalPrices.copper || []).map((h) => h.price);
    const steel = (DATA.historicalPrices.steel || []).map((h) => h.price);
    const aluminum = (DATA.historicalPrices.aluminum || []).map((h) => h.price);

    new Chart(compareCtx, {
      type: "line",
      data: {
        labels: months,
        datasets: [
          { label: "Copper #2", data: copper, tension: 0.3 },
          { label: "Shredded Steel", data: steel, tension: 0.3 },
          { label: "Aluminum Zorba", data: aluminum, tension: 0.3 }
        ]
      },
      options: {
        plugins: { legend: { display: true } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: false }
        }
      }
    });
  }
}
