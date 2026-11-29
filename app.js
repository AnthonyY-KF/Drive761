const ADMIN_PASSWORD = "Drive761!";

let adminUnlocked = false;
let currentDraw = null;

if(!localStorage.getItem("blackFridayFunDoors")){

let prizes = [];

// Black Friday Fun - 40 Prizes

// 2 Lunch for Centre
for(let i=0;i<2;i++){
prizes.push("Lunch for Centre");
}

// 2 x 9 Monster
for(let i=0;i<2;i++){
prizes.push("9 Monster");
}

// 2 x 12 Red Bull
for(let i=0;i<2;i++){
prizes.push("12 Red Bull");
}

// 4 x 4 Red Bull
for(let i=0;i<4;i++){
prizes.push("4 Red Bull");
}

// 10 Celebrations Box
for(let i=0;i<10;i++){
prizes.push("Celebrations Box");
}

// 10 Quality Street Box
for(let i=0;i<10;i++){
prizes.push("Quality Street Box");
}

// 10 Roses Box
for(let i=0;i<10;i++){
prizes.push("Roses Box");
}

// 160 No Win
for(let i=0;i<160;i++){
prizes.push("No Win");
}

// Shuffle

for(let i=prizes.length-1;i>0;i--){

let j=Math.floor(Math.random()*(i+1));

[prizes[i],prizes[j]]=
[prizes[j],prizes[i]];

}

localStorage.setItem(
"blackFridayFunDoors",
JSON.stringify(prizes)
);

localStorage.setItem(
"blackFridayFunOpenedDoors",
JSON.stringify([])
);

localStorage.setItem(
"blackFridayFunResults",
JSON.stringify([])
);

}

document
.getElementById("openDoorBtn")
.addEventListener("click",openDoor);

function openDoor(){

if(!adminUnlocked){

const password =
prompt("Enter Admin Password");

if(password!==ADMIN_PASSWORD){

alert("Incorrect Password");

return;
}

adminUnlocked=true;

}

const centre =
document.getElementById("centreCode")
.value
.trim();

if(!centre){

alert("Enter Centre Code");

return;
}

const doors =
JSON.parse(
localStorage.getItem(
"blackFridayFunDoors"
)
);

const opened =
JSON.parse(
localStorage.getItem(
"blackFridayFunOpenedDoors"
)
);

const available=[];

for(let i=0;i<200;i++){

if(!opened.includes(i)){

available.push(i);

}

}

if(available.length===0){

alert("All doors opened");

return;
}

document
.getElementById("spinnerOverlay")
.style.display="flex";

document
.getElementById("drumroll")
.play();

let flash =
document.getElementById("flashNumber");

let interval=setInterval(()=>{

flash.innerText=
Math.floor(Math.random()*100)+1;

},50);

setTimeout(()=>{

clearInterval(interval);

let selectedIndex=
available[
Math.floor(
Math.random()*available.length
)
];

opened.push(selectedIndex);

localStorage.setItem(
"blackFridayFunOpenedDoors",
JSON.stringify(opened)
);

let prize=
doors[selectedIndex];

saveResult(
centre,
selectedIndex+1,
prize
);

showReveal(
centre,
selectedIndex+1,
prize
);

document
.getElementById("spinnerOverlay")
.style.display="none";

updateStatus();

},2000);

}

function saveResult(
centre,
door,
prize
){

let results=
JSON.parse(
localStorage.getItem(
"blackFridayFunResults"
)
);

results.push({

centre,
door,
prize,
date:new Date()

});

localStorage.setItem(
"blackFridayFunResults",
JSON.stringify(results)
);

}

function showReveal(
centre,
door,
prize
){

let image="";
let title="";

if(prize==="Lunch for Centre"){
image="assets/Lunch.jpeg";
title="🍽️ LUNCH FOR CENTRE";
}
else if(prize==="9 Monster"){
image="assets/Monster.jpeg";
title="⚡ 9 MONSTER";
}
else if(prize==="12 Red Bull"){
image="assets/RedBull12.jpeg";
title="🔴 12 RED BULL";
}
else if(prize==="4 Red Bull"){
image="assets/RedBull4.jpeg";
title="🔴 4 RED BULL";
}
else if(prize==="Celebrations Box"){
image="assets/Celebrations.jpeg";
title="🎉 CELEBRATIONS BOX";
}
else if(prize==="Quality Street Box"){
image="assets/QualityStreet.jpeg";
title="🍬 QUALITY STREET BOX";
}
else if(prize==="Roses Box"){
image="assets/roses.png";
title="🌹 ROSES BOX";
}
else{
image="assets/nowin.png";
title="❌ NO WIN";
}

document
.getElementById("revealImage")
.src=image;

document
.getElementById("prizeText")
.innerText=title;

document
.getElementById("centreText")
.innerText=
"Centre "+centre;

currentDraw = {
centre: centre,
door: door,
prize: prize
};

document
.getElementById("voidDrawBtn")
.style.display = adminUnlocked ? "block" : "none";

document
.getElementById("revealOverlay")
.style.display="flex";

if(prize!=="No Win"){

createConfetti();

}

updatePrizeCounts();
updateLeaderboard();
updateRecentWinners();
updateCurrentLeader();

}

