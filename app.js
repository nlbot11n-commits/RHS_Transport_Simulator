const STORAGE_KEY = "rhs_transport_simulator_v11";

const RHS_SHARE_PERCENT = 25;

const missions = [
  {id:1,type:"LOCAL",from:"Dhaka",to:"Narsingdi",distance:50,gross:20000,fuel:2500,toll:500,repair:1000,xp:100,rep:5,req:1},
  {id:2,type:"LOCAL",from:"Narsingdi",to:"Bhairab",distance:45,gross:22000,fuel:2800,toll:600,repair:1000,xp:120,rep:6,req:2},
  {id:3,type:"DIRECT",from:"Dhaka",to:"Cumilla",distance:100,gross:35000,fuel:5000,toll:1000,repair:1500,xp:180,rep:10,req:2},
  {id:4,type:"DIRECT",from:"Dhaka",to:"Chattogram",distance:240,gross:60000,fuel:11000,toll:1800,repair:2500,xp:300,rep:15,req:3},
  {id:5,type:"RESERVED",from:"Dhaka",to:"Sylhet Tour",distance:240,gross:75000,fuel:12000,toll:1500,repair:3000,xp:400,rep:20,req:4}
];

const buses = [
  {id:"starter",name:"RHS Starter Bus",price:0,capacity:40,efficiency:"Standard",ownership:"RHS Travels",borrowed:true},
  {id:"green",name:"Green Class 40",price:2500000,capacity:40,efficiency:"Good",maintenance:"Medium"},
  {id:"jj",name:"J.J Class 45",price:3200000,capacity:45,efficiency:"Good",maintenance:"Medium"},
  {id:"hanifa",name:"Hanifa Class 50",price:4000000,capacity:50,efficiency:"High",maintenance:"High"}
];

let state = loadState();
let drive = null;
let driveTimer = null;

function defaultState(){
  return {
    wallet:0,xp:0,reputation:0,missionsCompleted:0,level:1,
    ownedBuses:[],
    starterBus:{name:"RHS Starter Bus",ownership:"RHS Travels",status:"Borrowed",condition:100,fuel:100,capacity:40}
  };
}

function loadState(){
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved || defaultState();
  }catch(e){return defaultState();}
}

function saveState(){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
}

function money(n){return "৳"+Math.max(0,Math.round(n)).toLocaleString("en-US");}

function levelFromXP(xp){
  if(xp>=1000)return 5;
  if(xp>=600)return 4;
  if(xp>=300)return 3;
  if(xp>=100)return 2;
  return 1;
}

function showScreen(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  const screen=document.getElementById(id);
  if(screen)screen.classList.add("active");
  updateAll();
  window.scrollTo(0,0);
}

function updateAll(){
  state.level=levelFromXP(state.xp);
  const ids={
    levelProfile:state.level,walletProfile:money(state.wallet),xpProfile:state.xp,
    repProfile:state.reputation,missionsProfile:state.missionsCompleted,
    careerLevel:state.level,careerXP:state.xp,careerRep:state.reputation,careerMissions:state.missionsCompleted
  };
  Object.entries(ids).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=v;});
  renderGarage();
  renderMarket();
  renderMissions();
  saveState();
}

function renderGarage(){
  const box=document.getElementById("garageBusList");
  if(!box)return;
  let html=`
    <div class="bus-card">
      <h3>${state.starterBus.name}</h3>
      <span class="bus-status">BORROWED</span>
      <div class="bus-info">
        <p><strong>Ownership:</strong> ${state.starterBus.ownership}</p>
        <p><strong>Status:</strong> Free to Borrow</p>
        <p><strong>Condition:</strong> ${Math.round(state.starterBus.condition)}%</p>
        <p><strong>Fuel:</strong> ${Math.round(state.starterBus.fuel)}%</p>
        <p><strong>Capacity:</strong> ${state.starterBus.capacity} passengers</p>
      </div>
      <div class="bus-actions">
        <button class="repair-button" onclick="repairBus()">🔧 REPAIR BUS</button>
        <button class="refuel-button" onclick="refuelBus()">⛽ REFUEL BUS</button>
      </div>
    </div>`;
  state.ownedBuses.forEach(id=>{
    const b=buses.find(x=>x.id===id);
    if(!b)return;
    html+=`<div class="bus-card">
      <h3>${b.name}</h3><span class="bus-status">OWNED</span>
      <div class="bus-info">
        <p><strong>Ownership:</strong> Player</p>
        <p><strong>Capacity:</strong> ${b.capacity} passengers</p>
        <p><strong>Fuel Efficiency:</strong> ${b.efficiency}</p>
        <p><strong>Maintenance:</strong> ${b.maintenance}</p>
      </div>
    </div>`;
  });
  box.innerHTML=html;
}

