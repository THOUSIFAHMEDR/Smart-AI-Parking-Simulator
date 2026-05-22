// PARK.AI - Main Control & AI Engine Script

// -------------------------------------------------------------
// SOUND CORE (Synthesizer via Web Audio API)
// -------------------------------------------------------------
class SoundSynth {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    playClick() {
        if (!this.enabled) return;
        this.init();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.frequency.setValueAtTime(800, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.05);
            gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
            
            osc.start();
            osc.stop(this.ctx.currentTime + 0.05);
        } catch(e) {}
    }

    playSpawn() {
        if (!this.enabled) return;
        this.init();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
            
            osc.start();
            osc.stop(this.ctx.currentTime + 0.15);
        } catch(e) {}
    }

    playParked() {
        if (!this.enabled) return;
        this.init();
        try {
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc1.frequency.setValueAtTime(600, this.ctx.currentTime);
            osc1.frequency.setValueAtTime(900, this.ctx.currentTime + 0.08);
            osc2.frequency.setValueAtTime(1200, this.ctx.currentTime + 0.08);
            
            gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
            
            osc1.start();
            osc2.start();
            osc1.stop(this.ctx.currentTime + 0.25);
            osc2.stop(this.ctx.currentTime + 0.25);
        } catch(e) {}
    }

    playAlert() {
        if (!this.enabled) return;
        this.init();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(180, this.ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(320, this.ctx.currentTime + 0.15);
            osc.frequency.linearRampToValueAtTime(180, this.ctx.currentTime + 0.3);
            
            gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
            
            osc.start();
            osc.stop(this.ctx.currentTime + 0.35);
        } catch(e) {}
    }
}

const SFX = new SoundSynth();

// -------------------------------------------------------------
// CONSTANTS & PARKING CONFIGURATION
// -------------------------------------------------------------
const GRID_CONFIG = {
    totalSpots: 24,
    zones: {
        A: { type: 'standard', count: 12, rows: [1, 2], name: 'Zone Alpha' },
        B: { type: 'ev', count: 6, rows: [3], name: 'Zone Bravo (EV)' },
        C: { type: 'vip', count: 6, rows: [4], name: 'Zone Charlie (Accessible)' }
    }
};

const CAR_TEMPLATES = {
    standard: { label: 'Sedan', class: 'vehicle-standard', baseRevenue: 5.0, icon: 'car' },
    ev: { label: 'EV SUV', class: 'vehicle-ev', baseRevenue: 8.5, icon: 'zap' },
    vip: { label: 'VIP Compact', class: 'vehicle-vip', baseRevenue: 12.0, icon: 'accessibility' }
};

// -------------------------------------------------------------
// SIMULATOR STATE
// -------------------------------------------------------------
const state = {
    spots: [], // Array of spot objects
    vehiclesActive: new Map(), // Active parked vehicle objects mapped by spotId
    revenue: 0.0,
    infractions: 0,
    simSpeed: 1.0,
    spawnRate: 6, // Spawning interval in seconds
    aiRouting: true,
    activeStrategy: 'eco', // 'eco', 'closest', 'revenue'
    virtualClock: { hrs: 21, mins: 10, secs: 0 },
    spawnTimer: null,
    scanIndex: 0,
    avgSearchTime: 1.2
};

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    buildParkingGrid();
    setupEventListeners();
    lucide.createIcons();
    startSimulationLoops();
    initCVMockScanner();
});