function voidDraw(){

if(!adminUnlocked || !currentDraw){
alert("Admin access required.");
return;
}

if(!confirm("Void this draw? The door and prize will be returned.")){
return;
}

let results =
JSON.parse(
localStorage.getItem("blackFridayFunResults")
) || [];

let opened =
JSON.parse(
localStorage.getItem("blackFridayFunOpenedDoors")
) || [];

const drawToVoid = currentDraw;

// Remove only this centre's specific draw
results = results.filter(r =>
!(r.centre === drawToVoid.centre &&
  r.door === drawToVoid.door)
);

// Return the door to circulation
const doorIndex = drawToVoid.door - 1;

opened = opened.filter(i => i !== doorIndex);

localStorage.setItem(
"blackFridayFunResults",
JSON.stringify(results)
);

localStorage.setItem(
"blackFridayFunOpenedDoors",
JSON.stringify(opened)
);

// Clear the current draw
currentDraw = null;

// Hide the void button
document
.getElementById("voidDrawBtn")
.style.display = "none";

// Close the prize reveal
closeReveal();

// Refresh campaign displays
updateStatus();
updatePrizeCounts();
updateLeaderboard();
updateRecentWinners();
updateCurrentLeader();

alert("Draw voided. The door and prize have been returned.");

}

function closeReveal(){

document
.getElementById("revealOverlay")
.style.display="none";

}

function updateStatus(){

let opened=
JSON.parse(
localStorage.getItem(
"blackFridayFunOpenedDoors"
)
);

document
.getElementById("doorsRemaining")
.innerText=
(200-opened.length)+
" Doors Remaining";

}

function updateLeaderboard(){

let results=
JSON.parse(
localStorage.getItem(
"blackFridayFunResults"
)
);

let centres={};

results.forEach(r=>{

if(!centres[r.centre]){

centres[r.centre]=0;

}

centres[r.centre]++;

});

let sorted=
Object.entries(centres)
.sort((a,b)=>b[1]-a[1]);

let html="";

sorted.slice(0,10)
.forEach((c,index)=>{

html+=
(index+1)+
". Centre "+
c[0]+
" - "+
c[1]+
" Doors<br>";

});

if(html===""){

html="No activity yet";

}

document
.getElementById("leaderboard")
.innerHTML=html;

}

updateStatus();
updateLeaderboard();
updatePrizeCounts();
updateRecentWinners();
updateCurrentLeader();

function updatePrizeCounts(){

const results =
JSON.parse(
localStorage.getItem("blackFridayFunResults")
) || [];

const prizeTotals = {
"Lunch for Centre": 2,
"9 Monster": 2,
"12 Red Bull": 2,
"4 Red Bull": 4,
"Celebrations Box": 10,
"Quality Street Box": 10,
"Roses Box": 10
};

results.forEach(r=>{
if(prizeTotals.hasOwnProperty(r.prize)){
prizeTotals[r.prize]--;
}
});

let html = "";

Object.entries(prizeTotals).forEach(([prize,count])=>{
html += `<p>${prize}: ${count} remaining</p>`;
});

document
.getElementById("prizesRemaining")
.innerHTML = html;

}

function exportResults(){

const password =
prompt("Enter Admin Password");

if(password!==ADMIN_PASSWORD){
alert("Incorrect Password");
return;
}

const results =
JSON.parse(
localStorage.getItem("blackFridayFunResults")
) || [];

let csv =
"Centre,Door,Prize,Date\n";

results.forEach(r=>{

csv +=
`${r.centre},${r.door},${r.prize},${r.date}\n`;

});

const blob =
new Blob(
[csv],
{type:"text/csv"}
);

const url =
URL.createObjectURL(blob);

const a =
document.createElement("a");

a.href = url;

a.download =
"BlackFridayFun.csv";

a.click();

}

function resetCampaign(){

const password =
prompt(
"Enter Admin Password"
);

if(password!==ADMIN_PASSWORD){

alert("Incorrect Password");

return;
}

if(
!confirm(
"Reset campaign?"
)
){
return;
}

localStorage.removeItem(
"blackFridayFunDoors"
);

localStorage.removeItem(
"blackFridayFunOpenedDoors"
);

localStorage.removeItem(
"blackFridayFunResults"
);

location.reload();

}

function createConfetti(){

for(let i=0;i<150;i++){

const confetti =
document.createElement("div");

confetti.className =
"confetti";

confetti.style.left =
Math.random()*100+"vw";

confetti.style.background =
`hsl(${Math.random()*360},100%,50%)`;

document.body.appendChild(
confetti
);

setTimeout(()=>{

confetti.remove();

},4000);

}

}

function updateRecentWinners(){

const results =
JSON.parse(
localStorage.getItem("blackFridayFunResults")
) || [];

const winners =
results.filter(r=>
r.prize!=="No Win"
);

let html="";

winners
.slice(-5)
.reverse()
.forEach(w=>{

html +=
`${w.centre} - ${w.prize}<br>`;

});

if(html===""){

html="No Winners Yet";

}

document
.getElementById("recentWinners")
.innerHTML=html;

}

function updateCurrentLeader(){

const results =
JSON.parse(
localStorage.getItem("blackFridayFunResults")
) || [];

let centres={};

results.forEach(r=>{

if(!centres[r.centre]){

centres[r.centre]=0;

}

centres[r.centre]++;

});

const sorted =
Object.entries(centres)
.sort((a,b)=>b[1]-a[1]);

if(sorted.length===0){

document
.getElementById("currentLeader")
.innerHTML =
"No Leader Yet";

return;

}

document
.getElementById("currentLeader")
.innerHTML =

`<div class="leaderBanner">
Centre ${sorted[0][0]}
<br>
${sorted[0][1]} Doors Opened
</div>`;

}

function togglePresentationMode(){

document.body.classList.toggle(
"presentationMode"
);

}

function toggleScreenshotMode(){

document.body.classList.toggle(
"screenshotMode"
);

}
