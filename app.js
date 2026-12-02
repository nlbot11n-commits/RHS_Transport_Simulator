const STORAGE_KEY = "rhs_transport_simulator_v03";

const state =
  JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
    wallet: 0,
    xp: 0,
    reputation: 0,
    missionsCompleted: 0,
    level: 1
  };

const mission = {
  grossReward: 20000,
  rhsSharePercent: 25,
  fuel: 2500,
  toll: 500,
  repair: 1000,
  xp: 100,
  reputation: 5
};

const screens =
  document.querySelectorAll(".screen");

const navigationButtons =
  document.querySelectorAll("[data-screen]");


/* =====================================================
   SAVE GAME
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
  return `৳${Number(value).toLocaleString("en-BD")}`;
}


/* =====================================================
   SCREEN NAVIGATION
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
   UPDATE UI
===================================================== */

function updateUI() {

  state.level =
    calculateLevel();


  /* PROFILE */

  const walletProfile =
    document.getElementById(
      "walletProfile"
    );

  const xpProfile =
    document.getElementById(
      "xpProfile"
    );

  const repProfile =
    document.getElementById(
      "repProfile"
    );

  const missionsProfile =
    document.getElementById(
      "missionsProfile"
    );

  const levelProfile =
    document.getElementById(
      "levelProfile"
    );


  if (walletProfile) {
    walletProfile.textContent =
      money(state.wallet);
  }

  if (xpProfile) {
    xpProfile.textContent =
      state.xp;
  }

  if (repProfile) {
    repProfile.textContent =
      state.reputation;
  }

  if (missionsProfile) {
    missionsProfile.textContent =
      state.missionsCompleted;
  }

  if (levelProfile) {
    levelProfile.textContent =
      state.level;
  }


  /* CAREER */

  const careerLevel =
    document.getElementById(
      "careerLevel"
    );

  const careerXP =
    document.getElementById(
      "careerXP"
    );

  const careerRep =
    document.getElementById(
      "careerRep"
    );

  const careerMissions =
    document.getElementById(
      "careerMissions"
    );


  if (careerLevel) {
    careerLevel.textContent =
      state.level;
  }

  if (careerXP) {
    careerXP.textContent =
      state.xp;
  }

  if (careerRep) {
    careerRep.textContent =
      state.reputation;
  }

  if (careerMissions) {
    careerMissions.textContent =
      state.missionsCompleted;
  }

}


/* =====================================================
   COMPLETE FIRST MISSION
===================================================== */

const completeMission =
  document.getElementById(
    "completeMission"
  );


if (completeMission) {

  completeMission.addEventListener(
    "click",
    () => {

      const rhsShare =
        mission.grossReward *
        (
          mission.rhsSharePercent /
          100
        );


      const netEarnings =
        mission.grossReward -
        rhsShare -
        mission.fuel -
        mission.toll -
        mission.repair;


      /* ADD MONEY */

      state.wallet +=
        netEarnings;


      /* ADD XP */

      state.xp +=
        mission.xp;


      /* ADD REPUTATION */

      state.reputation +=
        mission.reputation;


      /* ADD COMPLETED MISSION */

      state.missionsCompleted +=
        1;


      /* UPDATE LEVEL */

      state.level =
        calculateLevel();


      /* SAVE */

      saveState();


      /* UPDATE SCREEN */

      updateUI();


      const result =
        document.getElementById(
          "missionResult"
        );


      result.innerHTML = `

        <h3>
          MISSION COMPLETED ✓
        </h3>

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
          RHS Travels Share (25%):
          <strong>
            -${money(rhsShare)}
          </strong>
        </p>

        <hr>

        <p>
          Your Net Earnings:
          <strong>
            ${money(netEarnings)}
          </strong>
        </p>

        <p>
          Wallet Balance:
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


      completeMission.disabled =
        true;


      completeMission.textContent =
        "MISSION COMPLETED";

    }
  );

}


/* =====================================================
   INITIAL LOAD
===================================================== */

updateUI();
