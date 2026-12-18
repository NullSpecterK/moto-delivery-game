const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const moneyText = document.getElementById("money");
const fuelText = document.getElementById("fuel");
const deliveriesText = document.getElementById("deliveries");

let money = 0;
let fuel = 100;
let deliveries = 0;

const keys = {};

const player = {
    x:100,
    y:100,
    width:30,
    height:50,
    speed:4
};

let delivery = generateDelivery();

function generateDelivery(){
    return {
        x:Math.random()*900+50,
        y:Math.random()*500+50
    };
}

let last;
const restart = document.getElementById('restart');
function release(){
    for(const k in keys) delete keys[k];
    last = undefined;
}
window.addEventListener('blur', release);
document.addEventListener('visibilitychange', release);
for(const event of ['keydown','keyup']){
    window.addEventListener(event, e=>{
        const key = e.key.length===1 ? e.key.toLowerCase() : e.key;
        if(!['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)) return;
        e.preventDefault();
        keys[key] = event==='keydown';
    });
}
for(const b of document.querySelectorAll('[data-key]')){
    b.onpointerdown = e=>{
        b.setPointerCapture(e.pointerId);
        keys[b.dataset.key]=true;
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys[b.dataset.key]=false};
}
restart.onclick=()=>{
    release();
    player.x=player.y=fuel=100;
    money=deliveries=0;
    delivery=generateDelivery();
};
function update(dt){
    if(fuel>0){
        const x=Number(!!(keys.ArrowRight||keys.d))-Number(!!(keys.ArrowLeft||keys.a));
        const y=Number(!!(keys.ArrowDown||keys.s))-Number(!!(keys.ArrowUp||keys.w));
        const length=Math.hypot(x,y);
        if(length){
            const move=player.speed*60*Math.min(dt,fuel/1.2)/length;
            player.x=Math.max(0,Math.min(canvas.width-player.width,player.x+move*x));
            player.y=Math.max(0,Math.min(canvas.height-player.height,player.y+move*y));
            fuel=Math.max(0,fuel-1.2*dt);
        }
    }
    restart.textContent=fuel>0?'Reiniciar':'Sem combustível · Jogar novamente';
    const dx=player.x+player.width/2-delivery.x;
    const dy=player.y+player.height/2-delivery.y;
    const distance = Math.sqrt(dx*dx + dy*dy);

    if(distance < 40){
        deliveries++;
        money += 50;
        fuel = Math.min(100, fuel + 10);

        delivery = generateDelivery();
    }

    moneyText.textContent = money;
    fuelText.textContent = Math.ceil(fuel);
    deliveriesText.textContent = deliveries;
}

function drawRoads(){

    ctx.fillStyle = "#666";

    ctx.fillRect(150,0,80,600);
    ctx.fillRect(450,0,80,600);
    ctx.fillRect(750,0,80,600);

    ctx.fillRect(0,150,1000,80);
    ctx.fillRect(0,350,1000,80);
}

function drawDelivery(){
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(delivery.x, delivery.y, 20, 0, Math.PI*2);
    ctx.fill();
}

function drawPlayer(){
    ctx.fillStyle = "red";
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );
}

function render(){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle = "#5fa85f";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    drawRoads();
    drawDelivery();
    drawPlayer();
}

function gameLoop(now){
    update(last===undefined?0:Math.min(.1,(now-last)/1000));
    last=now;
    render();
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);