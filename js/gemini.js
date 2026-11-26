/**
 * BodyBlueprint - Gemini AI Health Assistant
 * Handles contextual prompts, Gemini API requests, and fallback demo responses
 */

const GeminiAssistant = {
  getApiKey: function() {
    return localStorage.getItem('bodyblueprint_gemini_key') || '';
  },

  setApiKey: function(key) {
    localStorage.setItem('bodyblueprint_gemini_key', key.trim());
  },

  appendMessage: function(sender, text, isAi = false) {
    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `flex ${isAi ? 'justify-start' : 'justify-end'} mb-4`;

    const bubble = document.createElement('div');
    bubble.className = isAi
      ? 'max-w-[85%] p-4 rounded-2xl rounded-tl-none bg-slate-800 border border-slate-700/60 text-slate-200 text-sm leading-relaxed shadow-lg'
      : 'max-w-[85%] p-4 rounded-2xl rounded-tr-none bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm leading-relaxed shadow-lg';

    if (isAi) {
      bubble.innerHTML = `
        <div class="flex items-center space-x-2 mb-2 pb-2 border-b border-slate-700/60">
          <span class="w-2 h-2 rounded-full bg-cyan-400"></span>
          <span class="text-xs font-semibold text-cyan-400 tracking-wider uppercase">BodyBlueprint AI</span>
          <span class="text-[10px] text-slate-400 bg-slate-900/60 px-2 py-0.5 rounded">Preventive Wellness</span>
        </div>
        <div class="prose prose-invert prose-sm">${marked ? marked.parse(text) : text}</div>
      `;
    } else {
      bubble.innerText = text;
    }

    msgDiv.appendChild(bubble);
    chatContainer.appendChild(msgDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  },

  showTypingIndicator: function() {
    const chatContainer = document.getElementById('chat-messages');
    const id = 'typing-indicator';
    if (document.getElementById(id)) return;

    const div = document.createElement('div');
    div.id = id;
    div.className = 'flex justify-start mb-4';
    div.innerHTML = `
      <div class="p-3 rounded-2xl rounded-tl-none bg-slate-800 border border-slate-700/60 text-slate-400 text-xs flex items-center space-x-2">
        <span class="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></span>
        <span class="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
        <span class="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
        <span class="ml-1 text-slate-300">Consulting Health Blueprint...</span>
      </div>
    `;
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  },

  removeTypingIndicator: function() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
  },

  sendMessage: async function(userText) {
    if (!userText || !userText.trim()) return;

    this.appendMessage('User', userText, false);
    this.showTypingIndicator();

    const apiKey = this.getApiKey();

    // Context aggregation from AppState
    const healthContext = `
[CURRENT USER HEALTH BLUEPRINT]
- BMI: ${AppState.data.bmi ? AppState.data.bmi.bmi + ' (' + AppState.data.bmi.category + ')' : 'Not calculated'}
- Water intake today: ${AppState.data.water.current}ml / ${AppState.data.water.target}ml
- Sleep last night: ${AppState.data.sleep.durationHours} hours (Quality: ${AppState.data.sleep.quality}/5)
- Steps today: ${AppState.data.activity.steps} steps (${AppState.data.activity.totalCaloriesBurned} kcal burned)
- Calories consumed: ${AppState.data.nutrition.consumedCalories} / ${AppState.data.nutrition.targetCalories} kcal (Protein: ${AppState.data.nutrition.protein}g, Carbs: ${AppState.data.nutrition.carbs}g, Fat: ${AppState.data.nutrition.fat}g)
- Overall Blueprint Health Score: ${AppState.data.blueprintScore}/100
`;

    const systemPrompt = `
You are the BodyBlueprint AI Health & Wellness Assistant. 
Your goal is to provide empathetic, evidence-based preventive health, hydration, fitness, and nutrition guidance based on the user's logged health metrics.
Always remind the user: "Disclaimer: I am an AI wellness companion, not a medical doctor. Consult a physician for clinical diagnoses."
Be concise, bullet-pointed, and encouraging.

User Context:
${healthContext}

User Query:
${userText}
`;

    if (!apiKey) {
      // Intelligent fallback simulator for hackathon demo if no key is entered
      setTimeout(() => {
        this.removeTypingIndicator();
        const fallbackReply = this.generateFallbackResponse(userText);
        this.appendMessage('AI', fallbackReply, true);
      }, 900);
      return;
    }

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }]
        })
      });

      const data = await response.json();
      this.removeTypingIndicator();

      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        const reply = data.candidates[0].content.parts[0].text;
        this.appendMessage('AI', reply, true);
      } else if (data.error) {
        this.appendMessage('AI', `*Note: Gemini API returned an error (${data.error.message}). Showing backup health evaluation:*\n\n` + this.generateFallbackResponse(userText), true);
      } else {
        this.appendMessage('AI', this.generateFallbackResponse(userText), true);
      }
    } catch (err) {
      this.removeTypingIndicator();
      this.appendMessage('AI', `*(Network offline mode - using local wellness reasoning)*\n\n` + this.generateFallbackResponse(userText), true);
    }
  },

  generateFallbackResponse: function(prompt) {
    const p = prompt.toLowerCase();
    const score = AppState.data.blueprintScore;
    const water = AppState.data.water.current;
    const sleep = AppState.data.sleep.durationHours;

    if (p.includes('water') || p.includes('hydration') || p.includes('drink')) {
      return `### 💧 Hydration Assessment
You have consumed **${water} ml** out of your **2500 ml** target today (${Math.round((water/2500)*100)}%).
- **Quick Tip:** Drink 1 glass of water right now to maintain metabolic efficiency and curb afternoon fatigue.
- Staying hydrated boosts your daily Blueprint Score directly.

*Disclaimer: AI wellness guidance only. Not medical advice.*`;
    }

    if (p.includes('sleep') || p.includes('tired') || p.includes('rest')) {
      return `### 🌙 Sleep Optimization Insights
You logged **${sleep} hours** of rest last night.
- **Recommendations for tonight:**
  - Avoid bright screens 45 minutes before bedtime.
  - Keep your bedroom temperature between 18°C–20°C (65°F–68°F) for deeper REM recovery.
  - Try magnesium-rich foods (almonds, pumpkin seeds) in your dinner.

*Disclaimer: AI wellness guidance only. Not medical advice.*`;
    }

    if (p.includes('food') || p.includes('nutrition') || p.includes('diet') || p.includes('calorie')) {
      return `### 🥗 Nutrition & Calorie Balance
- **Current Intake:** ${AppState.data.nutrition.consumedCalories} / ${AppState.data.nutrition.targetCalories} kcal.
- **Macronutrient Split:** ${AppState.data.nutrition.protein}g Protein, ${AppState.data.nutrition.carbs}g Carbs, ${AppState.data.nutrition.fat}g Fats.
- **Coach Recommendation:** Ensure your lunch and dinner include a lean protein source (chicken, paneer, tofu, or lentils) to preserve muscle mass and support satiety!

*Disclaimer: AI wellness guidance only. Not medical advice.*`;
    }

    return `### 🩺 Personalized Blueprint Analysis
Your current overall **BodyBlueprint Health Score is ${score}/100**.

**Actionable Steps for Today:**
1. **Hydration:** You are at ${water}ml. Try reaching at least 2000ml before dinner.
2. **Movement:** Try adding a 15-minute brisk walk to activate joint mobility and calorie expenditure.
3. **Recovery:** Aim for 7.5 to 8 hours of sleep tonight to boost restorative recovery.

*Disclaimer: I am an AI wellness companion, not a medical doctor. Consult a physician for clinical health needs.*`;
  }
};
