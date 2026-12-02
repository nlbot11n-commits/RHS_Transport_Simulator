const STORAGE_KEY="rhs_transport_simulator_v13";
const RHS_SHARE_PERCENT=25;
const missions=[
{id:1,type:"LOCAL",from:"Dhaka",to:"Narsingdi",distance:50,gross:20000,fuelCost:2500,toll:500,repair:1000,xp:100,rep:5,req:1},
{id:2,type:"LOCAL",from:"Narsingdi",to:"Bhairab",distance:45,gross:22000,fuelCost:2800,toll:600,repair:1000,xp:120,rep:6,req:2},
{id:3,type:"DIRECT",from:"Dhaka",to:"Cumilla",distance:100,gross:35000,fuelCost:5000,toll:1000,repair:1500,xp:180,rep:10,req:2},
{id:4,type:"DIRECT",from:"Dhaka",to:"Chattogram",distance:240,gross:60000,fuelCost:11000,toll:1800,repair:2500,xp:300,rep:15,req:3},
{id:5,type:"RESERVED",from:"Dhaka",to:"Sylhet",distance:240,gross:75000,fuelCost:12000,toll:1500,repair:3000,xp:400,rep:20,req:4}
];
let state=loadState(),drive=null,gameTimer=null;

function defaultState(){return{wallet:0,xp:0,reputation:0,missionsCompleted:0,level:1,bus:{name:"RHS Starter Bus",ownership:"RHS Travels",status:"Borrowed",condition:100,fuel:100,capacity:40}}}
function loadState(){try{let s=JSON.parse(localStorage.getItem(STORAGE_KEY));return s?Object.assign(defaultState(),s):defaultState()}catch(e){return defaultState()}}
function saveState(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));updateUI()}
function updateLevel(){state.level=state.xp>=1000?5:state.xp>=600?4:state.xp>=300?3:state.xp>=100?2:1}
function updateUI(){
 updateLevel();
 ["wallet","level","xp","reputation","missionsCompleted"].forEach(id=>document.getElementById(id).textContent=id==="wallet"?state.wallet.toLocaleString():state[id]);
 document.getElementById("condition").textContent=Math.round(state.bus.condition);
 document.getElementById("fuel").textContent=Math.round(state.bus.fuel);
 renderMissions();
}
function showScreen(id){
 if(drive&&id!=="drive")return;
 document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));
 document.getElementById(id).classList.add("active");
 if(id==="missions")renderMissions();
 window.scrollTo(0,0);
}
function renderMissions(){
 let list=document.getElementById("missionList");if(!list)return;
 document.getElementById("missionCount").textContent=`Level ${state.level}`;
 list.innerHTML="";
 missions.forEach(m=>{
  let locked=state.level<m.req,c=document.createElement("div");c.className="mission-card"+(locked?" locked":"");
  c.innerHTML=`<h3>${m.type} Mission</h3><div class="route">${m.from} → ${m.to}</div>
  <span class="tag">Approx. ${m.distance} km</span><span class="tag">Gross ৳${m.gross.toLocaleString()}</span>
  <div class="mission-data"><div>Fuel cost: ৳${m.fuelCost.toLocaleString()}</div><div>Toll: ৳${m.toll.toLocaleString()}</div><div>Repair: ৳${m.repair.toLocaleString()}</div><div>RHS share: 25%</div></div>
  ${locked?`<button disabled>🔒 Requires Level ${m.req}</button>`:`<button onclick="startDrive(${m.id})">🚍 START DRIVING</button>`}`;
  list.appendChild(c);
 });
}
function startDrive(id){
 let m=missions.find(x=>x.id===id);if(!m)return;
 if(state.bus.fuel<=0){alert("Bus has no fuel. Refuel first.");return}
 if(state.bus.condition<=0){alert("Bus condition is 0%. Repair first.");return}
 drive={mission:m,distance:0,speed:0,lane:0,traffic:[{lane:0,y:-80,speed:1.0},{lane:-1,y:-250,speed:.72}],collisionCooldown:0,finished:false};
 document.getElementById("driveTitle").textContent=`${m.type} Mission`;
 document.getElementById("driveRoute").textContent=`${m.from} → ${m.to}`;
 document.getElementById("driveMissionName").textContent=`${m.from} → ${m.to}`;
 document.getElementById("roadMessage").textContent="Press ACCELERATE to start driving.";
 document.getElementById("destinationSign").style.display="none";
 showScreen("drive");updateDriveUI();
 gameTimer=setInterval(gameTick,100);
}
function laneLeft(l){return["18%","calc(50% - 21px)","72%"][l+1]}
function updateDriveUI(){
 if(!drive)return;
 document.getElementById("driveSpeed").textContent=Math.round(drive.speed);
 document.getElementById("driveDistance").textContent=drive.distance.toFixed(1);
 document.getElementById("driveFuel").textContent=Math.round(state.bus.fuel);
 document.getElementById("driveCondition").textContent=Math.round(state.bus.condition);
 document.getElementById("driveProgress").textContent=Math.min(100,Math.round(drive.distance/drive.mission.distance*100));
 document.getElementById("playerBus").style.left=laneLeft(drive.lane);
 document.getElementById("traffic1").style.left=laneLeft(drive.traffic[0].lane);
 document.getElementById("traffic1").style.top=drive.traffic[0].y+"px";
 document.getElementById("traffic2").style.left=laneLeft(drive.traffic[1].lane);
 document.getElementById("traffic2").style.top=drive.traffic[1].y+"px";
}
function accelerate(){if(!drive)return;drive.speed=Math.min(90,drive.speed+8);document.getElementById("roadMessage").textContent=drive.speed>70?"High speed! Watch traffic.":"Driving... keep your distance."}
function brake(){if(!drive)return;drive.speed=Math.max(0,drive.speed-18);document.getElementById("roadMessage").textContent=drive.speed===0?"Bus stopped.":"Braking..."}
function steer(dir){if(!drive)return;drive.lane=Math.max(-1,Math.min(1,drive.lane+dir));document.getElementById("roadMessage").textContent=drive.lane===0?"Back to center lane.":"Lane changed. Watch traffic.";updateDriveUI()}
function gameTick(){
 if(!drive||drive.finished)return;
 const dt=.1;
 if(drive.speed>0){
  drive.distance=Math.min(drive.mission.distance,drive.distance+(drive.speed/3600)*dt*3.0);
  state.bus.fuel=Math.max(0,state.bus.fuel-(0.0028*drive.speed*dt));
 }
 drive.traffic.forEach((t,i)=>{
  t.y+=((drive.speed*.9)+8+i*4)*dt;
  if(t.y>430){t.y=-80-i*130;t.lane=Math.floor(Math.random()*3)-1;t.speed=.7+Math.random()*.7}
 });
 if(drive.collisionCooldown>0)drive.collisionCooldown-=dt;
 drive.traffic.forEach(t=>{
  if(drive.collisionCooldown<=0&&t.lane===drive.lane&&t.y>275&&t.y<350){
   state.bus.condition=Math.max(0,state.bus.condition-4);
   drive.speed=Math.max(0,drive.speed-25);
   drive.collisionCooldown=1.3;
   document.getElementById("roadMessage").textContent="💥 Collision! Slow down and change lane.";
  }
 });
 if(drive.distance>drive.mission.distance-8)document.getElementById("destinationSign").style.display="block";
 if(state.bus.fuel<=0){finishDrive(false,"⛽ Fuel ran out before reaching the destination.");return}
 if(state.bus.condition<=0){finishDrive(false,"🔧 The bus is too damaged to continue.");return}
 if(drive.distance>=drive.mission.distance){finishDrive(true,"🏁 Destination reached safely!");return}
 updateDriveUI();
}
function finishDrive(success,msg){
 if(!drive||drive.finished)return;drive.finished=true;clearInterval(gameTimer);gameTimer=null;
 let m=drive.mission,result=msg;
 if(success){
  let rhs=Math.round(m.gross*RHS_SHARE_PERCENT/100),net=m.gross-m.fuelCost-m.toll-m.repair-rhs;
  state.wallet+=net;state.xp+=m.xp;state.reputation+=m.rep;state.missionsCompleted++;updateLevel();
  result+=`<br><br><b>Mission Complete!</b><br>Gross: ৳${m.gross.toLocaleString()}<br>Fuel: -৳${m.fuelCost.toLocaleString()}<br>Toll: -৳${m.toll.toLocaleString()}<br>Repair: -৳${m.repair.toLocaleString()}<br>RHS 25%: -৳${rhs.toLocaleString()}<br><b>Your net: ৳${net.toLocaleString()}</b><br><br>XP +${m.xp} | Reputation +${m.rep}`;
 }else result+="<br><br><b>Mission failed.</b> No mission reward was added.";
 saveState();document.getElementById("missionResult").innerHTML=result;document.getElementById("missionResult").classList.remove("hidden");
 drive=null;document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));document.getElementById("missions").classList.add("active");renderMissions();window.scrollTo(0,0);
}
function endDrive(){if(!drive)return;if(!confirm("Exit this mission? Your current progress will be lost."))return;clearInterval(gameTimer);gameTimer=null;drive=null;showScreen("missions")}
function repairBus(){
 let missing=100-state.bus.condition;if(missing<=0){document.getElementById("garageMessage").textContent="Bus condition is already 100%.";return}
 let cost=Math.ceil(missing)*100;if(state.wallet<cost){document.getElementById("garageMessage").textContent=`You need ৳${cost.toLocaleString()} to repair.`;return}
 state.wallet-=cost;state.bus.condition=100;saveState();document.getElementById("garageMessage").textContent=`Bus repaired for ৳${cost.toLocaleString()}.`
}
function refuelBus(){
 let missing=100-state.bus.fuel;if(missing<=0){document.getElementById("garageMessage").textContent="Fuel is already 100%.";return}
 let cost=Math.ceil(missing)*100;if(state.wallet<cost){document.getElementById("garageMessage").textContent=`You need ৳${cost.toLocaleString()} to refuel.`;return}
 state.wallet-=cost;state.bus.fuel=100;saveState();document.getElementById("garageMessage").textContent=`Bus refueled for ৳${cost.toLocaleString()}.`
}
updateUI();showScreen("home");