function renderMarket(){
  const box=document.getElementById("busMarketList");
  if(!box)return;
  box.innerHTML=buses.slice(1).map(b=>{
    const owned=state.ownedBuses.includes(b.id);
    const unlocked=state.level>=3;
    return `<div class="market-card ${!unlocked&&!owned?"locked":""}">
      <h3>${b.name}</h3>
      <p><strong>Capacity:</strong> ${b.capacity} passengers</p>
      <p><strong>Fuel Efficiency:</strong> ${b.efficiency}</p>
      <p><strong>Maintenance:</strong> ${b.maintenance}</p>
      <div class="market-price">${money(b.price)}</div>
      ${owned?`<button disabled>OWNED</button>`:
      unlocked?`<button class="buy-button" onclick="buyBus('${b.id}')">BUY BUS</button>`:
      `<button disabled>🔒 REQUIRES LEVEL 3</button>`}
    </div>`;
  }).join("");
}

function renderMissions(){
  const list=document.getElementById("missionList");
  const count=document.getElementById("missionCount");
  if(!list)return;
  const available=missions.filter(m=>state.level>=m.req);
  if(count)count.textContent=available.length;
  list.innerHTML=missions.map(m=>{
    const locked=state.level<m.req;
    const net=m.gross-m.fuel-m.toll-m.repair-(m.gross*RHS_SHARE_PERCENT/100);
    return `<div class="mission-card ${locked?"locked":""}">
      <h3>${m.type} Mission</h3>
      <div class="mission-tags"><span class="mission-tag">Level ${m.req}</span><span class="mission-tag">${m.distance} km</span></div>
      <div class="route">${m.from} → ${m.to}</div>
      <div class="mission-data">
        <p>Gross Reward: <strong>${money(m.gross)}</strong></p>
        <p>Estimated Player Net: <strong>${money(net)}</strong></p>
        <p>Fuel Cost: ${money(m.fuel)} · Toll: ${money(m.toll)}</p>
        <p>XP: ${m.xp} · Reputation: ${m.rep}</p>
      </div>
      ${locked?`<button disabled>🔒 REQUIRES LEVEL ${m.req}</button>`:
      `<button onclick="startDrive(${m.id})">🚌 START DRIVING</button>`}
    </div>`;
  }).join("");
}

function repairBus(){
  const missing=100-state.starterBus.condition;
  if(missing<=0){showGarageMessage("Your bus condition is already 100%.");return;}
  const cost=missing*100;
  if(state.wallet<cost){showGarageMessage(`Repair needs ${money(cost)}. Your wallet has ${money(state.wallet)}.`);return;}
  state.wallet-=cost;state.starterBus.condition=100;saveState();updateAll();
  showGarageMessage(`Bus repaired. You paid ${money(cost)}.`);
}

function refuelBus(){
  const missing=100-state.starterBus.fuel;
  if(missing<=0){showGarageMessage("Your bus fuel is already 100%.");return;}
  const cost=missing*100;
  if(state.wallet<cost){showGarageMessage(`Refuel needs ${money(cost)}. Your wallet has ${money(state.wallet)}.`);return;}
  state.wallet-=cost;state.starterBus.fuel=100;saveState();updateAll();
  showGarageMessage(`Bus refueled. You paid ${money(cost)}.`);
}

function showGarageMessage(msg){
  const el=document.getElementById("garageMessage");
  if(el){el.textContent=msg;el.classList.remove("hidden");}
}

function buyBus(id){
  const b=buses.find(x=>x.id===id);
  if(!b||state.level<3||state.ownedBuses.includes(id))return;
  if(state.wallet<b.price){
    showMarketMessage(`You need ${money(b.price)}. Your wallet has ${money(state.wallet)}.`);
    return;
  }
  state.wallet-=b.price;state.ownedBuses.push(id);saveState();updateAll();
  showMarketMessage(`${b.name} purchased! It is now owned by you.`);
}

function showMarketMessage(msg){
  const el=document.getElementById("marketMessage");
  if(el){el.textContent=msg;el.classList.remove("hidden");}
}

/* =========================
   DRIVING SYSTEM
   ========================= */

function startDrive(id){
  const mission=missions.find(m=>m.id===id);
  if(!mission)return;
  if(state.starterBus.fuel<=0||state.starterBus.condition<=0){
    alert("Your borrowed bus needs fuel and/or repair before driving.");
    showScreen("garage");
    return;
  }

  drive={
    mission,
    distance:0,
    speed:0,
    lane:0,
    trafficLane:Math.floor(Math.random()*3)-1,
    collisionCooldown:0,
    finished:false
  };

  document.getElementById("driveMissionTitle").textContent=mission.type+" Mission";
  document.getElementById("driveRouteText").textContent=mission.from+" → "+mission.to;
  document.getElementById("distanceTotal").textContent=mission.distance;
  document.getElementById("driveGross").textContent=money(mission.gross);
  document.getElementById("roadMessage").textContent="Press ACCELERATE to start.";
  showScreen("drive");
  renderDrive();

  clearInterval(driveTimer);
  driveTimer=setInterval(gameTick,500);
}

