const STORAGE_KEY = "rhs_transport_simulator_v02";

const state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  wallet: 0,
  xp: 0,
  reputation: 0,
  missionsCompleted: 0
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

const screens = document.querySelectorAll(".screen");
const navigationButtons = document.querySelectorAll("[data-screen]");

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function money(value) {
  return `৳${Number(value).toLocaleString("en-BD")}`;
}

function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.toggle("active", screen.id === id);
  });

  updateProfile();
  window.scrollTo(0, 0);
}

navigationButtons.forEach(button => {
  button.addEventListener("click", () => {
    showScreen(button.dataset.screen);
  });
});

function updateProfile() {
  document.getElementById("walletProfile").textContent =
    money(state.wallet);

  document.getElementById("xpProfile").textContent =
    state.xp;

  document.getElementById("repProfile").textContent =
    state.reputation;
}

document
  .getElementById("completeMission")
  .addEventListener("click", () => {

    const rhsShare =
      mission.grossReward *
      (mission.rhsSharePercent / 100);

    const netEarnings =
      mission.grossReward -
      rhsShare -
      mission.fuel -
      mission.toll -
      mission.repair;

    state.wallet += netEarnings;
    state.xp += mission.xp;
    state.reputation += mission.reputation;
    state.missionsCompleted += 1;

    saveState();
    updateProfile();

    const result =
      document.getElementById("missionResult");

    result.innerHTML = `
      <h3>MISSION COMPLETED ✓</h3>

      <p>
        Gross Reward:
        <strong>${money(mission.grossReward)}</strong>
      </p>

      <p>
        Fuel:
        <strong>-${money(mission.fuel)}</strong>
      </p>

      <p>
        Toll:
        <strong>-${money(mission.toll)}</strong>
      </p>

      <p>
        Repair:
        <strong>-${money(mission.repair)}</strong>
      </p>

      <p>
        RHS Travels Share (25%):
        <strong>-${money(rhsShare)}</strong>
      </p>

      <hr>

      <p>
        Your Net Earnings:
        <strong>${money(netEarnings)}</strong>
      </p>

      <p>
        Wallet Balance:
        <strong>${money(state.wallet)}</strong>
      </p>

      <p>
        XP:
        <strong>+${mission.xp}</strong>
        &nbsp;
        Reputation:
        <strong>+${mission.reputation}</strong>
      </p>
    `;

    result.classList.remove("hidden");

    document.getElementById("completeMission").disabled = true;

    document.getElementById("completeMission").textContent =
      "MISSION COMPLETED";
  });

updateProfile();