// Build standard list of spots
function buildParkingGrid() {
    state.spots = [];
    const gridContainer = document.getElementById('parking-lot-grid');
    gridContainer.innerHTML = '';
    
    // Zone A: Standard 12 spots
    for (let i = 1; i <= 12; i++) {
        state.spots.push({
            id: `A-${i.toString().padStart(2, '0')}`,
            zone: 'A',
            type: 'standard',
            status: 'vacant', // vacant, occupied, blocked
            distance: i * 1.5, // distance metric from entrance
            costWeight: 1.0
        });
    }
    
    // Zone B: EV 6 spots
    for (let i = 1; i <= 6; i++) {
        state.spots.push({
            id: `B-${i.toString().padStart(2, '0')}`,
            zone: 'B',
            type: 'ev',
            status: 'vacant',
            distance: i * 2.0 + 8,
            costWeight: 1.2
        });
    }

    // Zone C: VIP 6 spots
    for (let i = 1; i <= 6; i++) {
        state.spots.push({
            id: `C-${i.toString().padStart(2, '0')}`,
            zone: 'C',
            type: 'vip',
            status: 'vacant',
            distance: i * 1.8 + 4,
            costWeight: 1.5
        });
    }

    // Render slots in UI
    state.spots.forEach(spot => {
        const spotEl = document.createElement('div');
        spotEl.className = `parking-spot spot-${spot.type}`;
        spotEl.id = `spot-${spot.id}`;
        spotEl.innerHTML = `
            <div class="spot-sensor vacant" id="sensor-${spot.id}"></div>
            <div class="spot-id">${spot.id}</div>
        `;
        // Manual override: Block / unblock spots
        spotEl.addEventListener('click', () => toggleBlockSpot(spot.id));
        gridContainer.appendChild(spotEl);
    });
    
    updateAnalytics();
}

// -------------------------------------------------------------
// CONTROL HANDLERS / LISTENERS
// -------------------------------------------------------------
function setupEventListeners() {
    // Sound Button
    const soundBtn = document.getElementById('toggle-sound');
    soundBtn.addEventListener('click', () => {
        SFX.enabled = !SFX.enabled;
        soundBtn.classList.toggle('active', SFX.enabled);
        const icon = document.getElementById('sound-icon');
        icon.setAttribute('data-lucide', SFX.enabled ? 'volume-2' : 'volume-x');
        lucide.createIcons();
        SFX.playClick();
    });

    // Speed Slider
    const speedSlider = document.getElementById('simulation-speed');
    const speedLbl = document.getElementById('sim-speed-lbl');
    speedSlider.addEventListener('input', (e) => {
        state.simSpeed = parseFloat(e.target.value);
        speedLbl.innerText = `${state.simSpeed.toFixed(1)}x`;
        restartSpawningCycle();
    });

    // Spawn Rate Slider
    const spawnSlider = document.getElementById('spawn-rate');
    const spawnLbl = document.getElementById('spawn-rate-lbl');
    spawnSlider.addEventListener('input', (e) => {
        state.spawnRate = parseInt(e.target.value);
        let speedText = 'Medium';
        if (state.spawnRate <= 4) speedText = 'High';
        else if (state.spawnRate >= 9) speedText = 'Low';
        spawnLbl.innerText = `${speedText} (${state.spawnRate}s)`;
        restartSpawningCycle();
    });

    // AI Routing Toggle
    const aiToggle = document.getElementById('ai-routing-toggle');
    aiToggle.addEventListener('change', (e) => {
        state.aiRouting = e.target.checked;
        SFX.playClick();
        logConsole(state.aiRouting 
            ? `[AI Core] Autonomous Routing systems ONLINE. Running neural optimizer.` 
            : `[AI Core] Routing offline. Reverted to standard First-Come-First-Serve mode.`, 
            state.aiRouting ? 'text-success' : 'text-danger'
        );
    });

    // Strategy Buttons
    const stratButtons = document.querySelectorAll('.strategy-btn');
    stratButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            stratButtons.forEach(b => b.classList.remove('active'));
            const selectedBtn = e.currentTarget;
            selectedBtn.classList.add('active');
            state.activeStrategy = selectedBtn.getAttribute('data-strategy');
            SFX.playClick();
            
            let desc = '';
            if (state.activeStrategy === 'eco') desc = 'Eco-Routing: Minimizing total transit carbon emission.';
            else if (state.activeStrategy === 'closest') desc = 'Nearest Spot Routing: Raw path minimization.';
            else desc = 'Revenue Optimization: Maximizing premium slots yield.';
            
            logConsole(`[Routing Engine] Strategy changed to: ${desc}`, 'text-info');
        });
    });

    // Spawn Buttons manual
    document.getElementById('spawn-standard').addEventListener('click', () => { spawnVehicle('standard'); SFX.playClick(); });
    document.getElementById('spawn-ev').addEventListener('click', () => { spawnVehicle('ev'); SFX.playClick(); });
    document.getElementById('spawn-vip').addEventListener('click', () => { spawnVehicle('vip'); SFX.playClick(); });

    // Incident buttons
    document.getElementById('block-random').addEventListener('click', () => { blockRandomSpot(); SFX.playClick(); });
    document.getElementById('clear-parking').addEventListener('click', () => { flushGrid(); SFX.playClick(); });
}