function accelerate(){
  if(!drive||drive.finished)return;
  drive.speed=Math.min(90,drive.speed+8);
  document.getElementById("roadMessage").textContent="Driving...";
  renderDrive();
}

function brake(){
  if(!drive||drive.finished)return;
  drive.speed=Math.max(0,drive.speed-18);
  document.getElementById("roadMessage").textContent=drive.speed===0?"Stopped.":"Slowing down...";
  renderDrive();
}

function steer(direction){
  if(!drive||drive.finished)return;
  drive.lane=Math.max(-1,Math.min(1,drive.lane+direction));
  const bus=document.getElementById("playerBus");
  bus.style.left=(50+drive.lane*27)+"%";
  renderDrive();
}

function gameTick(){
  if(!drive||drive.finished)return;
  if(drive.speed<=0){renderDrive();return;}

  const distanceGain=drive.speed/55;
  drive.distance=Math.min(drive.mission.distance,drive.distance+distanceGain);

  const fuelUse=0.06+(drive.speed/1200);
  const conditionUse=0.02+(drive.speed>75?0.03:0);
  state.starterBus.fuel=Math.max(0,state.starterBus.fuel-fuelUse);
  state.starterBus.condition=Math.max(0,state.starterBus.condition-conditionUse);

  drive.collisionCooldown=Math.max(0,drive.collisionCooldown-1);

  const traffic=document.getElementById("trafficCar");
  let top=parseFloat(traffic.dataset.top||"-70");
  top+=22+drive.speed/8;
  if(top>430){
    top=-70;
    drive.trafficLane=Math.floor(Math.random()*3)-1;
    traffic.style.left=(50+drive.trafficLane*27)+"%";
  }
  traffic.dataset.top=top;
  traffic.style.top=top+"px";

  if(drive.collisionCooldown===0 && Math.abs(drive.lane-drive.trafficLane)===0 && top>235 && top<335){
    drive.collisionCooldown=5;
    state.starterBus.condition=Math.max(0,state.starterBus.condition-3);
    drive.speed=Math.max(0,drive.speed-20);
    document.getElementById("roadMessage").textContent="⚠️ Traffic collision! Bus damaged.";
  }

  if(state.starterBus.fuel<=0){
    finishDrive(false,"⛽ Out of fuel. Mission failed.");
    return;
  }
  if(state.starterBus.condition<=0){
    finishDrive(false,"🔧 Bus is too damaged. Mission failed.");
    return;
  }
  if(drive.distance>=drive.mission.distance){
    finishDrive(true,"🎉 Destination reached!");
    return;
  }

  saveState();
  renderDrive();
}

function renderDrive(){
  if(!drive)return;
  const d=drive.mission.distance;
  document.getElementById("speedValue").textContent=Math.round(drive.speed);
  document.getElementById("distanceValue").textContent=Math.floor(drive.distance);
  document.getElementById("driveFuel").textContent=Math.round(state.starterBus.fuel);
  document.getElementById("driveCondition").textContent=Math.round(state.starterBus.condition);
  document.getElementById("progressPercent").textContent=Math.floor((drive.distance/d)*100)+"%";
  document.getElementById("playerBus").style.left=(50+drive.lane*27)+"%";
}

function finishDrive(success,message){
  if(!drive||drive.finished)return;
  drive.finished=true;
  clearInterval(driveTimer);
  driveTimer=null;

  if(success){
    const m=drive.mission;
    const rhsShare=m.gross*RHS_SHARE_PERCENT/100;
    const net=m.gross-m.fuel-m.toll-m.repair-rhsShare;
    state.wallet+=net;
    state.xp+=m.xp;
    state.reputation+=m.rep;
    state.missionsCompleted++;
    state.level=levelFromXP(state.xp);
    saveState();
    document.getElementById("roadMessage").textContent=message+" Mission complete!";
    setTimeout(()=>{
      alert(`${message}\n\nGross: ${money(m.gross)}\nFuel: -${money(m.fuel)}\nToll: -${money(m.toll)}\nRepair: -${money(m.repair)}\nRHS 25%: -${money(rhsShare)}\nPlayer Net: ${money(net)}`);
      showScreen("missions");
    },250);
  }else{
    saveState();
    document.getElementById("roadMessage").textContent=message;
    setTimeout(()=>alert(message),200);
  }
  updateAll();
}

function endDrive(){
  if(drive){
    clearInterval(driveTimer);
    driveTimer=null;
  }
  drive=null;
  showScreen("missions");
}

updateAll();
