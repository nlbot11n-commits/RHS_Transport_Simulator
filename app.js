const KEY="rhs_transport_simulator_v17";
const RHS_SHARE_PERCENT=25;
const ROUTE_N2=["Katchpur","Narsingdi","Bhairab","Jagadishpur","Shaistaganj","Sylhet","Tamabil","Jaflong"];

const missions=[
{id:1,type:"LOCAL",from:"Dhaka",to:"Narsingdi",distance:50,gross:20000,fuelCost:2500,toll:500,repair:1000,xp:100,rep:5,req:1,stops:["Kanchpur","Madanpur","Narsingdi Bus Stop"]},
{id:2,type:"LOCAL",from:"Narsingdi",to:"Bhairab",distance:45,gross:22000,fuelCost:2800,toll:600,repair:1000,xp:120,rep:6,req:2,stops:["Raipura","Bazar Stop","Bhairab Bus Stop"]},
{id:3,type:"DIRECT",from:"Dhaka",to:"Cumilla",distance:100,gross:35000,fuelCost:5000,toll:1000,repair:1500,xp:180,rep:10,req:2,stops:[]},
{id:4,type:"DIRECT",from:"Dhaka",to:"Chattogram",distance:240,gross:60000,fuelCost:11000,toll:1800,repair:2500,xp:300,rep:15,req:3,stops:[]},
{id:5,type:"RESERVED",from:"Dhaka",to:"Sylhet Tour",distance:240,gross:75000,fuelCost:12000,toll:1500,repair:3000,xp:400,rep:20,req:4,stops:["Tea Garden Stop","Sylhet"]}];

let state=loadState();
let drive=null;
let timer=null;

