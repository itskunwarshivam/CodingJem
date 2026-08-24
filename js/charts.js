// Visual Analytics and Dashboard Chart Manager
// Configures and mounts interactive data representations using Chart.js.

const ChartManager = {
  instances: {},

  destroyChart(id) {
    if (this.instances[id]) {
      this.instances[id].destroy();
      delete this.instances[id];
    }
  },

  // Renders a line chart for mandi price trends over a simulated week
  renderPriceTrend(canvasId, commodity, rawMandiData) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    // Generate simulated 7-day data around the modal price
    const baseModal = rawMandiData[0]?.modal || 2500;
    const labels = ["16 Aug", "17 Aug", "18 Aug", "19 Aug", "20 Aug", "21 Aug", "Today"];
    
    // Create random walkthrough trend line
    let current = baseModal * 0.96;
    const trendValues = labels.map((_, i) => {
      if (i === labels.length - 1) return baseModal;
      current = current * (1 + (Math.random() * 0.025 - 0.008));
      return Math.round(current);
    });

    const isRising = baseModal >= trendValues[0];
    const accentColor = isRising ? "#22C55E" : "#EF4444"; // Fresh Green vs Red
    
    const gradient = ctx.getContext("2d").createLinearGradient(0, 0, 0, 250);
    gradient.addColorStop(0, `${accentColor}25`); // 15% opacity
    gradient.addColorStop(1, `${accentColor}00`);

    this.instances[canvasId] = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [
          {
            label: `${commodity} Price (â‚¹/Q)`,
            data: trendValues,
            borderColor: accentColor,
            borderWidth: 2,
            pointBackgroundColor: accentColor,
            pointBorderColor: "#F8FAFC",
            pointRadius: 4,
            pointHoverRadius: 6,
            fill: true,
            backgroundColor: gradient,
            tension: 0.35
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1E293B",
            titleColor: "#F8FAFC",
            bodyColor: "#22C55E",
            borderColor: "#334155",
            borderWidth: 1,
            displayColors: false
          }
        },
        scales: {
          x: {
            grid: { color: "rgba(51, 65, 85, 0.25)" },
            ticks: { color: "#94A3B8", font: { family: "Outfit" } }
          },
          y: {
            grid: { color: "rgba(51, 65, 85, 0.25)" },
            ticks: { color: "#94A3B8", font: { family: "Outfit" } }
          }
        }
      }
    });
  },

  // Renders a bar chart comparing local mandi listings
  renderMandiComparison(canvasId, mandiData) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const labels = mandiData.map(d => d.market);
    const modals = mandiData.map(d => d.modal);
    const arrivals = mandiData.map(d => d.arrival);

    this.instances[canvasId] = new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Mandi Price (â‚¹/Q)",
            data: modals,
            backgroundColor: "rgba(245, 158, 11, 0.8)", // Market Average (Amber)
            borderColor: "#F59E0B",
            borderWidth: 1,
            borderRadius: 6,
            yAxisID: "y"
          },
          {
            label: "Arrival Volume (Q)",
            data: arrivals,
            backgroundColor: "rgba(100, 116, 139, 0.45)", // Volume (Slate Gray)
            borderColor: "#64748B",
            borderWidth: 1,
            borderRadius: 6,
            yAxisID: "y1",
            type: "bar"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: "#94A3B8", font: { family: "Outfit" } }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#94A3B8" }
          },
          y: {
            position: "left",
            grid: { color: "rgba(51, 65, 85, 0.25)" },
            ticks: { color: "#94A3B8" }
          },
          y1: {
            position: "right",
            grid: { display: false },
            ticks: { color: "#94A3B8" }
          }
        }
      }
    });
  },

  // Shows the potential profit from storage vs selling now
  renderStorageComparison(canvasId, data) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    this.instances[canvasId] = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Sell Now (Net)", "Store & Sell Later (Net)"],
        datasets: [{
          data: [data.sellNowNet, data.storeNet],
          backgroundColor: ["rgba(239, 68, 68, 0.75)", "rgba(34, 197, 94, 0.8)"], // Red vs Fresh Green
          borderColor: ["#EF4444", "#22C55E"],
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#F8FAFC" } },
          y: {
            grid: { color: "rgba(51, 65, 85, 0.25)" },
            ticks: { color: "#94A3B8" }
          }
        }
      }
    });
  },

  // Renders the Admin metrics charts
  renderAdminAnalytics(volumeCanvasId, realizationCanvasId, demandCanvasId, stats) {
    // 1. Transaction Volumes
    this.destroyChart(volumeCanvasId);
    const vCtx = document.getElementById(volumeCanvasId);
    if (vCtx) {
      this.instances[volumeCanvasId] = new Chart(vCtx, {
        type: "line",
        data: {
          labels: ["Jun", "Jul", "Aug"],
          datasets: [{
            label: "Traded Value (â‚¹ Lakhs)",
            data: stats.monthlyVolume || [12.4, 25.8, stats.totalValueLakhs || 3.9],
            borderColor: "#0EA5E9", // Historical Price (Sky Blue)
            backgroundColor: "rgba(14, 165, 233, 0.1)",
            tension: 0.3,
            fill: true,
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: "#94A3B8" } },
            y: { ticks: { color: "#94A3B8" } }
          }
        }
      });
    }

    // 2. Farmer Realization
    this.destroyChart(realizationCanvasId);
    const rCtx = document.getElementById(realizationCanvasId);
    if (rCtx) {
      this.instances[realizationCanvasId] = new Chart(rCtx, {
        type: "bar",
        data: {
          labels: ["Avg Mandi Price", "CodingJem Realized Price"],
          datasets: [{
            data: [stats.avgMandiPrice || 2350, stats.avgRealizedPrice || 2560],
            backgroundColor: ["rgba(245, 158, 11, 0.7)", "rgba(34, 197, 94, 0.8)"], // Market Avg (Amber) vs Current Price (Fresh Green)
            borderColor: ["#F59E0B", "#22C55E"],
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: "#94A3B8" } },
            y: { ticks: { color: "#94A3B8" } }
          }
        }
      });
    }

    // 3. Commodity Demands
    this.destroyChart(demandCanvasId);
    const dCtx = document.getElementById(demandCanvasId);
    if (dCtx) {
      this.instances[demandCanvasId] = new Chart(dCtx, {
        type: "doughnut",
        data: {
          labels: Object.keys(stats.cropShares || { "Wheat": 65, "Paddy": 35 }),
          datasets: [{
            data: Object.values(stats.cropShares || { 65: 65, 35: 35 }),
            backgroundColor: ["#0EA5E9", "#22C55E", "#84CC16", "#FACC15"], // Blue, Green, Lime, Golden Yellow
            borderWidth: 1,
            borderColor: "#1E293B"
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#94A3B8", font: { size: 10 } }
            }
          }
        }
      });
    }
  }
};

