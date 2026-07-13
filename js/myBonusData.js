(function () {
  const broker = Object.freeze({ id: "BR-DEMO-001", name: "Alex Morgan", label: "Alex Morgan — Demo Broker" });

  const periods = Object.freeze([
    {
      id: "2026-07",
      label: "July 2026",
      range: "Jul 1–31, 2026",
      calculationStatus: "Estimate in progress",
      currentTier: "2%",
      projectedTier: "2.5%",
      targetRevenue: 56500,
      projectedMonthEndBonus: 1180,
      orders: [
        { id: "DEMO-1042", closedDate: "2026-07-03", customer: "Demo Customer A", route: "Austin, TX → Denver, CO", finalPrice: 14800, bonusBasis: 12000, rate: 0.02, status: "Confirmed", reason: "Closed and included in demo period" },
        { id: "DEMO-1048", closedDate: "2026-07-07", customer: "Demo Customer B", route: "Dallas, TX → Phoenix, AZ", finalPrice: 12100, bonusBasis: 9500, rate: 0.02, status: "Confirmed", reason: "Closed and included in demo period" },
        { id: "DEMO-1053", closedDate: "2026-07-11", customer: "Demo Customer C", route: "Houston, TX → Atlanta, GA", finalPrice: 9400, bonusBasis: 7000, rate: 0.02, status: "Confirmed", reason: "Closed and included in demo period" },
        { id: "DEMO-1057", closedDate: "2026-07-15", customer: "Demo Customer D", route: "San Antonio, TX → Chicago, IL", finalPrice: 13600, bonusBasis: 11000, rate: 0.02, status: "Pending Review", reason: "Payment pending" },
        { id: "DEMO-1061", closedDate: "2026-07-18", customer: "Demo Customer E", route: "Austin, TX → Nashville, TN", finalPrice: 10900, bonusBasis: 8500, rate: 0.02, status: "Pending Review", reason: "Margin review" },
        { id: "DEMO-1064", closedDate: "2026-07-21", customer: "Demo Customer F", route: "Dallas, TX → Tulsa, OK", finalPrice: 6200, bonusBasis: 0, rate: 0, status: "Excluded", reason: "Cancelled adjustment" },
      ],
    },
    {
      id: "2026-06",
      label: "June 2026 — all pending",
      range: "Jun 1–30, 2026",
      calculationStatus: "Awaiting review",
      currentTier: "2%",
      projectedTier: "2%",
      targetRevenue: 50000,
      projectedMonthEndBonus: 500,
      orders: [
        { id: "DEMO-0991", closedDate: "2026-06-08", customer: "Demo Customer G", route: "Austin, TX → Miami, FL", finalPrice: 11900, bonusBasis: 9000, rate: 0.02, status: "Pending Review", reason: "Payment pending" },
        { id: "DEMO-0998", closedDate: "2026-06-17", customer: "Demo Customer H", route: "Dallas, TX → Memphis, TN", finalPrice: 10400, bonusBasis: 8000, rate: 0.02, status: "Pending Review", reason: "Margin review" },
        { id: "DEMO-1005", closedDate: "2026-06-26", customer: "Demo Customer I", route: "Houston, TX → Orlando, FL", finalPrice: 10100, bonusBasis: 8000, rate: 0.02, status: "Pending Review", reason: "Payment pending" },
      ],
    },
    {
      id: "2026-05",
      label: "May 2026 — no closed orders",
      range: "May 1–31, 2026",
      calculationStatus: "No closed orders",
      currentTier: "0%",
      projectedTier: "0%",
      targetRevenue: 50000,
      projectedMonthEndBonus: 0,
      orders: [],
    },
    {
      id: "2026-04",
      label: "April 2026 — unavailable",
      range: "Apr 1–30, 2026",
      calculationStatus: "Calculation unavailable",
      unavailable: true,
      currentTier: null,
      projectedTier: null,
      targetRevenue: null,
      projectedMonthEndBonus: null,
      orders: [],
    },
    {
      id: "2026-03",
      label: "March 2026 — tier unavailable",
      range: "Mar 1–31, 2026",
      calculationStatus: "Tier data unavailable",
      currentTier: null,
      projectedTier: null,
      targetRevenue: null,
      projectedMonthEndBonus: 300,
      orders: [
        { id: "DEMO-0872", closedDate: "2026-03-14", customer: "Demo Customer J", route: "Austin, TX → Santa Fe, NM", finalPrice: 18800, bonusBasis: 15000, rate: 0.02, status: "Confirmed", reason: "Closed and included in demo period" },
      ],
    },
  ]);

  window.MyBonusMockData = Object.freeze({ broker, periods, defaultPeriodId: "2026-07" });
})();
