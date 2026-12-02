const STORAGE_KEY = "rhs_transport_simulator_v10";

const RHS_SHARE_PERCENT = 25;

const missions = [
  {
    id: 1,
    type: "LOCAL",
    route: "Dhaka → Narsingdi",
    distance: 50,
    gross: 20000,
    fuel: 2500,
    toll: 500,
    repair: 1000,
    xp: 100,
    rep: 5,
    req: 1
  },
  {
    id: 2,
    type: "LOCAL",
    route: "Narsingdi → Bhairab",
    distance: 45,
    gross: 22000,
    fuel: 2800,
    toll: 600,
    repair: 1000,
    xp: 120,
    rep: 6,
    req: 2
  },
  {
    id: 3,
    type: "DIRECT",
    route: "Dhaka → Cumilla",
    distance: 100,
    gross: 35000,
    fuel: 5000,
    toll: 1000,
    repair: 1500,
    xp: 180,
    rep: 10,
    req: 2
  },
  {
    id: 4,
    type: "DIRECT",
    route: "Dhaka → Chattogram",
    distance: 240,
    gross: 60000,
    fuel: 11000,
    toll: 1800,
    repair: 2500,
    xp: 300,
    rep: 15,
    req: 3
  },
  {
    id: 5,
    type: "RESERVED",
    route: "Dhaka → Sylhet Tour",
    distance: 240,
    gross: 75000,
    fuel: 12000,
    toll: 1500,
    repair: 3000,
    xp: 400,
    rep: 20,
    req: 4
  }
];

const buses = [
  {
    id: "starter",
    name: "RHS Starter Bus",
    price: 0,
    ownership: "RHS Travels",
    status: "Borrowed",
    condition: 100,
    fuel: 100,
    capacity: 40,
    economy: "Standard",
    req: 1,
    borrowed: true
  },
  {
    id: "rk",
    name: "Rk Travels Coach",
    price: 6500000,
    ownership: "Player",
    status: "Owned",
    condition: 100,
    fuel: 100,
    capacity: 45,
    economy: "Good",
    req: 3,
    borrowed: false
  },
  {
    id: "jj",
    name: "J.J Travels Coach",
    price: 8500000,
    ownership: "Player",
    status: "Owned",
    condition: 100,
    fuel: 100,
    capacity: 48,
    economy: "Very Good",
    req: 4,
    borrowed: false
  },
  {
    id: "green",
    name: "Green Travels Coach",
    price: 12000000,
    ownership: "Player",
    status: "Owned",
    condition: 100,
    fuel: 100,
    capacity: 52,
    economy: "Premium",
    req: 5,
    borrowed: false
  }
];

function defaultState() {
  return {
    wallet: 0,
    xp: 0,
    reputation: 0,
    missionsCompleted: 0,
    level: 1,
    ownedBusIds: [],
    activeBusId: "starter",
    buses: {
      starter: {
        condition: 100,
        fuel: 100
      }
    }
  };
}

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return defaultState();

    const base = defaultState();
    const merged = {
      ...base,
      ...saved,
      buses: {
        ...base.buses,
        ...(saved.buses || {})
      }
    };

    if (!merged.buses.starter) {
      merged.buses.starter = { condition: 100, fuel: 100 };
    }

    return merged;
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return "৳" + Math.max(0, Math.round(value)).toLocaleString("en-BD");
}

function getLevel(xp) {
  if (xp >= 1000) return 5;
  if (xp >= 600) return 4;
  if (xp >= 300) return 3;
  if (xp >= 100) return 2;
  return 1;
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  const target = document.getElementById(id);
  if (target) target.classList.add("active");

  renderAll();
  window.scrollTo(0, 0);
}

function getBusDefinition(id) {
  return buses.find(bus => bus.id === id);
}

function getBusState(id) {
  if (!state.buses[id]) {
    state.buses[id] = {
      condition: 100,
      fuel: 100
    };
  }

  return state.buses[id];
}

function renderProfile() {
  document.getElementById("levelProfile").textContent = state.level;
  document.getElementById("walletProfile").textContent = money(state.wallet);
  document.getElementById("xpProfile").textContent = state.xp;
  document.getElementById("repProfile").textContent = state.reputation;
  document.getElementById("missionsProfile").textContent = state.missionsCompleted;

  document.getElementById("careerLevel").textContent = state.level;
  document.getElementById("careerXP").textContent = state.xp;
  document.getElementById("careerRep").textContent = state.reputation;
  document.getElementById("careerMissions").textContent = state.missionsCompleted;
}

