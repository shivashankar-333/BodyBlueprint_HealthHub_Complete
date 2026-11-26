/**
 * BodyBlueprint - Master State & Application Controller
 */

const AppState = {
  currentView: 'website', // 'website' | 'app'

  data: {
    profile: {
      name: 'Alex Johnson',
      age: 24,
      gender: 'male',
      height: 175, // cm
      weight: 68   // kg
    },
    bmi: {
      bmi: 22.2,
      category: 'Normal / Healthy',
      color: 'text-emerald-400 border-emerald-400/30 bg-emerald-500/10',
      advice: 'Great job! Maintain your current balanced lifestyle, hydration, and exercise.',
      bmr: 1650,
      idealRange: '56.7 - 76.3 kg'
    },
    water: {
      current: 1750,
      target: 2500
    },
    sleep: {
      bedtime: '23:00',
      wakeTime: '06:45',
      durationHours: 7.8,
      quality: 4
    },
    activity: {
      steps: 6420,
      stepTarget: 8000,
      totalCaloriesBurned: 340,
      totalActiveMinutes: 35,
      logs: [
        { id: 1, name: 'Morning Jog', durationMins: 25, type: 'running', calories: 220, timestamp: '07:30 AM' },
        { id: 2, name: 'Brisk Walk', durationMins: 10, type: 'walking', calories: 45, timestamp: '12:15 PM' }
      ]
    },
    nutrition: {
      targetCalories: 2100,
      consumedCalories: 1450,
      protein: 85,
      carbs: 160,
      fat: 45,
      meals: [
        { id: 1, name: 'Oatmeal & Berries + Protein Shake', calories: 450, protein: 35, carbs: 55, fat: 8, time: '08:15 AM' },
        { id: 2, name: 'Grilled Chicken Salad with Quinoa', calories: 650, protein: 42, carbs: 60, fat: 22, time: '01:00 PM' },
        { id: 3, name: 'Greek Yogurt & Almonds', calories: 350, protein: 18, carbs: 20, fat: 15, time: '04:30 PM' }
      ]
    },
    records: [
      { id: 1, title: 'Annual Health Checkup', date: '2026-10-15', provider: 'City Care Clinic', summary: 'All parameters normal. Vitamin D slightly low (24 ng/mL). Recommended daily morning sunlight.' },
      { id: 2, title: 'Lipid Panel & CBC', date: '2026-06-10', provider: 'Apex Diagnostics', summary: 'Total Cholesterol: 175 mg/dL (Normal). Fasting Glucose: 88 mg/dL (Optimal).' }
    ],
    blueprintScore: 82
  },

  // Save to LocalStorage
  save: function() {
    localStorage.setItem('bodyblueprint_state', JSON.stringify(this.data));
  },

  // Load from LocalStorage
  load: function() {
    const saved = localStorage.getItem('bodyblueprint_state');
    if (saved) {
      try {
        this.data = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved state, using defaults');
      }
    }
  },

  // Reset to Demo Data
  resetDemoData: function() {
    localStorage.removeItem('bodyblueprint_state');
    location.reload();
  },

  // Switch between Website Landing Page and App Dashboard
  switchView: function(view) {
    this.currentView = view;
    const websiteEl = document.getElementById('website-view');
    const appEl = document.getElementById('app-view');
    const toggleBtnText = document.getElementById('view-toggle-text');
    const toggleBtnIcon = document.getElementById('view-toggle-icon');

    if (view === 'app') {
      if (websiteEl) websiteEl.classList.add('hidden');
      if (appEl) appEl.classList.remove('hidden');
      if (toggleBtnText) toggleBtnText.innerText = 'View Website';
      if (toggleBtnIcon) toggleBtnIcon.innerText = '🌐';
      setTimeout(() => HealthCharts.updateAllCharts(), 100);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (appEl) appEl.classList.add('hidden');
      if (websiteEl) websiteEl.classList.remove('hidden');
      if (toggleBtnText) toggleBtnText.innerText = 'Launch App';
      if (toggleBtnIcon) toggleBtnIcon.innerText = '⚡';
      this.renderMiniPreview();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  toggleView: function() {
    this.switchView(this.currentView === 'website' ? 'app' : 'website');
  },

  launchAppToTab: function(tabId) {
    this.switchView('app');
    this.switchTab(tabId);
  },

  renderMiniPreview: function() {
    const heroScore = document.getElementById('hero-blueprint-score');
    const heroScoreCircle = document.getElementById('hero-score-circle');
    const heroWater = document.getElementById('hero-water-stat');
    const heroSleep = document.getElementById('hero-sleep-stat');
    const heroSteps = document.getElementById('hero-steps-stat');
    const heroCals = document.getElementById('hero-cals-stat');

    if (heroScore) heroScore.innerText = this.data.blueprintScore;
    if (heroScoreCircle) {
      const offset = 283 - (283 * this.data.blueprintScore) / 100;
      heroScoreCircle.style.strokeDashoffset = offset;
    }
    if (heroWater) heroWater.innerText = `${this.data.water.current} / ${this.data.water.target} ml`;
    if (heroSleep) heroSleep.innerText = `${this.data.sleep.durationHours} hrs`;
    if (heroSteps) heroSteps.innerText = `${this.data.activity.steps.toLocaleString()} steps`;
    if (heroCals) heroCals.innerText = `${this.data.nutrition.consumedCalories} / ${this.data.nutrition.targetCalories} kcal`;
  },

  // Health Blueprint Algorithm: Calculates aggregated 0-100 score
  updateBlueprintScore: function() {
    // 1. Water component (max 20 points)
    const waterScore = Math.min(20, (this.data.water.current / Math.max(1, this.data.water.target)) * 20);

    // 2. Sleep component (max 25 points) - optimal 7.0 to 9.0 hours
    let sleepScore = 0;
    const hrs = this.data.sleep.durationHours;
    if (hrs >= 7 && hrs <= 9) sleepScore = 25;
    else if (hrs >= 6) sleepScore = 20;
    else if (hrs >= 5) sleepScore = 14;
    else sleepScore = 8;

    // 3. Activity component (max 25 points)
    const stepRatio = Math.min(1, this.data.activity.steps / Math.max(1, this.data.activity.stepTarget));
    const activeRatio = Math.min(1, this.data.activity.totalActiveMinutes / 30);
    const activityScore = Math.min(25, (stepRatio * 15) + (activeRatio * 10));

    // 4. Nutrition component (max 15 points)
    const calDiff = Math.abs(this.data.nutrition.consumedCalories - this.data.nutrition.targetCalories);
    let nutritionScore = 15;
    if (calDiff > 500) nutritionScore = 8;
    else if (calDiff > 250) nutritionScore = 12;

    // 5. BMI component (max 15 points)
    let bmiScore = 15;
    if (this.data.bmi) {
      if (this.data.bmi.bmi < 18.5 || this.data.bmi.bmi >= 30) bmiScore = 8;
      else if (this.data.bmi.bmi >= 25) bmiScore = 11;
    }

    const totalScore = Math.round(waterScore + sleepScore + activityScore + nutritionScore + bmiScore);
    this.data.blueprintScore = Math.max(10, Math.min(100, totalScore));
    this.save();
    this.renderBlueprintScore();
    this.renderMiniPreview();
  },

  renderBlueprintScore: function() {
    const scoreEl = document.getElementById('blueprint-score-val');
    const ringEl = document.getElementById('blueprint-score-circle');
    const badgeEl = document.getElementById('blueprint-score-badge');

    const score = this.data.blueprintScore;

    if (scoreEl) scoreEl.innerText = score;
    if (ringEl) {
      const offset = 283 - (283 * score) / 100;
      ringEl.style.strokeDashoffset = offset;
    }
    if (badgeEl) {
      if (score >= 80) {
        badgeEl.innerText = 'Optimal Vitality';
        badgeEl.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      } else if (score >= 60) {
        badgeEl.innerText = 'Good Progress';
        badgeEl.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20';
      } else {
        badgeEl.innerText = 'Needs Attention';
        badgeEl.className = 'text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20';
      }
    }
  },

  renderMedicalRecords: function() {
    const container = document.getElementById('medical-records-list');
    if (!container) return;

    if (this.data.records.length === 0) {
      container.innerHTML = `<p class="col-span-2 text-center text-slate-400 py-8">No medical records uploaded yet.</p>`;
      return;
    }

    container.innerHTML = this.data.records.map(r => `
      <div class="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 glass-card-hover flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between">
            <div class="flex items-center space-x-3">
              <div class="p-2.5 rounded-lg bg-purple-500/10 text-purple-400 text-lg">📄</div>
              <div>
                <h4 class="font-semibold text-slate-100 text-sm">${r.title}</h4>
                <p class="text-xs text-slate-400">${r.provider} • ${r.date}</p>
              </div>
            </div>
            <span class="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-medium">Verified</span>
          </div>
          <p class="text-xs text-slate-300 mt-3 p-2.5 rounded bg-slate-900/60 border border-slate-800 leading-relaxed">${r.summary}</p>
        </div>
        <div class="mt-3 pt-2 border-t border-slate-800/80 flex justify-between items-center text-[11px] text-slate-400">
          <span>AI Clinical Extraction ✓</span>
          <button onclick="AppState.deleteRecord(${r.id})" class="text-rose-400 hover:text-rose-300 transition">Remove</button>
        </div>
      </div>
    `).join('');
  },

  addRecord: function(title, provider, date, summary) {
    if (!title || !provider) return;
    const newRecord = {
      id: Date.now(),
      title,
      provider,
      date: date || new Date().toISOString().split('T')[0],
      summary: summary || 'Routine clinical assessment completed.'
    };
    this.data.records.unshift(newRecord);
    this.save();
    this.renderMedicalRecords();
  },

  deleteRecord: function(id) {
    this.data.records = this.data.records.filter(r => r.id !== id);
    this.save();
    this.renderMedicalRecords();
  },

  updateProfile: function(name, age, gender, weight, height, waterTarget, stepTarget, calTarget) {
    if (name) this.data.profile.name = name;
    if (age) this.data.profile.age = parseInt(age);
    if (gender) this.data.profile.gender = gender;
    if (weight) this.data.profile.weight = parseFloat(weight);
    if (height) this.data.profile.height = parseFloat(height);
    if (waterTarget) this.data.water.target = parseInt(waterTarget);
    if (stepTarget) this.data.activity.stepTarget = parseInt(stepTarget);
    if (calTarget) this.data.nutrition.targetCalories = parseInt(calTarget);

    const bmiRes = HealthTrackers.calculateBMI(
      this.data.profile.weight,
      this.data.profile.height,
      this.data.profile.gender,
      this.data.profile.age
    );
    if (bmiRes) {
      this.data.bmi = bmiRes;
    }

    this.save();
    this.updateBlueprintScore();
    HealthTrackers.renderWater();
    HealthTrackers.renderActivity();
    HealthTrackers.renderNutrition();
    this.renderProfileUI();
  },

  renderProfileUI: function() {
    const nameEl = document.getElementById('user-profile-name');
    const avatarEl = document.getElementById('user-profile-avatar');
    if (nameEl) nameEl.innerText = this.data.profile.name;
    if (avatarEl) {
      const initials = this.data.profile.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
      avatarEl.innerText = initials || 'AJ';
    }
  },

  switchTab: function(tabId) {
    document.querySelectorAll('.tab-content').forEach(section => {
      section.classList.add('hidden');
    });

    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.classList.remove('bg-cyan-500/10', 'text-cyan-400', 'border-cyan-500/30');
      btn.classList.add('text-slate-400');
    });

    const targetSection = document.getElementById(`tab-${tabId}`);
    if (targetSection) {
      targetSection.classList.remove('hidden');
    }

    const targetBtn = document.getElementById(`nav-${tabId}`);
    if (targetBtn) {
      targetBtn.classList.add('bg-cyan-500/10', 'text-cyan-400', 'border-cyan-500/30');
      targetBtn.classList.remove('text-slate-400');
    }

    if (tabId === 'analytics') {
      setTimeout(() => HealthCharts.updateAllCharts(), 50);
    }
  },

  exportHealthSummary: function() {
    const printContent = `
==============================================
 BODYBLUEPRINT HEALTHHUB - DIAGNOSTIC REPORT
==============================================
Patient / User: ${this.data.profile.name} (Age: ${this.data.profile.age}, Gender: ${this.data.profile.gender})
Report Generated: ${new Date().toLocaleString()}
Overall Health Blueprint Score: ${this.data.blueprintScore} / 100

1. BIOMETRICS & BMI
--------------------
- Weight: ${this.data.profile.weight} kg | Height: ${this.data.profile.height} cm
- BMI: ${this.data.bmi ? this.data.bmi.bmi + ' (' + this.data.bmi.category + ')' : 'N/A'}
- Basal Metabolic Rate (BMR): ${this.data.bmi ? this.data.bmi.bmr + ' kcal/day' : 'N/A'}

2. HYDRATION BALANCE
--------------------
- Today's Water Intake: ${this.data.water.current} ml
- Daily Target: ${this.data.water.target} ml (${Math.round((this.data.water.current / this.data.water.target) * 100)}% achieved)

3. CIRCADIAN & SLEEP
--------------------
- Sleep Duration: ${this.data.sleep.durationHours} hours
- Bedtime: ${this.data.sleep.bedtime} | Wake Time: ${this.data.sleep.wakeTime}
- Sleep Quality Rating: ${this.data.sleep.quality} / 5 Stars

4. PHYSICAL ACTIVITY
--------------------
- Total Steps Today: ${this.data.activity.steps.toLocaleString()} (Target: ${this.data.activity.stepTarget.toLocaleString()})
- Active Calorie Burn: ${this.data.activity.totalCaloriesBurned} kcal
- Active Exercise Time: ${this.data.activity.totalActiveMinutes} minutes

5. NUTRITION & MACROS
--------------------
- Calories Consumed: ${this.data.nutrition.consumedCalories} / ${this.data.nutrition.targetCalories} kcal
- Macronutrient Split: Protein ${this.data.nutrition.protein}g | Carbs ${this.data.nutrition.carbs}g | Fat ${this.data.nutrition.fat}g

6. VERIFIED MEDICAL RECORDS
--------------------
${this.data.records.map(r => `• ${r.title} (${r.date}, ${r.provider}): ${r.summary}`).join('\n')}

Notice: BodyBlueprint is an AI-powered preventative wellness analytics tool and does not replace certified clinical advice.
==============================================
    `;

    const blob = new Blob([printContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BodyBlueprint_Health_Report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

// Global Initialization
document.addEventListener('DOMContentLoaded', () => {
  AppState.load();

  // Render initial modules
  HealthTrackers.renderWater();
  HealthTrackers.renderSleep();
  HealthTrackers.renderActivity();
  HealthTrackers.renderNutrition();
  AppState.renderBlueprintScore();
  AppState.renderMedicalRecords();
  AppState.renderProfileUI();
  AppState.renderMiniPreview();

  // Charts
  HealthCharts.initCharts();

  // Check Gemini Key
  const existingKey = GeminiAssistant.getApiKey();
  const keyInput = document.getElementById('gemini-key-input');
  if (keyInput && existingKey) {
    keyInput.value = existingKey;
  }
});