// -------------------------------------------------------------
// CORE LOOPS
// -------------------------------------------------------------
function startSimulationLoops() {
    // Virtual Clock Loop (runs independent of speed)
    setInterval(() => {
        let secIncr = Math.round(state.simSpeed);
        state.virtualClock.secs += secIncr;
        if (state.virtualClock.secs >= 60) {
            state.virtualClock.mins += Math.floor(state.virtualClock.secs / 60);
            state.virtualClock.secs = state.virtualClock.secs % 60;
        }
        if (state.virtualClock.mins >= 60) {
            state.virtualClock.hrs = (state.virtualClock.hrs + Math.floor(state.virtualClock.mins / 60)) % 24;
            state.virtualClock.mins = state.virtualClock.mins % 60;
        }
        
        const pad = (num) => num.toString().padStart(2, '0');
        document.getElementById('virtual-time').innerText = 
            `${pad(state.virtualClock.hrs)}:${pad(state.virtualClock.mins)}:${pad(state.virtualClock.secs)}`;
        
        // Dynamic billing: Active vehicles generate revenue over time
        processBilling(secIncr);
    }, 1000);

    // Spawning interval loop
    restartSpawningCycle();

    // Occupancy release cycle check
    setInterval(() => {
        processVehiclesLifespans();
    }, 1000);
}

function restartSpawningCycle() {
    if (state.spawnTimer) clearInterval(state.spawnTimer);
    
    const intervalMs = (state.spawnRate * 1000) / state.simSpeed;
    state.spawnTimer = setInterval(() => {
        // Auto-spawn random vehicle
        const rand = Math.random();
        let type = 'standard';
        if (rand > 0.85) type = 'vip';
        else if (rand > 0.60) type = 'ev';
        
        spawnVehicle(type);
    }, intervalMs);
}