function renderGarage() {
  const container = document.getElementById("garageBusList");

  const owned = [
    "starter",
    ...state.ownedBusIds
  ];

  container.innerHTML = owned.map(id => {
    const definition = getBusDefinition(id);
    if (!definition) return "";

    const busState = getBusState(id);
    const active = state.activeBusId === id;

    return `
      <div class="bus-card">
        <span class="bus-status">
          ${active ? "ACTIVE BUS" : definition.borrowed ? "BORROWED" : "OWNED"}
        </span>

        <h3>${definition.name}</h3>

        <p><strong>Ownership:</strong> ${definition.ownership === "Player" ? "You" : definition.ownership}</p>
        <p><strong>Status:</strong> ${active ? "In Service" : definition.borrowed ? "Free to Borrow" : "Owned"}</p>

        <div class="bus-info">
          <p><strong>Condition:</strong> ${Math.round(busState.condition)}%</p>
          <p><strong>Fuel:</strong> ${Math.round(busState.fuel)}%</p>
          <p><strong>Capacity:</strong> ${definition.capacity}</p>
          <p><strong>Fuel Economy:</strong> ${definition.economy}</p>
        </div>

        <div class="bus-actions">
          ${
            active
              ? `<button disabled>ACTIVE BUS</button>`
              : `<button onclick="setActiveBus('${id}')">USE THIS BUS</button>`
          }

          <button class="repair-button" onclick="repairBus('${id}')">
            🔧 REPAIR BUS
          </button>

          <button class="refuel-button" onclick="refuelBus('${id}')">
            ⛽ REFUEL BUS
          </button>
        </div>
      </div>
    `;
  }).join("");
}

function renderMarket() {
  const container = document.getElementById("busMarketList");

  container.innerHTML = buses
    .filter(bus => !bus.borrowed)
    .map(bus => {
      const owned = state.ownedBusIds.includes(bus.id);
      const locked = state.level < bus.req;
      const canBuy = !owned && !locked && state.wallet >= bus.price;

      let button = "";

      if (owned) {
        button = `<button disabled>ALREADY OWNED</button>`;
      } else if (locked) {
        button = `<button disabled>🔒 REQUIRES LEVEL ${bus.req}</button>`;
      } else if (state.wallet < bus.price) {
        button = `<button disabled>NEED ${money(bus.price - state.wallet)} MORE</button>`;
      } else {
        button = `<button class="buy-button" onclick="buyBus('${bus.id}')">BUY BUS</button>`;
      }

      return `
        <div class="market-card ${locked ? "market-locked" : ""}">
          <h3>${bus.name}</h3>

          <div class="market-price">
            ${money(bus.price)}
          </div>

          <p><strong>Passenger Capacity:</strong> ${bus.capacity}</p>
          <p><strong>Fuel Economy:</strong> ${bus.economy}</p>
          <p><strong>Required Level:</strong> ${bus.req}</p>

          ${button}
        </div>
      `;
    }).join("");
}

function renderMissions() {
  const container = document.getElementById("missionList");
  document.getElementById("missionCount").textContent = missions.length;

  container.innerHTML = missions.map(mission => {
    const locked = state.level < mission.req;

    return `
      <div class="mission-card ${locked ? "locked" : ""}">
        <div class="mission-tags">
          <span class="mission-tag">${mission.type}</span>
          <span class="mission-tag">${mission.distance} km</span>
          <span class="mission-tag">Level ${mission.req}</span>
        </div>

        <h3>${mission.route}</h3>

        <div class="mission-data">
          <p><strong>Gross Reward:</strong> ${money(mission.gross)}</p>
          <p><strong>Fuel Cost:</strong> −${money(mission.fuel)}</p>
          <p><strong>Toll:</strong> −${money(mission.toll)}</p>
          <p><strong>Repair/Damage:</strong> −${money(mission.repair)}</p>
          <p><strong>RHS Share:</strong> −${money(mission.gross * RHS_SHARE_PERCENT / 100)}</p>
          <p><strong>XP:</strong> +${mission.xp}</p>
          <p><strong>Reputation:</strong> +${mission.rep}</p>
        </div>

        ${
          locked
            ? `<button disabled>🔒 LOCKED — REQUIRES LEVEL ${mission.req}</button>`
            : `<button onclick="completeMission(${mission.id})">START / COMPLETE MISSION</button>`
        }
      </div>
    `;
  }).join("");
}

function renderAll() {
  state.level = getLevel(state.xp);

  renderProfile();
  renderGarage();
  renderMarket();
  renderMissions();

  saveState();
}

function setMessage(id, html, type = "") {
  const box = document.getElementById(id);
  box.innerHTML = html;
  box.classList.remove("hidden", "success", "error");

  if (type) box.classList.add(type);
}

function setActiveBus(id) {
  if (id !== "starter" && !state.ownedBusIds.includes(id)) return;

  state.activeBusId = id;
  saveState();
  renderAll();

  setMessage(
    "garageMessage",
    `<strong>${getBusDefinition(id).name}</strong> is now your active bus.`,
    "success"
  );
}

