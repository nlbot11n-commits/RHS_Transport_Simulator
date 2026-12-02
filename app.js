/* =====================================================
   RHS TRANSPORT SIMULATOR
   v0.5
   ===================================================== */

const STORAGE_KEY = "rhs_transport_simulator_v05";

const RHS_SHARE_PERCENT = 25;


/* =====================================================
   PLAYER STATE
   ===================================================== */

let state = JSON.parse(
  localStorage.getItem(STORAGE_KEY)
) || {

  wallet: 0,

  xp: 0,

  reputation: 0,

  missionsCompleted: 0,

  level: 1,

  bus: {

    name: "RHS Starter Bus",

    ownership: "RHS Travels",

    status: "Borrowed",

    condition: 100,

    fuel: 100,

    capacity: 40

  }

};


/* =====================================================
   MISSIONS
   ===================================================== */

const missions = [

  {
    id: 1,

    type: "LOCAL",

    from: "Dhaka",

    to: "Narsingdi",

    distance: "Approx. 50 km",

    grossReward: 20000,

    fuel: 2500,

    toll: 500,

    repair: 1000,

    xp: 100,

    reputation: 5,

    requiredLevel: 1
  },

  {
    id: 2,

    type: "LOCAL",

    from: "Narsingdi",

    to: "Bhairab",

    distance: "Approx. 45 km",

    grossReward: 22000,

    fuel: 2800,

    toll: 600,

    repair: 1000,

    xp: 120,

    reputation: 6,

    requiredLevel: 2
  },

  {
    id: 3,

    type: "DIRECT",

    from: "Dhaka",

    to: "Cumilla",

    distance: "Approx. 100 km",

    grossReward: 35000,

    fuel: 5000,

    toll: 1000,

    repair: 1500,

    xp: 180,

    reputation: 10,

    requiredLevel: 2
  },

  {
    id: 4,

    type: "DIRECT",

    from: "Dhaka",

    to: "Chattogram",

    distance: "Approx. 240 km",

    grossReward: 60000,

    fuel: 11000,

    toll: 1800,

    repair: 2500,

    xp: 300,

    reputation: 15,

    requiredLevel: 3
  },

  {
    id: 5,

    type: "RESERVED",

    from: "Dhaka",

    to: "Sylhet Tour",

    distance: "Approx. 240 km",

    grossReward: 75000,

    fuel: 12000,

    toll: 1500,

    repair: 3000,

    xp: 400,

    reputation: 20,

    requiredLevel: 4
  }

];


/* =====================================================
   SAVE STATE
   ===================================================== */

function saveState() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state)
  );

}


/* =====================================================
   MONEY FORMAT
   ===================================================== */

function money(value) {

  return "৳" + value.toLocaleString("en-BD");

}


/* =====================================================
   LEVEL SYSTEM
   ===================================================== */

function calculateLevel() {

  if (state.xp >= 1000) {

    return 5;

  }

  if (state.xp >= 600) {

    return 4;

  }

  if (state.xp >= 300) {

    return 3;

  }

  if (state.xp >= 100) {

    return 2;

  }

  return 1;

}


/* =====================================================
   SCREEN SYSTEM
   ===================================================== */

function showScreen(screenId) {

  document
    .querySelectorAll(".screen")
    .forEach(screen => {

      screen.classList.remove("active");

    });


  const screen =
    document.getElementById(screenId);


  if (screen) {

    screen.classList.add("active");

  }


  updateUI();

}


/* =====================================================
   PROFILE
   ===================================================== */

function updateProfile() {

  const level =
    document.getElementById("levelProfile");

  const wallet =
    document.getElementById("walletProfile");

  const xp =
    document.getElementById("xpProfile");

  const rep =
    document.getElementById("repProfile");

  const missionsCompleted =
    document.getElementById("missionsProfile");


  if (level) {

    level.textContent = state.level;

  }


  if (wallet) {

    wallet.textContent =
      money(state.wallet);

  }


  if (xp) {

    xp.textContent = state.xp;

  }


  if (rep) {

    rep.textContent =
      state.reputation;

  }


  if (missionsCompleted) {

    missionsCompleted.textContent =
      state.missionsCompleted;

  }

}


/* =====================================================
   GARAGE
   ===================================================== */

function updateGarage() {

  const condition =
    document.getElementById("busCondition");

  const fuel =
    document.getElementById("busFuel");

  const capacity =
    document.getElementById("busCapacity");


  if (condition) {

    condition.textContent =
      state.bus.condition + "%";

  }


  if (fuel) {

    fuel.textContent =
      state.bus.fuel + "%";

  }


  if (capacity) {

    capacity.textContent =
      state.bus.capacity;

  }

}


/* =====================================================
   CAREER
   ===================================================== */

function updateCareer() {

  const level =
    document.getElementById("careerLevel");

  const xp =
    document.getElementById("careerXP");

  const rep =
    document.getElementById("careerRep");

  const missionsCompleted =
    document.getElementById("careerMissions");


  if (level) {

    level.textContent =
      state.level;

  }


  if (xp) {

    xp.textContent =
      state.xp;

  }


  if (rep) {

    rep.textContent =
      state.reputation;

  }


  if (missionsCompleted) {

    missionsCompleted.textContent =
      state.missionsCompleted;

  }

}