// -------------------------------------------------------------
// AI OPTIMIZATION CORE
// -------------------------------------------------------------
function calculateOptimalSpot(vehicleType, stayDuration) {
    const vacantSpots = state.spots.filter(s => s.status === 'vacant');
    if (vacantSpots.length === 0) return null;

    // Time calculations
    const startPerf = performance.now();

    // If AI routing is disabled, just pick the absolute closest vacant spot (First Come First Serve)
    if (!state.aiRouting) {
        vacantSpots.sort((a, b) => a.distance - b.distance);
        state.avgSearchTime = (performance.now() - startPerf) * 10;
        return vacantSpots[0];
    }

    // AI Dynamic Weights Scoring
    let optimalSpot = null;
    let lowestCost = Infinity;

    vacantSpots.forEach(spot => {
        let cost = 0;

        // 1. Distance cost (All algorithms value distance to target entrance)
        cost += spot.distance * 1.5;

        // 2. Suitability Cost (Highly penalizes incorrect pairing or suboptimal charging allocation)
        if (vehicleType === 'ev') {
            if (spot.type === 'ev') {
                cost -= 15; // EV highly prefers chargers
            } else {
                cost += 20; // Heavy penalty if forcing EV to stay in standard, taking charger slots is optimal
            }
        } else if (vehicleType === 'vip') {
            if (spot.type === 'vip') {
                cost -= 25; // Accessible vehicle wants special slots
            } else {
                cost += 30; // High penalty as VIP/Disabled slots are vital
            }
        } else {
            // Standard vehicle
            if (spot.type === 'ev') {
                cost += 60; // MASSIVE penalty to keep chargers free for actual EVs
            } else if (spot.type === 'vip') {
                cost += 80; // EXTRAORDINARY penalty for taking reserved disabled bays (regulatory penalty)
            }
        }

        // 3. Strategy Enhancers
        if (state.activeStrategy === 'eco') {
            // Eco-Routing tries to minimize transit carbon footprints
            // Short-stay standard cars pushed slightly further out to keep front clear for heavy/unfit vehicles
            if (vehicleType === 'standard' && stayDuration < 30) {
                cost += 5.0; // soft push outward
            }
        } else if (state.activeStrategy === 'revenue') {
            // Revenue optimize charges premiums. Prefers keeping high cost multiplier spots open for long stay cars.
            if (spot.type === 'ev' && stayDuration > 40) {
                cost -= 10.0; // High revenue charger spot filled for a long time generates max profit
            }
        }

        if (cost < lowestCost) {
            lowestCost = cost;
            optimalSpot = spot;
        }
    });

    const endPerf = performance.now();
    state.avgSearchTime = parseFloat((endPerf - startPerf + 0.15).toFixed(2));
    
    return optimalSpot;
}