function defaultState(){return{wallet:0,xp:0,reputation:0,missionsCompleted:0,level:1,bus:{name:"RHS Starter Bus",ownership:"RHS Travels",status:"Borrowed",condition:100,fuel:100,capacity:40}}}
function loadState(){try{return JSON.parse(localStorage.getItem(KEY))||defaultState()}catch(e){return defaultState()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function $(id){return document.getElementById(id)}

function showScreen(id){
 document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
 $(id).classList.add("active");
 if(id!=="drive") renderAll();
}
function levelFromXP(x){if(x>=1000)return 5;if(x>=600)return 4;if(x>=300)return 3;if(x>=100)return 2;return 1}
function renderAll(){
 $("wallet").textContent=Math.round(state.wallet).toLocaleString();
 $("garageFuel").textContent=Math.round(state.bus.fuel);
 $("garageCondition").textContent=Math.round(state.bus.condition);
 $("missionCount").textContent=state.missionsCompleted;
 $("careerMissions").textContent=state.missionsCompleted;
 $("xp").textContent=state.xp;$("rep").textContent=state.reputation;
 state.level=levelFromXP(state.xp);
 $("level").textContent=state.level;$("careerLevel").textContent=state.level;
 const next=[100,300,600,1000,Infinity][state.level-1];
 $("xpBar").style.width=(next===Infinity?100:Math.min(100,state.xp/next*100))+"%";
 $("nextLevelText").textContent=next===Infinity?"Maximum prototype level reached":`${Math.max(0,next-state.xp)} XP to Level ${state.level+1}`;
 renderMissions();save();
}
function renderMissions(){
 const box=$("missionList");box.innerHTML="";
 let available=0;
 missions.forEach(m=>{
   const locked=state.level<m.req;
   if(!locked)available++;
   const card=document.createElement("div");card.className="mission-card"+(locked?" locked-mission":"");
   const stops=m.stops.length?m.stops.join(" → "):"Direct — no roadside stops";
   card.innerHTML=`<h3>${m.type} • ${m.from} → ${m.to}</h3>
   <div class="tags"><span class="tag">📍 ${m.distance} km</span><span class="tag">⭐ ${m.xp} XP</span><span class="tag">👥 ${m.stops.length?m.stops.length+" stops":"Direct"}</span></div>
   <p>Checkpoints: ${stops}</p>
   <div class="mission-data"><span>Gross: ৳${m.gross.toLocaleString()}</span><span>RHS: 25%</span><span>Fuel: ৳${m.fuelCost.toLocaleString()}</span><span>Toll: ৳${m.toll.toLocaleString()}</span></div>
   ${locked?`<button disabled>🔒 Requires Level ${m.req}</button>`:`<button onclick="startDrive(${m.id})">▶ START DRIVING</button>`}`;
   box.appendChild(card);
 });
 $("missionAvailable").textContent=available;
}
function startDrive(id){
 const m=missions.find(x=>x.id===id);
 if(!m)return;
 if(state.bus.fuel<=0){alert("Bus has no fuel. Refuel first.");return}
 if(state.bus.condition<=0){alert("Bus needs repair first.");return}
 drive={mission:m,distance:0,speed:0,lane:0,passengers:0,waiting:0,boardedTotal:0,alighting:0,
fareEarned:0,stopIndex:0,lastStopDistance:-1,stopTimer:0,stopServed:false,traffic:[
  {lane:0,y:-90,type:0},{lane:-1,y:-250,type:1},{lane:1,y:-430,type:2},{lane:0,y:-620,type:3}],
 collisionCooldown:0,finished:false,section:"Village Road",sectionIndex:0};
 showScreen("drive");updateDriveUI();
 if(timer)clearInterval(timer);timer=setInterval(gameTick,100);
 $("roadMessage").textContent="Start driving. Watch the road."; updateDriveUI();
}
function accelerate(){if(!drive)return;drive.speed=Math.min(90,drive.speed+8);$("roadMessage").textContent="Accelerating..."}
function brake(){if(!drive)return;drive.speed=Math.max(0,drive.speed-15);$("roadMessage").textContent="Braking."}
function steer(dir){if(!drive)return;drive.lane=Math.max(-1,Math.min(1,drive.lane+dir));$("roadMessage").textContent=dir<0?"Moving left.":"Moving right.";updatePlayerLane()}
function updatePlayerLane(){$("playerBus").style.left=(50+drive.lane*27)+"%"}
function routeNodesFor(m){
 if(m.id===1)return ["Katchpur","Madanpur","Narsingdi"];
 if(m.id===2)return ["Narsingdi","Raipura","Bhairab"];
 if(m.id===5)return ["Katchpur","Narsingdi","Bhairab","Jagadishpur","Shaistaganj","Sylhet"];
 return [m.from,m.to];
}
function updateRouteStrip(){
 if(!drive)return;
 const nodes=routeNodesFor(drive.mission);
 const p=Math.min(nodes.length-1,Math.floor((drive.distance/drive.mission.distance)*(nodes.length-1)));
 $("routePrev").textContent=nodes[Math.max(0,p-1)];
 $("routeCurrent").textContent=nodes[p];
 $("routeNext").textContent=nodes[Math.min(nodes.length-1,p+1)];
}
function sectionFor(distance,total){
 const p=distance/total;
 if(p<.22)return["Village Road",0];
 if(p<.42)return["Busy Market",1];
 if(p<.72)return["Highway",2];
 if(p<.88)return["Road Construction",3];
 return["Approaching Terminal",4];
}
function passengerStopEvent(){
 if(!drive || !drive.mission.stops.length || drive.stopIndex>=drive.mission.stops.length)return;
 if(drive.stopTimer>0)return;
 const waiting=8+Math.floor(Math.random()*13);
 drive.waiting=waiting;
 drive.alighting=Math.min(drive.passengers,Math.floor(Math.random()*6));
 drive.passengers-=drive.alighting;
 const boarded=Math.min(drive.waiting,40-drive.passengers);
 drive.passengers+=boarded;
 drive.waiting=0;
 drive.boardedTotal+=boarded;
 const farePerPassenger=80+drive.sectionIndex*20;
 const earned=boarded*farePerPassenger+drive.alighting*35;
 drive.fareEarned+=earned;
 drive.stopIndex++;
 drive.stopTimer=2.5;
 drive.stopServed=true;
 $("roadMessage").textContent=`🚌 Stop ${drive.stopIndex} complete: +${boarded} boarded, ${drive.alighting} got off. Fare +৳${earned.toLocaleString()}`;
}
function passengerCapacityMessage(){
 if(drive.passengers>=40)$("roadMessage").textContent="⚠️ Bus full! No more passengers can board.";
}
function gameTick(){
 if(!drive||drive.finished)return;
 const dt=.1;
 drive.distance+=(drive.speed/3600)*dt*3;
 state.bus.fuel=Math.max(0,state.bus.fuel-.0028*drive.speed*dt);
 state.bus.condition=Math.max(0,state.bus.condition-.0007*drive.speed*dt);
 drive.collisionCooldown=Math.max(0,drive.collisionCooldown-dt);
 drive.traffic.forEach(t=>{t.y+=drive.speed*.55; if(t.y>520){t.y=-60-Math.random()*280;t.lane=Math.floor(Math.random()*3)-1;t.type=Math.floor(Math.random()*4)}});
 drive.traffic.forEach((t,i)=>{const el=$("traffic"+(i+1));el.style.left=(50+t.lane*27)+"%";el.style.top=t.y+"px";el.textContent=["🚗","🛺","🏍️","🚚"][t.type]});
 const [sec,idx]=sectionFor(drive.distance,drive.mission.distance);drive.section=sec;drive.sectionIndex=idx;
 $("sectionName").textContent=sec;
 $("roadsideAnimal").classList.toggle("hidden",idx!==0&&idx!==1);
 $("signal").classList.toggle("hidden",idx!==1);
 $("stopSign").classList.toggle("hidden",idx!==1&&idx!==3);
 $("checkpoint").classList.toggle("hidden",drive.mission.stops.length===0);
 $("destination").classList.toggle("hidden",drive.distance<drive.mission.distance-8);
 $("checkpointText").textContent=drive.mission.stops.length?`Stops: ${drive.stopIndex}/${drive.mission.stops.length}`:"Direct route — continue to terminal";
 const trafficHit=drive.traffic.some(t=>t.lane===drive.lane&&t.y>350&&t.y<410);
 if(trafficHit&&drive.collisionCooldown<=0){state.bus.condition=Math.max(0,state.bus.condition-4);drive.speed=Math.max(0,drive.speed-25);drive.collisionCooldown=2;$("roadMessage").textContent="⚠️ Collision! Bus damaged."}
 // stop simulation: slow down at market/stop zones
 if(drive.stopTimer>0)drive.stopTimer=Math.max(0,drive.stopTimer-dt);
 if(idx===1 && drive.speed<10 && drive.mission.stops.length && drive.stopIndex<drive.mission.stops.length){
   passengerStopEvent();
 } else if(idx===1 && drive.speed>45){
   $("roadMessage").textContent="🚦 Busy market — slow down and stop for passengers!";
 }
 if(drive.passengers>=40)passengerCapacityMessage();
 if(Math.random()<.006&&drive.speed>35){$("roadMessage").textContent="🐄 Roadside animal nearby! Slow down."}
 if(state.bus.fuel<=0){finishDrive(false,"⛽ Fuel empty. Mission failed.");return}
 if(state.bus.condition<=0){finishDrive(false,"🔧 Bus condition reached 0%. Mission failed.");return}
 if(drive.mission.stops.length&&drive.distance>drive.mission.distance*.9&&drive.stopIndex<drive.mission.stops.length){
   $("roadMessage").textContent="🛑 Complete all required stops before the terminal.";
 }
 if(drive.distance>=drive.mission.distance){
   if(drive.mission.stops.length&&drive.stopIndex<drive.mission.stops.length){drive.distance=drive.mission.distance-.5;$("roadMessage").textContent="🛑 Required bus stops are incomplete.";return}
   finishDrive(true,"🏁 Destination reached!");
 }
 updateDriveUI();save();
}
function updateDriveUI(){
 if(!drive)return;
 $("driveMission").textContent=drive.mission.type+" • "+drive.mission.from+" → "+drive.mission.to;
 $("driveRoute").textContent="Route distance "+drive.mission.distance+" km";
 $("speed").textContent=Math.round(drive.speed);
 $("distance").textContent=drive.distance.toFixed(1);
 $("fuel").textContent=Math.round(state.bus.fuel);
 $("condition").textContent=Math.round(state.bus.condition);
 $("passengers").textContent=drive.passengers;
 $("waitingPassengers").textContent=drive.waiting;
 $("boardedPassengers").textContent=drive.boardedTotal;
 $("alightingPassengers").textContent=drive.alighting;
 $("fareEarned").textContent=Math.round(drive.fareEarned).toLocaleString();
 $("driveProgress").style.width=Math.min(100,drive.distance/drive.mission.distance*100)+"%";
 updatePlayerLane();
 updateRouteStrip();
}
function finishDrive(success,message){
 if(!drive||drive.finished)return;
 drive.finished=true;if(timer){clearInterval(timer);timer=null}
 if(success){
   const m=drive.mission,rhs=Math.round(m.gross*RHS_SHARE_PERCENT/100);
   const passengerBonus=Math.round(drive.fareEarned);
   const net=m.gross-m.fuelCost-m.toll-m.repair-rhs+passengerBonus;
   state.wallet+=net;state.xp+=m.xp;state.reputation+=m.rep;state.missionsCompleted++;state.level=levelFromXP(state.xp);
   $("roadMessage").textContent=message;
   alert(`${message}\n\nGross: ৳${m.gross.toLocaleString()}\nPassenger bonus: +৳${passengerBonus.toLocaleString()}\nFuel: -৳${m.fuelCost.toLocaleString()}\nToll: -৳${m.toll.toLocaleString()}\nRepair: -৳${m.repair.toLocaleString()}\nRHS 25%: -৳${rhs.toLocaleString()}\n\nNet earned: ৳${net.toLocaleString()}\nPassengers served: ${drive.boardedTotal}\nPassenger fares: ৳${Math.round(drive.fareEarned).toLocaleString()}`);
   drive=null;showScreen("missions");
 }else{
   alert(message);drive=null;showScreen("missions");
 }
 renderAll();
}
function exitDrive(){
 if(!drive)return;
 if(confirm("Exit this drive? Current mission progress will be lost.")){if(timer)clearInterval(timer);timer=null;drive=null;showScreen("missions")}
}
function repairBus(){
 const missing=100-state.bus.condition;if(missing<=0){$("garageMessage").textContent="Bus condition is already 100%.";return}
 const cost=Math.round(missing*100);
 if(state.wallet<cost){$("garageMessage").textContent=`Need ৳${cost.toLocaleString()} to repair.`;return}
 state.wallet-=cost;state.bus.condition=100;$("garageMessage").textContent=`Repair complete. Paid ৳${cost.toLocaleString()}.`;renderAll()
}
function refuelBus(){
 const missing=100-state.bus.fuel;if(missing<=0){$("garageMessage").textContent="Fuel is already 100%.";return}
 const cost=Math.round(missing*100);
 if(state.wallet<cost){$("garageMessage").textContent=`Need ৳${cost.toLocaleString()} to refuel.`;return}
 state.wallet-=cost;state.bus.fuel=100;$("garageMessage").textContent=`Refueled. Paid ৳${cost.toLocaleString()}.`;renderAll()
}
renderAll();
