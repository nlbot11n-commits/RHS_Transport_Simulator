const startButton = document.getElementById("startButton");
const completeButton = document.getElementById("completeButton");
const gamePanel = document.getElementById("gamePanel");
const result = document.getElementById("result");
const wallet = document.getElementById("wallet");

let playerMoney = 0;

const mission = {
  grossReward: 20000,
  rhsShare: 0.25,
  fuel: 2500,
  toll: 500,
  repair: 1000
};

startButton.addEventListener("click", () => {
  gamePanel.classList.remove("hidden");
  startButton.textContent = "GAME STARTED";
  startButton.disabled = true;
});

completeButton.addEventListener("click", () => {
  const rhsAmount = mission.grossReward * mission.rhsShare;
  const playerEarnings =
    mission.grossReward -
    rhsAmount -
    mission.fuel -
    mission.toll -
    mission.repair;

  playerMoney += playerEarnings;
  wallet.textContent = `৳${playerMoney.toLocaleString("en-BD")}`;

  result.innerHTML = `
    <h2>MISSION COMPLETED ✓</h2>
    <p>Gross Reward: ৳${mission.grossReward.toLocaleString("en-BD")}</p>
    <p>Fuel: -৳${mission.fuel.toLocaleString("en-BD")}</p>
    <p>Toll: -৳${mission.toll.toLocaleString("en-BD")}</p>
    <p>Repair: -৳${mission.repair.toLocaleString("en-BD")}</p>
    <p>RHS Travels Share (25%): -৳${rhsAmount.toLocaleString("en-BD")}</p>
    <hr>
    <p><strong>Your Earnings: ৳${playerEarnings.toLocaleString("en-BD")}</strong></p>
  `;

  result.classList.remove("hidden");
  completeButton.disabled = true;
});