// -------------------------------------------------------------
// VEHICLE INTERACTIVE SIMULATION
// -------------------------------------------------------------
function spawnVehicle(type) {
    // Check if lot is absolutely full
    const vacantCount = state.spots.filter(s => s.status === 'vacant').length;
    if (vacantCount === 0) {
        logConsole(`[Gate Lock] Vehicle entry rejected. Parking lot capacity at 100%!`, 'text-danger');
        SFX.playAlert();
        return;
    }

    // Make random plate
    const prefix = type === 'ev' ? 'EV' : (type === 'vip' ? 'ACC' : 'STD');
    const license = `${prefix}-${Math.floor(100 + Math.random() * 900)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;
    
    // Stay duration in seconds (15 to 70s)
    const staySec = Math.floor(15 + Math.random() * 55);

    // AI Allocation Call
    const targetSpot = calculateOptimalSpot(type, staySec);
    if (!targetSpot) return;

    // Set spot status in memory
    targetSpot.status = 'occupied';
    
    // Animate gate arm
    const gate = document.getElementById('gate-arm');
    gate.style.transform = 'rotate(-90deg)';
    SFX.playSpawn();

    // Create moving car graphic
    const stage = document.getElementById('simulator-stage');
    const container = document.getElementById('animation-container');
    const carEl = document.createElement('div');
    
    const template = CAR_TEMPLATES[type];
    carEl.className = `vehicle ${template.class}`;
    carEl.innerHTML = `<span class="mono">${license.substring(0, 7)}</span>`;
    
    // Position vehicle at spawn gate initially
    carEl.style.left = '35px';
    carEl.style.top = '35px';
    carEl.style.transform = 'rotate(0deg)';
    
    container.appendChild(carEl);

    // Pathfinding Routing simulation (CSS Animations using coordinate offsets)
    const spotEl = document.getElementById(`spot-${targetSpot.id}`);
    
    // AI highlights target routing spot
    spotEl.classList.add('target-routing');
    
    // Get target coordinates relative to stage
    setTimeout(() => {
        const stageRect = stage.getBoundingClientRect();
        const spotRect = spotEl.getBoundingClientRect();
        
        const targetX = spotRect.left - stageRect.left + (spotRect.width/2) - 22;
        const targetY = spotRect.top - stageRect.top + (spotRect.height/2) - 11;
        
        // Phase 1: Drive to central lane
        carEl.style.left = '160px';
        carEl.style.top = '35px';
        
        // Phase 2: Drive down to correct row, rotate and park
        setTimeout(() => {
            carEl.style.transform = 'rotate(90deg)';
            carEl.style.left = '160px';
            carEl.style.top = `${targetY}px`;
            
            setTimeout(() => {
                carEl.style.transform = 'rotate(0deg)';
                carEl.style.left = `${targetX}px`;
                carEl.style.top = `${targetY}px`;
                
                // Phase 3: Parked safely
                setTimeout(() => {
                    // Reset gate
                    gate.style.transform = 'rotate(0deg)';
                    spotEl.classList.remove('target-routing');
                    spotEl.classList.add('state-occupied');
                    
                    // Update sensor dot
                    const sensor = document.getElementById(`sensor-${targetSpot.id}`);
                    sensor.classList.remove('vacant');
                    sensor.classList.add('occupied');

                    // Register parked vehicle details
                    state.vehiclesActive.set(targetSpot.id, {
                        license,
                        type,
                        template,
                        spotId: targetSpot.id,
                        spawnTime: Date.now(),
                        duration: staySec,
                        remaining: staySec
                    });
                    
                    // Remove dynamic moving car element (lot grid spot becomes filled graphically via CSS)
                    carEl.remove();
                    SFX.playParked();
                    
                    // Analytics updates
                    updateAnalytics();
                    
                    // License OCR alert log
                    let routingMessage = `[AI Dispatch] ${template.label} [${license}] routed to ${targetSpot.id}. Cost calculation efficiency: ${(100 - targetSpot.distance).toFixed(1)}%`;
                    let statusClass = 'text-success';

                    // Check for violations (Rule Compliance Scanner)
                    if (type === 'standard') {
                        if (targetSpot.type === 'ev') {
                            routingMessage = `[SECURITY WARNING] Standard Vehicle ${license} parked in EV Charging Slot ${targetSpot.id}! Automatic citation generated.`;
                            statusClass = 'text-danger';
                            state.infractions++;
                            SFX.playAlert();
                        } else if (targetSpot.type === 'vip') {
                            routingMessage = `[SECURITY WARNING] Standard Vehicle ${license} parked in ACCESSIBLE Bay ${targetSpot.id}! Penalty fee applied.`;
                            statusClass = 'text-danger';
                            state.infractions++;
                            SFX.playAlert();
                        }
                    }
                    
                    logConsole(routingMessage, statusClass);

                }, 800 / state.simSpeed);
            }, 800 / state.simSpeed);
        }, 800 / state.simSpeed);
    }, 100);
}

// Tick down lifespans of parked vehicles
function processVehiclesLifespans() {
    state.vehiclesActive.forEach((vehicle, spotId) => {
        vehicle.remaining -= state.simSpeed;
        
        // Spot billing increments
        if (vehicle.remaining <= 0) {
            // Vehicle leaves
            releaseSpot(spotId);
        }
    });
}

// Free up specific parking spot
function releaseSpot(spotId) {
    const spot = state.spots.find(s => s.id === spotId);
    const vehicle = state.vehiclesActive.get(spotId);
    if (!spot || !vehicle) return;

    // Visual animation of vehicle leaving
    const spotEl = document.getElementById(`spot-${spotId}`);
    spotEl.classList.remove('state-occupied');
    
    const sensor = document.getElementById(`sensor-${spotId}`);
    sensor.classList.remove('occupied');
    sensor.classList.add('vacant');
    
    // Clear vehicle from state
    state.vehiclesActive.delete(spotId);
    spot.status = 'vacant';

    logConsole(`[Gate Exit] Vehicle [${vehicle.license}] cleared from Spot ${spotId}. Charged total $${(vehicle.template.baseRevenue).toFixed(2)}.`, 'text-info');
    
    updateAnalytics();
}

// Interactive toggle spot blockage
function toggleBlockSpot(spotId) {
    const spot = state.spots.find(s => s.id === spotId);
    if (!spot) return;

    if (spot.status === 'occupied') {
        logConsole(`[Override Denied] Cannot block Spot ${spotId} - Vehicle currently parked.`, 'text-warning');
        SFX.playAlert();
        return;
    }

    const spotEl = document.getElementById(`spot-${spotId}`);
    const sensor = document.getElementById(`sensor-${spotId}`);

    if (spot.status === 'vacant') {
        spot.status = 'blocked';
        spotEl.classList.add('state-blocked');
        sensor.classList.remove('vacant');
        sensor.classList.add('blocked-sensor');
        logConsole(`[Maintenance] Spot ${spotId} locked manually by inspector.`, 'text-warning');
    } else {
        spot.status = 'vacant';
        spotEl.classList.remove('state-blocked');
        sensor.classList.remove('blocked-sensor');
        sensor.classList.add('vacant');
        logConsole(`[Maintenance] Spot ${spotId} unlocked. Grid updated.`, 'text-success');
    }
    SFX.playClick();
    updateAnalytics();
}

// Block random spot
function blockRandomSpot() {
    const vacantSpots = state.spots.filter(s => s.status === 'vacant');
    if (vacantSpots.length === 0) {
        logConsole(`[System Alert] No vacant spots available to block.`, 'text-warning');
        return;
    }
    const randSpot = vacantSpots[Math.floor(Math.random() * vacantSpots.length)];
    toggleBlockSpot(randSpot.id);
}

// Flush/Clear whole grid
function flushGrid() {
    state.spots.forEach(spot => {
        spot.status = 'vacant';
        const spotEl = document.getElementById(`spot-${spot.id}`);
        spotEl.className = `parking-spot spot-${spot.type}`;
        
        const sensor = document.getElementById(`sensor-${spot.id}`);
        sensor.className = 'spot-sensor vacant';
    });
    
    state.vehiclesActive.clear();
    logConsole(`[System Override] All grid data flushed. Command instructions clear.`, 'text-danger');
    SFX.playAlert();
    updateAnalytics();
}

// Dynamic billing calculation
function processBilling(secondsPassed) {
    state.vehiclesActive.forEach((vehicle) => {
        // Charging fee: EV generators charge extra per second
        let chargeMultiplier = vehicle.type === 'ev' ? 0.05 : 0.02;
        state.revenue += vehicle.template.baseRevenue * chargeMultiplier * secondsPassed * state.simSpeed;
    });
    
    document.getElementById('revenue-val').innerText = `$${state.revenue.toFixed(2)}`;
}

// -------------------------------------------------------------
// ANALYTICS UPDATES
// -------------------------------------------------------------
function updateAnalytics() {
    const total = state.spots.length;
    const occupied = state.spots.filter(s => s.status === 'occupied').length;
    const evChargers = state.spots.filter(s => s.type === 'ev');
    const evOccupied = evChargers.filter(s => s.status === 'occupied').length;

    // Calculate Occupancy Percentage
    const occupancyPercent = total > 0 ? Math.round((occupied / total) * 100) : 0;
    document.getElementById('occupancy-val').innerText = `${occupancyPercent}%`;
    document.getElementById('capacity-fraction').innerText = `${occupied} / ${total} Spots`;
    setGaugeOffset('occupancy-gauge', occupancyPercent);

    // Calculate EV Utility Percentage
    const evPercent = evChargers.length > 0 ? Math.round((evOccupied / evChargers.length) * 100) : 0;
    document.getElementById('ev-val').innerText = `${evPercent}%`;
    document.getElementById('ev-fraction').innerText = `${evOccupied} / ${evChargers.length} Active`;
    setGaugeOffset('ev-gauge', evPercent);

    // Update auto infractions UI
    document.getElementById('infractions-val').innerText = state.infractions;

    // Update search duration estimate
    document.getElementById('search-time-val').innerText = `${state.avgSearchTime.toFixed(2)}s`;
    
    // Update Dynamic AI Efficiency metric
    const efficiency = 100 - (state.infractions * 1.5) - (occupancyPercent > 90 ? 3 : 0);
    document.getElementById('ai-efficiency-val').innerText = `${Math.max(82.4, efficiency).toFixed(1)}%`;
}

// SVG Arc Dashoffset calculator
function setGaugeOffset(elementId, percent) {
    const circle = document.getElementById(elementId);
    if (!circle) return;
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

// Scrolling AI console logger
function logConsole(message, cssClass = '') {
    const consoleBody = document.getElementById('console-logs');
    if (!consoleBody) return;

    const pad = (num) => num.toString().padStart(2, '0');
    const timestamp = `[${pad(state.virtualClock.hrs)}:${pad(state.virtualClock.mins)}:${pad(state.virtualClock.secs)}]`;
    
    const line = document.createElement('div');
    line.className = `log-line ${cssClass}`;
    line.innerText = `${timestamp} ${message}`;
    
    consoleBody.appendChild(line);
    consoleBody.scrollTop = consoleBody.scrollHeight;

    // Limit maximum lines to keep performance optimal
    while (consoleBody.childNodes.length > 40) {
        consoleBody.removeChild(consoleBody.firstChild);
    }
}

// -------------------------------------------------------------
// COMPUTER VISION CCTV CANVAS SCANNER
// -------------------------------------------------------------
function initCVMockScanner() {
    const canvas = document.getElementById('cv-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Panning coordinates
    let angle = 0;
    
    function draw() {
        // Black background
        ctx.fillStyle = '#020308';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw cyber scanning matrix grid
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.04)';
        ctx.lineWidth = 1;
        const gridSize = 16;
        for (let x = 0; x < canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // Animated target tracking bounding lines
        ctx.save();
        ctx.translate(canvas.width/2, canvas.height/2);
        ctx.rotate(angle);
        
        // Radar circle bounds
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.15)';
        ctx.beginPath();
        ctx.arc(0, 0, 70, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
        ctx.beginPath();
        ctx.arc(0, 0, 40, 0, Math.PI * 2);
        ctx.stroke();

        // radar sweep line
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(70, 0);
        ctx.stroke();
        
        ctx.restore();
        
        angle += 0.015;

        // Display camera target scanning coordinates in real-time
        if (state.spots.length > 0) {
            // cycle focus through active or vacant spots to make scanner look functional!
            const spotFocus = state.spots[state.scanIndex];
            const activeCar = state.vehiclesActive.get(spotFocus.id);

            const rectOverlay = document.getElementById('cv-rect');
            const tagText = document.getElementById('cv-tag-text');

            // Move the target overlay box slightly to mimic focus
            if (activeCar) {
                rectOverlay.style.borderColor = spotFocus.type === 'standard' ? 'var(--neon-blue)' : 'var(--neon-green)';
                tagText.innerText = `SCAN: ${spotFocus.id} // OCR: ${activeCar.license} // OK`;
            } else if (spotFocus.status === 'blocked') {
                rectOverlay.style.borderColor = 'var(--neon-yellow)';
                tagText.innerText = `SCAN: ${spotFocus.id} // STAT: MAINTENANCE`;
            } else {
                rectOverlay.style.borderColor = 'rgba(16, 185, 129, 0.4)';
                tagText.innerText = `SCAN: ${spotFocus.id} // STAT: VACANT`;
            }
        }

        requestAnimationFrame(draw);
    }

    // Scan cycle timer (changes focused spot every 3.5 seconds)
    setInterval(() => {
        state.scanIndex = (state.scanIndex + 1) % state.spots.length;
        
        // move scanning CSS target box to slight random offsets to simulate CCTV pan
        const rectOverlay = document.getElementById('cv-rect');
        if (rectOverlay) {
            const rx = 40 + Math.floor(Math.random() * 180);
            const ry = 30 + Math.floor(Math.random() * 90);
            rectOverlay.style.left = `${rx}px`;
            rectOverlay.style.top = `${ry}px`;
        }
    }, 3500);

    requestAnimationFrame(draw);
}
