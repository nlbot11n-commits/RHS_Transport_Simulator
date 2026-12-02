const STORAGE_KEY = "rhs_transport_simulator_v04";

const state =
  JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
    wallet: 0,
    xp: 0,
    reputation: 0,
    missionsCompleted: 0,
    level: 1
  };

const missions = [
  {
    id: 1,
    type: "LOCAL",
    route: "Dhaka → Narsingdi",
    description:
      "Local passenger service with roadside and bus-stop pickups.",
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
    route: "Narsingdi → Bhairab",
    description:
      "Local passenger service through towns and roadside stops.",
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
    route: "Dhaka → Cumilla",
    description:
      "Direct terminal-to-terminal passenger service.",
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
    route: "Dhaka → Chattogram",
    description:
      "Long-distance direct service between major terminals.",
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
    route: "Dhaka → Sylhet Tour",
    description:
      "Reserved private tour service for a group of passengers.",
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

const RHS_SHARE_PERCENT = 25;

const screens =
  document.querySelectorAll(".screen");

const navigationButtons =
  document.querySelectorAll("[data-screen]");


/* =====================================================
   SAVE
===================================================== */

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state)
  );
}


/* =====================================================
   MONEY
===================================================== */

function money(value) {
  return `৳${Number(value).toLocaleString("en-BD")}`;
}


/* =====================================================
   LEVEL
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
   NAVIGATION
===================================================== */

function showScreen(id) {

  screens.forEach(screen => {

    screen.classList.toggle(
      "active",
      screen.id === id
    );

  });

  updateUI();

  window.scrollTo(0, 0);
}


navigationButtons.forEach(button => {

  button.addEventListener(
    "click",
    () => {

      showScreen(
        button.dataset.screen
      );

    }
  );

});


/* =====================================================
   UPDATE PROFILE
===================================================== */

function updateProfile() {

  const wallet =
    document.getElementById(
      "walletProfile"
    );

  const xp =
    document.getElementById(
      "xpProfile"
    );

  const rep =
    document.getElementById(
      "repProfile"
    );

  const missionsCompleted =
    document.getElementById(
      "missionsProfile"
    );

  const level =
    document.getElementById(
      "levelProfile"
    );


  if (wallet) {
    wallet.textContent =
      money(state.wallet);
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

  if (level) {
    level.textContent =
      state.level;
  }
}


/* =====================================================
   UPDATE CAREER
===================================================== */

function updateCareer() {

  const level =
    document.getElementById(
      "careerLevel"
    );

  const xp =
    document.getElementById(
      "careerXP"
    );

  const rep =
    document.getElementById(
      "careerRep"
    );

  const completed =
    document.getElementById(
      "careerMissions"
    );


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

  if (completed) {
    completed.textContent =
      state.missionsCompleted;
  }
}


/* =====================================================
   MISSION TAG CLASS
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
   RENDER MISSION BOARD
===================================================== */

function renderMissions() {

  const missionList =
    document.getElementById(
      "missionList"
    );

  const missionCount =
    document.getElementById(
      "missionCount"
    );


  if (!missionList) {
    return;
  }


  missionList.innerHTML = "";


  let availableCount = 0;


  missions.forEach(mission => {

    const unlocked =
      state.level >=
      mission.requiredLevel;


    if (unlocked) {
      availableCount++;
    }


    const card =
      document.createElement(
        "div"
      );

    card.className =
      "mission-card" +
      (
        unlocked
          ? ""
          : " locked"
      );


    const difficulty =
      mission.requiredLevel === 1
        ? "★☆☆"
        : mission.requiredLevel === 2
        ? "★★☆"
        : "★★★";


    card.innerHTML = `

      <div class="mission-top">

        <span class="${tagClass(mission.type)}">
          ${mission.type}
        </span>

        <span class="difficulty">
          ${difficulty}
        </span>

      </div>

      <h3 class="route">
        ${mission.route}
      </h3>

      <p>
        ${mission.description}
      </p>

      <p class="route-info">
        🛣️ ${mission.distance}
      </p>

      <div class="mission-data">

        <span>
          Gross Reward
          <br>
          <strong>
            ${money(mission.grossReward)}
          </strong>
        </span>

        <span>
          RHS Share
          <br>
          <strong>
            ${RHS_SHARE_PERCENT}%
          </strong>
        </span>

      </div>

      ${
        unlocked
          ? `
            <button
              class="primary mission-button"
              data-mission-id="${mission.id}"
            >
              START MISSION
            </button>
          `
          : `
            <p class="lock-label">
              🔒 Requires Career Level
              ${mission.requiredLevel}
            </p>

            <button disabled>
              LOCKED
            </button>
          `
      }

    `;


    missionList.appendChild(
      card
    );

  });


  if (missionCount) {
    missionCount.textContent =
      availableCount;
  }


  document
    .querySelectorAll(
      ".mission-button"
    )
    .forEach(button => {

      button.addEventListener(
        "click",
        () => {

          const id =
            Number(
              button.dataset.missionId
            );

          startMission(id);

        }
      );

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
    mission.grossReward *
    (
      RHS_SHARE_PERCENT /
      100
    );


  const net =
    mission.grossReward -
    rhsShare -
    mission.fuel -
    mission.toll -
    mission.repair;


  state.wallet +=
    net;


  state.xp +=
    mission.xp;


  state.reputation +=
    mission.reputation;


  state.missionsCompleted +=
    1;


  state.level =
    calculateLevel();


  saveState();

  updateUI();


  const result =
    document.getElementById(
      "missionResult"
    );


  result.innerHTML = `

    <h3 class="success">
      MISSION COMPLETED ✓
    </h3>

    <p>
      Route:
      <strong>
        ${mission.route}
      </strong>
    </p>

    <p>
      Gross Reward:
      <strong>
        ${money(mission.grossReward)}
      </strong>
    </p>

    <p>
      Fuel:
      <strong>
        -${money(mission.fuel)}
      </strong>
    </p>

    <p>
      Toll:
      <strong>
        -${money(mission.toll)}
      </strong>
    </p>

    <p>
      Repair:
      <strong>
        -${money(mission.repair)}
      </strong>
    </p>

    <p>
      RHS Travels Share:
      <strong>
        -${money(rhsShare)}
      </strong>
    </p>

    <hr>

    <p>
      Net Earnings:
      <strong>
        ${money(net)}
      </strong>
    </p>

    <p>
      Wallet:
      <strong>
        ${money(state.wallet)}
      </strong>
    </p>

    <p>
      XP:
      <strong>
        +${mission.xp}
      </strong>
    </p>

    <p>
      Reputation:
      <strong>
        +${mission.reputation}
      </strong>
    </p>

    <p>
      Career Level:
      <strong>
        ${state.level}
      </strong>
    </p>

  `;


  result.classList.remove(
    "hidden"
  );


  result.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });


  renderMissions();
}


/* =====================================================
   UPDATE EVERYTHING
===================================================== */

function updateUI() {

  state.level =
    calculateLevel();

  updateProfile();

  updateCareer();

  renderMissions();
}


/* =====================================================
   START
===================================================== */

updateUI();
