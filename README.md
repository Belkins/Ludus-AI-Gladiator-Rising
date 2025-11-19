# 🏛️ Ludus AI: Gladiator Rising

> *"Sand, blood, and silicon. Rise from the dust, Gladiator."*

**Ludus AI** is a browser-based Idle RPG set in a grimdark fantasy Rome. It blends classic stat-building and loot-grinding mechanics with the **Google Gemini API** to create a dynamic, narrated, and strategic experience.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Tech](https://img.shields.io/badge/Built_With-React_|_Tailwind_|_Gemini-d4af37.svg)
![Status](https://img.shields.io/badge/Status-Beta-red.svg)

---

## ✨ Key Features

### ⚔️ Visual Combat & Playback
Gone are the days of instant text dumps. Watch your battles unfold turn-by-turn with our **Visual Replay System**.
- **Visual Health Bars:** Watch HP drain in real-time.
- **Dynamic Logs:** Color-coded events for Crits, Misses, and Heavy Hits.
- **Replay Controls:** Auto-play, skip to end, or analyze the fight.

### 🧠 Powered by Google Gemini
The game utilizes the latest **Gemini 2.5 & 3.0 models** to breathe life into the world:
- **The Oracle:** A context-aware chatbot that answers questions about the game lore and mechanics.
- **Tactical Analysis:** Lost a fight? The AI (using **Thinking Mode**) analyzes your combat logs and stats to tell you exactly *why* you died and what to train next.
- **Dynamic Narration:** Turns raw combat data into a dramatic diary entry.
- **Procedural Flavor:** Locations and enemies generate unique descriptions and taunts on the fly.

### 🎒 Deep Loot System
- **Affix System:** Items roll with Prefixes (e.g., *"Sharp"*, *"Reinforced"*) and Suffixes (e.g., *"of the Bear"*).
- **Rarity Tiers:** Common to Legendary, with visual glow effects.
- **Slot Management:** Strategically equip gear to balance Armor, Damage, and Attributes.

### 🏙️ The Town & Economy
- **Job Board:** Run out of Energy? Take a shift at the Stables or Blacksmith to earn Gold over time (Idle mechanic).
- **Merchant:** Buy randomized gear or sell your loot.
- **Training Ludus:** Spend gold to increase base stats (Strength, Agility, Intelligence, etc.).

### 🗺️ Game Modes
1.  **Expedition:** Quick energy burns for XP and basic loot.
2.  **Dungeon:** Multi-floor endurance runs. High risk, high reward.
3.  **Arena:** Climb the ranks against AI-generated gladiators with scaling difficulty.

---

## 🛠️ Tech Stack

*   **Frontend:** React 19, TypeScript
*   **Styling:** Tailwind CSS (Custom "Roman Gold" theme)
*   **Icons:** Lucide React
*   **AI SDK:** `@google/genai`
*   **Build Tool:** Vite (Assumed)

---

## 🚀 Getting Started

### Prerequisites
*   Node.js installed.
*   A **Google Gemini API Key** (Get one [here](https://aistudio.google.com/)).

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/ludus-ai.git
    cd ludus-ai
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Configure API Key**
    Create a `.env` file in the root directory:
    ```env
    API_KEY=your_google_gemini_api_key_here
    ```

4.  **Run the App**
    ```bash
    npm start
    ```

---

## 🎮 How to Play

1.  **Train:** Start in the **Town**. Use your starting gold to train **Constitution** (HP) or **Strength** (Dmg).
2.  **Explore:** Go to **Expedition**. Fight in the "Training Grounds" to earn XP and Loot.
3.  **Equip:** Open your **Hero** view. Equip any items you found.
4.  **Work:** Out of Energy? Go to the **Town > Job Board** and start a job. Come back later for gold.
5.  **Ascend:** Once you are Level 5+, try the **Dungeons** or challenge the **Arena**.
6.  **Consult:** If you keep dying, click the **"Consult Tactics"** button on the defeat screen to ask the AI for help.

---

## 🔮 Future Roadmap

*   [ ] **Save/Load Export:** Export save strings to share characters.
*   [ ] **Crafting:** Combine lower tier items into higher tiers.
*   [ ] **Leaderboards:** Global arena rankings.
*   [ ] **Image Generation:** Use Imagen to generate enemy portraits on encounter.

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

> *"Shadows and dust, Maximus. Shadows and dust."*