function buyBus(id) {
  const bus = getBusDefinition(id);

  if (!bus || bus.borrowed) return;

  if (state.ownedBusIds.includes(id)) {
    setMessage("marketMessage", "You already own this bus.", "error");
    return;
  }

  if (state.level < bus.req) {
    setMessage(
      "marketMessage",
      `You need Level ${bus.req} to buy this bus.`,
      "error"
    );
    return;
  }

  if (state.wallet < bus.price) {
    setMessage(
      "marketMessage",
      `Not enough money. You need ${money(bus.price - state.wallet)} more.`,
      "error"
    );
    return;
  }

  state.wallet -= bus.price;
  state.ownedBusIds.push(id);
  state.buses[id] = {
    condition: 100,
    fuel: 100
  };

  state.activeBusId = id;

  saveState();
  renderAll();

  setMessage(
    "marketMessage",
    `<strong>${bus.name}</strong> purchased successfully! It is now your active bus.`,
    "success"
  );
}

function repairBus(id) {
  const definition = getBusDefinition(id);
  const bus = getBusState(id);

  const missing = Math.max(0, 100 - bus.condition);

  if (missing <= 0) {
    setMessage(
      "garageMessage",
      `${definition.name} does not need repair.`,
      "success"
    );
    return;
  }

  const cost = Math.ceil(missing) * 100;

  if (state.wallet < cost) {
    setMessage(
      "garageMessage",
      `Repair costs ${money(cost)}. You need ${money(cost - state.wallet)} more.`,
      "error"
    );
    return;
  }

  state.wallet -= cost;
  bus.condition = 100;

  saveState();
  renderAll();

  setMessage(
    "garageMessage",
    `${definition.name} repaired for ${money(cost)}.`,
    "success"
  );
}

function refuelBus(id) {
  const definition = getBusDefinition(id);
  const bus = getBusState(id);

  const missing = Math.max(0, 100 - bus.fuel);

  if (missing <= 0) {
    setMessage(
      "garageMessage",
      `${definition.name} already has full fuel.`,
      "success"
    );
    return;
  }

  const cost = Math.ceil(missing) * 100;

  if (state.wallet < cost) {
    setMessage(
      "garageMessage",
      `Refueling costs ${money(cost)}. You need ${money(cost - state.wallet)} more.`,
      "error"
    );
    return;
  }

  state.wallet -= cost;
  bus.fuel = 100;

  saveState();
  renderAll();

  setMessage(
    "garageMessage",
    `${definition.name} refueled for ${money(cost)}.`,
    "success"
  );
}

function completeMission(id) {
  const mission = missions.find(item => item.id === id);

  if (!mission) return;

  if (state.level < mission.req) {
    setMessage(
      "missionResult",
      `You need Level ${mission.req} for this mission.`,
      "error"
    );
    return;
  }

  const activeDefinition = getBusDefinition(state.activeBusId);
  const activeBus = getBusState(state.activeBusId);

  if (!activeDefinition || !activeBus) return;

  if (activeBus.fuel <= 0) {
    setMessage(
      "missionResult",
      "Your bus has no fuel. Refuel before starting a mission.",
      "error"
    );
    return;
  }

  if (activeBus.condition <= 0) {
    setMessage(
      "missionResult",
      "Your bus is badly damaged. Repair it before starting a mission.",
      "error"
    );
    return;
  }

  const rhsShare = mission.gross * RHS_SHARE_PERCENT / 100;
  const net = mission.gross - mission.fuel - mission.toll - mission.repair - rhsShare;

  activeBus.fuel = Math.max(
    0,
    activeBus.fuel - Math.max(5, mission.distance / 5)
  );

  activeBus.condition = Math.max(
    0,
    activeBus.condition - Math.max(2, mission.repair / 500)
  );

  state.wallet += net;
  state.xp += mission.xp;
  state.reputation += mission.rep;
  state.missionsCompleted += 1;
  state.level = getLevel(state.xp);

  saveState();
  renderAll();

  setMessage(
    "missionResult",
    `
      <strong>Mission Completed!</strong><br><br>
      Route: ${mission.route}<br>
      Gross Reward: ${money(mission.gross)}<br>
      Fuel: −${money(mission.fuel)}<br>
      Toll: −${money(mission.toll)}<br>
      Repair/Damage: −${money(mission.repair)}<br>
      RHS 25% Share: −${money(rhsShare)}<br>
      <strong>Net Earnings: ${money(net)}</strong><br><br>
      +${mission.xp} XP<br>
      +${mission.rep} Reputation<br><br>
      Bus Fuel: ${Math.round(activeBus.fuel)}%<br>
      Bus Condition: ${Math.round(activeBus.condition)}%<br>
      Current Wallet: ${money(state.wallet)}
    `,
    "success"
  );
}

renderAll();
