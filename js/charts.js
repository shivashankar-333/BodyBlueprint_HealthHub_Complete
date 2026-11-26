/**
 * BodyBlueprint - HealthHub Chart.js Visualizations
 */

const HealthCharts = {
  hydrationChart: null,
  sleepChart: null,
  macroChart: null,

  initCharts: function() {
    this.renderHydrationChart();
    this.renderSleepChart();
    this.renderMacroChart();
  },

  renderHydrationChart: function() {
    const ctx = document.getElementById('chart-hydration');
    if (!ctx) return;

    if (this.hydrationChart) {
      this.hydrationChart.destroy();
    }

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
    const data = [2100, 2400, 1900, 2600, 2500, 2200, AppState.data.water.current];

    this.hydrationChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [{
          label: 'Water Intake (ml)',
          data: data,
          backgroundColor: '#0ea5e9',
          borderRadius: 8,
          borderSkipped: false,
        }, {
          label: 'Daily Target (2500ml)',
          data: [2500, 2500, 2500, 2500, 2500, 2500, 2500],
          type: 'line',
          borderColor: '#38bdf8',
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
        }
      }
    });
  },

  renderSleepChart: function() {
    const ctx = document.getElementById('chart-sleep');
    if (!ctx) return;

    if (this.sleepChart) {
      this.sleepChart.destroy();
    }

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
    const data = [7.2, 6.8, 7.5, 6.0, 8.0, 7.8, AppState.data.sleep.durationHours];

    this.sleepChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          label: 'Sleep Duration (hrs)',
          data: data,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.15)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#c084fc',
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
          y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' }, min: 4, max: 10 }
        }
      }
    });
  },

  renderMacroChart: function() {
    const ctx = document.getElementById('chart-macros');
    if (!ctx) return;

    if (this.macroChart) {
      this.macroChart.destroy();
    }

    const protein = AppState.data.nutrition.protein || 90;
    const carbs = AppState.data.nutrition.carbs || 180;
    const fat = AppState.data.nutrition.fat || 50;

    this.macroChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Protein (g)', 'Carbs (g)', 'Fats (g)'],
        datasets: [{
          data: [protein, carbs, fat],
          backgroundColor: ['#10b981', '#0ea5e9', '#f59e0b'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: '#94a3b8' } }
        },
        cutout: '70%'
      }
    });
  },

  updateAllCharts: function() {
    this.renderHydrationChart();
    this.renderSleepChart();
    this.renderMacroChart();
  }
};