/* =====================================================
   MISSION TAG
   ===================================================== */

function tagClass(type) {

  if (type === "DIRECT") {

    return "tag direct";

  }

  if (type === "RESERVED") {

    return "tag reserved";

  }

  return "tag";

}


/* =====================================================
   RENDER MISSIONS
   ===================================================== */

function renderMissions() {

  const missionList =
    document.getElementById("missionList");


  const missionCount =
    document.getElementById("missionCount");


  if (!missionList) {

    return;

  }


  missionList.innerHTML = "";


  if (missionCount) {

    missionCount.textContent =
      missions.length;

  }


  missions.forEach(mission => {

    const locked =
      state.level < mission.requiredLevel;


    const card =
      document.createElement("div");


    card.className =
      "mission-card" +
      (locked ? " locked" : "");


    card.innerHTML = `

      <div class="mission-top">

        <span class="${tagClass(mission.type)}">
          ${mission.type}
        </span>

        <span class="difficulty">
          Level ${mission.requiredLevel}
        </span>

      </div>


      <div class="route">

        ${mission.from}

        <span class="route-arrow">
          →
        </span>

        ${mission.to}

      </div>


      <div class="route-info">

        ${mission.distance}

      </div>


      <div class="mission-data">

        <p>
          <strong>Gross Reward:</strong>
          ${money(mission.grossReward)}
        </p>

        <p>
          <strong>Fuel:</strong>
          -${money(mission.fuel)}
        </p>

        <p>
          <strong>Toll:</strong>
          -${money(mission.toll)}
        </p>

        <p>
          <strong>Repair:</strong>
          -${money(mission.repair)}
        </p>

        <p>
          <strong>RHS Share:</strong>
          ${RHS_SHARE_PERCENT}%
        </p>

      </div>


      ${
        locked

        ?

        `
        <div class="lock-label">
          🔒 Requires Level ${mission.requiredLevel}
        </div>
        `

        :

        `
        <button
          onclick="startMission(${mission.id})"
        >
          START MISSION
        </button>
        `

      }

    `;


    missionList.appendChild(card);

  });

}


/* =====================================================
   START MISSION
   ===================================================== */

function startMission(id) {

  const mission =
    missions.find(
      item => item.id === id
    );


  if (!mission) {

    return;

  }


  if (
    state.level <
    mission.requiredLevel
  ) {

    return;

  }


  const rhsShare =
    Math.floor(
      mission.grossReward *
      RHS_SHARE_PERCENT /
      100
    );


  const net =
    mission.grossReward
    - mission.fuel
    - mission.toll
    - mission.repair
    - rhsShare;


  state.wallet += net;

  state.xp += mission.xp;

  state.reputation +=
    mission.reputation;

  state.missionsCompleted += 1;


  /* BUS EFFECTS */

  state.bus.fuel -=
    Math.min(
      25,
      Math.max(
        5,
        Math.floor(
          mission.fuel /
          500
        )
      )
    );


  state.bus.condition -=
    Math.min(
      10,
      Math.max(
        1,
        Math.floor(
          mission.repair /
          500
        )
      )
    );


  if (state.bus.fuel < 0) {

    state.bus.fuel = 0;

  }


  if (state.bus.condition < 0) {

    state.bus.condition = 0;

  }


  state.level =
    calculateLevel();


  saveState();


  const result =
    document.getElementById(
      "missionResult"
    );


  if (result) {

    result.className =
      "result success";


    result.innerHTML = `

      <h3>Mission Completed!</h3>

      <p>
        <strong>Route:</strong>
        ${mission.from} → ${mission.to}
      </p>

      <p>
        <strong>Gross Reward:</strong>
        ${money(mission.grossReward)}
      </p>

      <p>
        <strong>Fuel:</strong>
        -${money(mission.fuel)}
      </p>

      <p>
        <strong>Toll:</strong>
        -${money(mission.toll)}
      </p>

      <p>
        <strong>Repair:</strong>
        -${money(mission.repair)}
      </p>

      <p>
        <strong>RHS Share:</strong>
        -${money(rhsShare)}
      </p>

      <hr>

      <p>
        <strong>Your Net Earnings:</strong>
        ${money(net)}
      </p>

      <p>
        <strong>XP:</strong>
        +${mission.xp}
      </p>

      <p>
        <strong>Reputation:</strong>
        +${mission.reputation}
      </p>

      <hr>

      <p>
        <strong>Bus Fuel:</strong>
        ${state.bus.fuel}%
      </p>

      <p>
        <strong>Bus Condition:</strong>
        ${state.bus.condition}%
      </p>

      <p>
        <strong>Current Level:</strong>
        ${state.level}
      </p>

    `;

  }


  updateUI();

}


/* =====================================================
   UPDATE EVERYTHING
   ===================================================== */

function updateUI() {

  state.level =
    calculateLevel();


  updateProfile();

  updateGarage();

  updateCareer();

  renderMissions();

}


/* =====================================================
   START GAME
   ===================================================== */

updateUI();
