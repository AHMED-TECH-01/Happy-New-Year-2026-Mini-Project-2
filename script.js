const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
let w, h, dpr;

function resize(){
    dpr = window.devicePixelRatio || 1;
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
}
window.addEventListener("resize", resize);
resize();

const mouse = {x:0,y:0,active:false};
window.addEventListener("mousemove", e=>{
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
});
window.addEventListener("mouseleave", ()=>mouse.active=false);
window.addEventListener("touchmove", e=>{
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
    mouse.active = true;
},{passive:true});
window.addEventListener("click", spawnBurst);
window.addEventListener("touchstart", spawnBurst);

class Particle{
    constructor(x,y,vx,vy,size,color,life,depth=1){
        this.x=x;this.y=y;
        this.vx=vx;this.vy=vy;
        this.size=size;
        this.color=color;
        this.life=life;
        this.maxLife=life;
        this.depth=depth;
    }
    update(dt){
        this.vy+=0.05*dt;
        this.vx*=0.99;
        this.vy*=0.99;
        this.x+=this.vx*dt;
        this.y+=this.vy*dt;
        this.life-=dt;
    }
    draw(){
        const a = Math.max(this.life/this.maxLife,0);
        ctx.globalAlpha=a;
        ctx.fillStyle=this.color;
        ctx.beginPath();
        ctx.arc(this.x,this.y,this.size*this.depth,0,Math.PI*2);
        ctx.fill();
        ctx.globalAlpha=1;
    }
}

class Firework{
    constructor(x,y){
        this.particles=[];
        for(let i=0;i<120;i++){
            const a=Math.random()*Math.PI*2;
            const s=Math.random()*6+2;
            this.particles.push(new Particle(
                x,y,
                Math.cos(a)*s,
                Math.sin(a)*s,
                2,
                `hsl(${Math.random()*360},100%,70%)`,
                200,
                Math.random()*1.5+0.5
            ));
        }
    }
    update(dt){
        this.particles.forEach(p=>p.update(dt));
        this.particles=this.particles.filter(p=>p.life>0);
    }
    draw(){
        this.particles.forEach(p=>p.draw());
    }
}

class Confetti extends Particle{
    update(dt){
        this.vy+=0.15*dt;
        this.vx+=Math.sin(this.life*0.1)*0.05;
        this.x+=this.vx*dt;
        this.y+=this.vy*dt;
        this.life-=dt;
    }
}

const particles=[];
const fireworks=[];
let time=0;
let phase=0;
let countdown=10;

function spawnBurst(e){
    const x = e.clientX || innerWidth/2;
    const y = e.clientY || innerHeight/2;
    fireworks.push(new Firework(x,y));
}

function spawnConfetti(){
    for(let i=0;i<8;i++){
        particles.push(new Confetti(
            Math.random()*innerWidth,
            -10,
            (Math.random()-0.5)*2,
            Math.random()*2,
            3,
            "gold",
            300,
            Math.random()*1.2+0.4
        ));
    }
}

function drawBackground(){
    const g = ctx.createLinearGradient(0,0,0,innerHeight);
    g.addColorStop(0,"#02030f");
    g.addColorStop(1,"#000");
    ctx.fillStyle=g;
    ctx.fillRect(0,0,innerWidth,innerHeight);
}

function drawTextParticles(text){
    ctx.clearRect(0,0,innerWidth,innerHeight);
    ctx.fillStyle="white";
    ctx.font="bold 120px sans-serif";
    ctx.textAlign="center";
    ctx.fillText(text, innerWidth/2, innerHeight/2);
    const img = ctx.getImageData(0,0,innerWidth,innerHeight);
    for(let y=0;y<img.height;y+=6){
        for(let x=0;x<img.width;x+=6){
            const i=(y*img.width+x)*4;
            if(img.data[i+3]>128){
                particles.push(new Particle(
                    x,y,
                    (Math.random()-0.5)*2,
                    (Math.random()-0.5)*2,
                    2,
                    "white",
                    300,
                    Math.random()*1.5+0.5
                ));
            }
        }
    }
}

let last=0;
function animate(ts){
    const dt=(ts-last)||16;
    last=ts;
    time+=dt;

    drawBackground();

    if(phase===0){
        for(let i=0;i<2;i++){
            particles.push(new Particle(
                Math.random()*innerWidth,
                Math.random()*innerHeight,
                0,0,1,"#444",600
            ));
        }
        if(time>3000){phase=1;}
    }

    if(phase===1){
        if(time>5000){phase=2;}
    }

    if(phase===2){
        if(time>7000){
            countdown--;
            time=5000;
            if(countdown<=0){
                phase=3;
                drawTextParticles("HAPPY NEW YEAR 2026");
            }
        }
    }

    if(phase===3){
        if(Math.random()<0.2) fireworks.push(new Firework(
            mouse.active?mouse.x:Math.random()*innerWidth,
            mouse.active?mouse.y:Math.random()*innerHeight/2
        ));
        spawnConfetti();
    }

    particles.forEach(p=>p.update(dt*0.06));
    particles.forEach(p=>p.draw());
    fireworks.forEach(f=>{f.update(dt*0.06);f.draw();});
    fireworks.splice(0,fireworks.length-5);
    particles.splice(0,particles.length-2000);

    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
