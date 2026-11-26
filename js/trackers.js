/**
 * BodyBlueprint - HealthHub Trackers Logic
 * Handles BMI, Water, Sleep, Activity, and Nutrition calculation & state updates
 */

const HealthTrackers = {
  // 1. BMI CALCULATOR
  calculateBMI: function(weightKg, heightCm, gender = 'male', age = 25) {
    if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) {
      return null;
    }
    const heightM = heightCm / 100;
    const bmi = (weightKg / (heightM * heightM)).toFixed(1);
    
    // Category determination
    let category = '';
    let color = '';
    let advice = '';
    
    if (bmi < 18.5) {
      category = 'Underweight';
      color = 'text-amber-400 border-amber-400/30 bg-amber-500/10';
      advice = 'Focus on nutrient-dense meals and strength training to build lean mass.';
    } else if (bmi >= 18.5 && bmi < 25) {
      category = 'Normal / Healthy';
      color = 'text-emerald-400 border-emerald-400/30 bg-emerald-500/10';
      advice = 'Great job! Maintain your current balanced lifestyle, hydration, and exercise.';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
      color = 'text-orange-400 border-orange-400/30 bg-orange-500/10';
      advice = 'Incorporate daily cardiovascular activity and prioritize portion control.';
    } else {
      category = 'Obese';
      color = 'text-rose-400 border-rose-400/30 bg-rose-500/10';
      advice = 'Consult a healthcare professional for structured nutrition and active lifestyle guidance.';
    }

    // Basal Metabolic Rate (BMR) - Mifflin-St Jeor formula
    let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
    bmr = gender === 'female' ? Math.round(bmr - 161) : Math.round(bmr + 5);

    // Ideal Weight Range (18.5 - 24.9 BMI)
    const minIdealKg = (18.5 * heightM * heightM).toFixed(1);
    const maxIdealKg = (24.9 * heightM * heightM).toFixed(1);

    return {
      bmi: parseFloat(bmi),
      category,
      color,
      advice,
      bmr,
      idealRange: `${minIdealKg} - ${maxIdealKg} kg`
    };
  },

  // 2. WATER TRACKER
  addWater: function(amountMl) {
    let current = AppState.data.water.current + amountMl;
    AppState.data.water.current = Math.max(0, current);
    AppState.save();
    this.renderWater();
    AppState.updateBlueprintScore();
  },

  resetWater: function() {
    AppState.data.water.current = 0;
    AppState.save();
    this.renderWater();
    AppState.updateBlueprintScore();
  },

  renderWater: function() {
    const { current, target } = AppState.data.water;
    const percentage = Math.min(100, Math.round((current / target) * 100));
    
    const countEl = document.getElementById('water-count');
    const targetEl = document.getElementById('water-target');
    const percentEl = document.getElementById('water-percentage');
    const fillEl = document.getElementById('water-fill');
    const dashWaterEl = document.getElementById('dashboard-water-val');

    if (countEl) countEl.innerText = `${current} ml`;
    if (targetEl) targetEl.innerText = `${target} ml`;
    if (percentEl) percentEl.innerText = `${percentage}%`;
    if (fillEl) fillEl.style.height = `${percentage}%`;
    if (dashWaterEl) dashWaterEl.innerText = `${current} / ${target} ml`;
  },

  // 3. SLEEP TRACKER
  logSleep: function(bedtime, wakeTime, quality) {
    if (!bedtime || !wakeTime) return false;

    // Calculate duration in hours
    const [bedH, bedM] = bedtime.split(':').map(Number);
    const [wakeH, wakeM] = wakeTime.split(':').map(Number);

    let bedDate = new Date();
    bedDate.setHours(bedH, bedM, 0);

    let wakeDate = new Date();
    wakeDate.setHours(wakeH, wakeM, 0);

    if (wakeDate <= bedDate) {
      wakeDate.setDate(wakeDate.getDate() + 1);
    }

    const diffHours = ((wakeDate - bedDate) / (1000 * 60 * 60)).toFixed(1);

    AppState.data.sleep = {
      bedtime,
      wakeTime,
      durationHours: parseFloat(diffHours),
      quality: parseInt(quality) || 4
    };

    AppState.save();
    this.renderSleep();
    AppState.updateBlueprintScore();
    return true;
  },

  renderSleep: function() {
    const { bedtime, wakeTime, durationHours, quality } = AppState.data.sleep;
    const durEl = document.getElementById('sleep-duration');
    const qualEl = document.getElementById('sleep-quality-display');
    const dashSleepEl = document.getElementById('dashboard-sleep-val');

    if (durEl) durEl.innerText = `${durationHours} hrs`;
    if (qualEl) {
      const stars = '★'.repeat(quality) + '☆'.repeat(5 - quality);
      qualEl.innerText = stars;
    }
    if (dashSleepEl) dashSleepEl.innerText = `${durationHours} hrs (${quality}/5)`;
  },

  // 4. ACTIVITY TRACKER
  addActivity: function(name, durationMins, type, steps = 0) {
    // MET calculation approx: light=3, moderate=5, intense=8
    let met = 5;
    if (type === 'running' || type === 'hiit') met = 8;
    else if (type === 'walking' || type === 'yoga') met = 3.5;

    const weightKg = AppState.data.profile.weight || 70;
    const burned = Math.round((met * 3.5 * weightKg / 200) * durationMins);
    const stepCalories = Math.round(steps * 0.04);
    const totalBurned = burned + stepCalories;

    AppState.data.activity.totalCaloriesBurned += totalBurned;
    AppState.data.activity.totalActiveMinutes += parseInt(durationMins);
    AppState.data.activity.steps += parseInt(steps);

    AppState.data.activity.logs.unshift({
      id: Date.now(),
      name,
      durationMins,
      type,
      calories: totalBurned,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    AppState.save();
    this.renderActivity();
    AppState.updateBlueprintScore();
  },

  renderActivity: function() {
    const { steps, stepTarget, totalCaloriesBurned, totalActiveMinutes, logs } = AppState.data.activity;
    
    const stepsEl = document.getElementById('activity-steps');
    const caloriesEl = document.getElementById('activity-calories');
    const activeMinsEl = document.getElementById('activity-active-mins');
    const logsEl = document.getElementById('activity-logs-list');
    const dashActivityEl = document.getElementById('dashboard-activity-val');

    if (stepsEl) stepsEl.innerText = steps.toLocaleString();
    if (caloriesEl) caloriesEl.innerText = `${totalCaloriesBurned} kcal`;
    if (activeMinsEl) activeMinsEl.innerText = `${totalActiveMinutes} mins`;
    if (dashActivityEl) dashActivityEl.innerText = `${steps} steps (${totalCaloriesBurned} kcal)`;

    if (logsEl) {
      if (logs.length === 0) {
        logsEl.innerHTML = `<p class="text-slate-400 text-sm text-center py-4">No activities logged today yet.</p>`;
      } else {
        logsEl.innerHTML = logs.map(l => `
          <div class="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div class="flex items-center space-x-3">
              <span class="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 text-lg">⚡</span>
              <div>
                <p class="font-medium text-slate-100 text-sm">${l.name}</p>
                <p class="text-xs text-slate-400">${l.durationMins} mins • ${l.timestamp}</p>
              </div>
            </div>
            <span class="text-sm font-semibold text-emerald-400">+${l.calories} kcal</span>
          </div>
        `).join('');
      }
    }
  },

  // 5. NUTRITION TRACKER
  addMeal: function(mealName, calories, proteinG, carbsG, fatG) {
    const meal = {
      id: Date.now(),
      name: mealName,
      calories: parseInt(calories) || 0,
      protein: parseInt(proteinG) || 0,
      carbs: parseInt(carbsG) || 0,
      fat: parseInt(fatG) || 0,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    AppState.data.nutrition.consumedCalories += meal.calories;
    AppState.data.nutrition.protein += meal.protein;
    AppState.data.nutrition.carbs += meal.carbs;
    AppState.data.nutrition.fat += meal.fat;
    AppState.data.nutrition.meals.unshift(meal);

    AppState.save();
    this.renderNutrition();
    AppState.updateBlueprintScore();
  },

  renderNutrition: function() {
    const { targetCalories, consumedCalories, protein, carbs, fat, meals } = AppState.data.nutrition;
    
    const calEl = document.getElementById('nutrition-calories');
    const protEl = document.getElementById('nutrition-protein');
    const carbsEl = document.getElementById('nutrition-carbs');
    const fatEl = document.getElementById('nutrition-fat');
    const mealsEl = document.getElementById('meals-list');
    const dashNutritionEl = document.getElementById('dashboard-nutrition-val');

    if (calEl) calEl.innerText = `${consumedCalories} / ${targetCalories} kcal`;
    if (protEl) protEl.innerText = `${protein}g`;
    if (carbsEl) carbsEl.innerText = `${carbs}g`;
    if (fatEl) fatEl.innerText = `${fat}g`;
    if (dashNutritionEl) dashNutritionEl.innerText = `${consumedCalories} / ${targetCalories} kcal`;

    if (mealsEl) {
      if (meals.length === 0) {
        mealsEl.innerHTML = `<p class="text-slate-400 text-sm text-center py-4">No meals recorded yet.</p>`;
      } else {
        mealsEl.innerHTML = meals.map(m => `
          <div class="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
            <div>
              <p class="font-medium text-slate-100 text-sm">${m.name}</p>
              <p class="text-xs text-slate-400">P: ${m.protein}g | C: ${m.carbs}g | F: ${m.fat}g • ${m.time}</p>
            </div>
            <span class="text-sm font-semibold text-cyan-400">${m.calories} kcal</span>
          </div>
        `).join('');
      }
    }
  }
};
