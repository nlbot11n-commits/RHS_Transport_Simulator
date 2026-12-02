/* =====================================================
   RHS TRANSPORT SIMULATOR
   v0.6
   ===================================================== */

const STORAGE_KEY = "rhs_transport_simulator_v06";

const RHS_SHARE_PERCENT = 25;


/* =====================================================
   PLAYER STATE
   ===================================================== */

let state =
  JSON.parse(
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

  return "৳" +
    value.toLocaleString("en-BD");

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
   SCREEN
   ===================================================== */

function showScreen(screenId) {

  document
    .querySelectorAll(".screen")
    .forEach(screen => {

      screen.classList.remove(
        "active"
      );

    });


  const screen =
    document.getElementById(
      screenId
    );


  if (screen) {

    screen.classList.add(
      "active"
    );

  }


  updateUI();

}


/* =====================================================
   PROFILE
   ===================================================== */

function updateProfile() {

  const level =
    document.getElementById(
      "levelProfile"
    );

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


  if (level) {

    level.textContent =
      state.level;

  }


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

}


/* =====================================================
   GARAGE
   ===================================================== */

function updateGarage() {

  const condition =
    document.getElementById(
      "busCondition"
    );

  const fuel =
    document.getElementById(
      "busFuel"
    );

  const capacity =
    document.getElementById(
      "busCapacity"
    );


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
   GARAGE MESSAGE
   ===================================================== */

function garageMessage(
  message,
  success = true
) {

  const box =
    document.getElementById(
      "garageMessage"
    );


  if (!box) {

    return;

  }


  box.className =
    success
      ? "result success"
      : "result";


  box.innerHTML =
    message;

}


/* =====================================================
   REPAIR BUS
   ===================================================== */

function repairBus() {

  const missing =
    100 - state.bus.condition;


  if (missing <= 0) {

    garageMessage(
      "🔧 Your bus is already in perfect condition.",
      false
    );

    return;

  }


  const repairCost =
    missing * 100;


  if (state.wallet < repairCost) {

    garageMessage(

      `
      <strong>Not enough money.</strong>
      <br>
      Repair cost:
      ${money(repairCost)}
      <br>
      Your wallet:
      ${money(state.wallet)}
      `,

      false

    );

    return;

  }


  state.wallet -=
    repairCost;


  state.bus.condition =
    100;


  saveState();


  garageMessage(

    `
    🔧 <strong>Bus repaired!</strong>
    <br>
    Repair cost:
    -${money(repairCost)}
    <br>
    Condition:
    100%
    `

  );


  updateUI();

}


/* =====================================================
   REFUEL BUS
   ===================================================== */

function refuelBus() {

  const missing =
    100 - state.bus.fuel;


  if (missing <= 0) {

    garageMessage(
      "⛽ Your bus fuel tank is already full.",
      false
    );

    return;

  }


  /*
   Game fuel price:
   ৳100 per 1% fuel
  */

  const fuelCost =
    missing * 100;


  if (state.wallet < fuelCost) {

    garageMessage(

      `
      <strong>Not enough money.</strong>
      <br>
      Refuel cost:
      ${money(fuelCost)}
      <br>
      Your wallet:
      ${money(state.wallet)}
      `,

      false

    );

    return;

  }


  state.wallet -=
    fuelCost;


  state.bus.fuel =
    100;


  saveState();


  garageMessage(

    `
    ⛽ <strong>Bus refueled!</strong>
    <br>
    Fuel cost:
    -${money(fuelCost)}
    <br>
    Fuel:
    100%
    `

  );


  updateUI();

}


/* =====================================================
   CAREER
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

  const missionsCompleted =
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


  missionList.innerHTML =
    "";


  if (missionCount) {

    missionCount.textContent =
      missions.length;

  }


  missions.forEach(
    mission => {

      const locked =
        state.level <
        mission.requiredLevel;


      const card =
        document.createElement(
          "div"
        );


      card.className =
        "mission-card" +
        (
          locked
            ? " locked"
            : ""
        );


      card.innerHTML = `

        <div class="mission-top">

          <span class="${tagClass(
            mission.type
          )}">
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
            ${money(
              mission.grossReward
            )}
          </p>

          <p>
            <strong>Fuel:</strong>
            -${money(
              mission.fuel
            )}
          </p>

          <p>
            <strong>Toll:</strong>
            -${money(
              mission.toll
            )}
          </p>

          <p>
            <strong>Repair:</strong>
            -${money(
              mission.repair
            )}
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
              🔒 Requires Level
              ${mission.requiredLevel}
            </div>
            `

            :

            `
            <button
              onclick="
                startMission(
                  ${mission.id}
                )
              "
            >
              START MISSION
            </button>
            `
        }

      `;


      missionList.appendChild(
        card
      );

    }
  );

}


/* =====================================================
   START MISSION
   ===================================================== */

function startMission(id) {

  const mission =
    missions.find(
      item =>
        item.id === id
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


  /*
   The bus must have enough fuel
   and must be in usable condition.
  */

  if (state.bus.fuel <= 0) {

    const result =
      document.getElementById(
        "missionResult"
      );


    if (result) {

      result.className =
        "result";

      result.innerHTML = `
        <strong>⛽ Bus cannot start.</strong>
        <br>
        Your bus has no fuel.
        <br>
        Go to Garage and refuel.
      `;

    }

    return;

  }


  if (state.bus.condition <= 0) {

    const result =
      document.getElementById(
        "missionResult"
      );


    if (result) {

      result.className =
        "result";

      result.innerHTML = `
        <strong>🔧 Bus cannot start.</strong>
        <br>
        Your bus needs repair.
        <br>
        Go to Garage and repair it.
      `;

    }

    return;

  }


  /* RHS SHARE */

  const rhsShare =
    Math.floor(
      mission.grossReward *
      RHS_SHARE_PERCENT /
      100
    );


  /* NET */

  const net =
    mission.grossReward
    - mission.fuel
    - mission.toll
    - mission.repair
    - rhsShare;


  /* PLAYER */

  state.wallet +=
    net;


  state.xp +=
    mission.xp;


  state.reputation +=
    mission.reputation;


  state.missionsCompleted +=
    1;


  /* =================================================
     BUS FUEL
     ================================================= */

  const fuelUsed =
    Math.min(
      state.bus.fuel,
      Math.max(
        5,
        Math.floor(
          mission.fuel / 500
        )
      )
    );


  state.bus.fuel -=
    fuelUsed;


  /* =================================================
     BUS CONDITION
     ================================================= */

  const conditionUsed =
    Math.min(
      state.bus.condition,
      Math.max(
        1,
        Math.floor(
          mission.repair / 500
        )
      )
    );


  state.bus.condition -=
    conditionUsed;


  /* LEVEL */

  state.level =
    calculateLevel();


  saveState();


  /* RESULT */

  const result =
    document.getElementById(
      "missionResult"
    );


  if (result) {

    result.className =
      "result success";


    result.innerHTML = `

      <h3>
        Mission Completed!
      </h3>


      <p>
        <strong>Route:</strong>
        ${mission.from}
        →
        ${mission.to}
      </p>


      <p>
        <strong>Gross Reward:</strong>
        ${money(
          mission.grossReward
        )}
      </p>


      <p>
        <strong>Fuel:</strong>
        -${money(
          mission.fuel
        )}
      </p>


      <p>
        <strong>Toll:</strong>
        -${money(
          mission.toll
        )}
      </p>


      <p>
        <strong>Repair:</strong>
        -${money(
          mission.repair
        )}
      </p>


      <p>
        <strong>RHS Share:</strong>
        -${money(
          rhsShare
        )}
      </p>


      <hr>


      <p>
        <strong>
          Your Net Earnings:
        </strong>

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
        <strong>
          Bus Fuel Used:
        </strong>

        ${fuelUsed}%
      </p>


      <p>
        <strong>
          Bus Fuel Remaining:
        </strong>

        ${state.bus.fuel}%
      </p>


      <p>
        <strong>
          Bus Condition:
        </strong>

        ${state.bus.condition}%
      </p>


      <p>
        <strong>
          Current Level:
        </strong>

        ${state.level}
      </p>

    `;

  }


  updateUI();

}


/* =====================================================
   UPDATE UI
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
   START
   ===================================================== */

updateUI();
