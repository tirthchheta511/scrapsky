// assets/data.js
// Central mock dataset to power the ScrapSky MVP

window.SCRAPSKY_DATA = {
  auctions: [
    {
      id: "SS-1024",
      metal: "Copper #2",
      metalKey: "copper",
      weightTons: 24.8,
      location: "Newark, NJ, USA",
      container: "20 ft",
      marketHeat: 4,             // 1–5 (market demand)
      quality: "clean",          // clean | light | heavy
      currentBidPerTon: 6425,
      minPricePerTon: 6300,
      bidsCount: 37,
      closesIn: "01:12:34"
    },
    {
      id: "SS-1041",
      metal: "Shredded Steel (211)",
      metalKey: "steel",
      weightTons: 26.1,
      location: "Houston, TX, USA",
      container: "40 ft",
      marketHeat: 3,
      quality: "light",
      currentBidPerTon: 415,
      minPricePerTon: 400,
      bidsCount: 22,
      closesIn: "02:47:09"
    },
    {
      id: "SS-1073",
      metal: "Mixed HMS 1/2",
      metalKey: "steel",
      weightTons: 27.2,
      location: "Los Angeles, CA, USA",
      container: "40 ft",
      marketHeat: 5,
      quality: "heavy",
      currentBidPerTon: 395,
      minPricePerTon: 380,
      bidsCount: 31,
      closesIn: "00:34:51"
    },
    {
      id: "SS-1105",
      metal: "Aluminum Zorba",
      metalKey: "aluminum",
      weightTons: 23.4,
      location: "Savannah, GA, USA",
      container: "20 ft",
      marketHeat: 3,
      quality: "clean",
      currentBidPerTon: 1360,
      minPricePerTon: 1320,
      bidsCount: 19,
      closesIn: "05:07:11"
    }
  ],

  // Fake dashboard metrics
  metrics: {
    totalGMV: 9_150_000,              // USD
    containersThisMonth: 142,
    avgPriceLiftPct: 7.4,             // above supplier minimum
    avgBidsPerAuction: 29.3,
    co2SavedTons: 18250,              // tons CO2
    activeSuppliers: 63,
    activeBuyers: 81
  },

  // Simple price history for charts (monthly)
  historicalPrices: {
    copper: [
      { month: "May", price: 6120 },
      { month: "Jun", price: 6180 },
      { month: "Jul", price: 6275 },
      { month: "Aug", price: 6340 },
      { month: "Sep", price: 6395 },
      { month: "Oct", price: 6450 }
    ],
    steel: [
      { month: "May", price: 380 },
      { month: "Jun", price: 392 },
      { month: "Jul", price: 401 },
      { month: "Aug", price: 408 },
      { month: "Sep", price: 413 },
      { month: "Oct", price: 417 }
    ],
    aluminum: [
      { month: "May", price: 1260 },
      { month: "Jun", price: 1295 },
      { month: "Jul", price: 1310 },
      { month: "Aug", price: 1335 },
      { month: "Sep", price: 1350 },
      { month: "Oct", price: 1375 }
    ]
  }
};
