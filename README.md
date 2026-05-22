# PARK.AI 🚀
### Autonomous Parking Management System & AI Simulation Core

![System Status](https://img.shields.io/badge/System_Status-OPERATIONAL-brightgreen?style=for-the-badge&logo=statuspage)
![AI Efficiency](https://img.shields.io/badge/AI_Efficiency-98.7%25-blue?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Tech_Stack-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-orange?style=for-the-badge)

PARK.AI is a premium, high-fidelity web-based dashboard and interactive simulator illustrating a futuristic, AI-powered parking lot management and optimization system. Featuring multi-factor dynamic routing algorithms, a Web Audio synthesising soundscape, and simulated Computer Vision surveillance, PARK.AI provides a state-of-the-art interactive demonstration of smart city infrastructure.

---

## 🌟 Key Features

### 🧠 Adaptive AI Optimization Core
*   **Dynamic Decision Matrix:** Allocates optimal parking spots using multi-criteria weighted cost formulas based on distance, suitability, stay duration, and charging requirements.
*   **Routing Strategies:**
    *   🍃 **Eco-Routing:** Minimizes driving distances and total transit carbon footprints by dynamically balancing slot selections.
    *   📍 **Closest Spot:** Straightforward routing to the absolute nearest available parking space.
    *   💎 **Revenue Optimization:** Prioritizes high-tariff premium and charging bays for long-term stays to maximize billing efficiency.
*   **Autonomous Mode Toggle:** Revert instantly to traditional First-Come-First-Serve mechanics to contrast with active AI optimizations.

### 🚗 Realistic Live Visualization Grid
*   **Simulated Pathfinding:** Animates incoming vehicles passing through the automated entrance gate, routing through central navigation lanes, and steering directly into target slots.
*   **Interactive Grid Maintenance:** Click directly on any vacant spot to place it under maintenance (Blocked), forcing the AI engine to dynamically recalculate paths for incoming arrivals.
*   **Designated Parking Zones:** Displays dedicated spaces for **Standard Sedans**, **EV SUVs (with active charging)**, and **Accessible/VIP vehicles**.

### 👁️ Computer Vision Visual AI Inspector
*   **Live CCTV Canvas Feed:** Simulates an active target tracking scanner panning across the parking spaces.
*   **Real-time OCR License Plate Reader:** Cycle-scans occupied bays to simulate computer-vision-based license plate recognition (OCR) and update vehicle telemetry.
*   **Automated Violation Citations:** Automatically detects policy infractions (e.g. Standard vehicles parked in reserved EV or Accessible spots) and issues fine alerts.

### 🔊 Dashboard Audio Soundscapes
*   **Web Audio API Synthesizer:** Features an onboard synthesizer generating dynamic sound effects.
*   *Spawning, click, parking confirmation, and warning alert tones* are synthesized entirely on the client-side without loading bulky audio files.

---

## 🛠️ Technology Stack
*   **Structure:** Semantic HTML5
*   **Styling:** Custom Vanilla CSS featuring glassmorphism, responsive grid arrays, neon glow states, cyber-inspired overlays, and fluid micro-animations.
*   **Logic & Engine:** Vanilla ES6 Javascript (No external libraries required).
*   **Icons:** Lucide Icons (CDN)
*   **Typography:** Google Fonts (Orbitron, Inter, Share Tech Mono)

---

## 💻 Local Setup & Installation

To run this application locally, you do not need an external web server, bundlers, or library dependencies.

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/yourusername/Smart-AI-Parking-Simulator.git
    cd Smart-AI-Parking-Simulator
    ```
2.  **Open in Browser:**
    Simply open the `index.html` file directly in any modern web browser:
    *   On Windows: Double-click `index.html` or run:
        ```powershell
        Start-Process index.html
        ```
    *   On macOS:
        ```bash
        open index.html
        ```
    *   Or serve it using a lightweight server (e.g., Live Server extension in VS Code).

---

## 🎛️ Control Panel Guide
*   **Simulation Engine Sliders:**
    *   *Vehicle Arrival Rate:* Adjust the frequency of random arrivals entering the facility.
    *   *Core Velocity:* Speed up or slow down the physics/clock rate of the simulation (0.5x to 3.0x).
*   **Manual Dispatch:** Force-spawn specific categories of vehicles (**Standard**, **EV Charger**, or **Disabled/VIP**) to stress-test your layout configuration.
*   **Simulate Incidents:**
    *   *Block Spot:* Lock out random spaces for scheduled servicing.
    *   *Flush Grid:* Perform a complete system override to empty the lot.

---

## 📄 License
This project is licensed under the MIT License - see your local repository details for permissions. Made with 💙 for futuristic automation.
