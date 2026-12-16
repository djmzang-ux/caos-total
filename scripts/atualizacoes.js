// CAOS TOTAL — SISTEMA DE ATUALIZAÇÕES
// Dificuldade progressiva e monstro especial O VIGIA.
// Este arquivo trabalha com a ponte window.CaosTotalAPI instalada no index.html.

(function(){
  "use strict";

  const API=window.CaosTotalAPI;
  if(!API){
    console.error("CAOS TOTAL: ponte de atualização não encontrada no index.html.");
    return;
  }

  const CONFIG={
    unlockLevel:20,
    vigiaHealth:4,
    vigiaSpeed:0.92,
    visionRange:285,
    visionHalfAngle:35*Math.PI/180
  };

  let vigiaCriado=false;
  let avisoDesbloqueioMostrado=false;

  function level(){return API.getLevel()}
  function player(){return API.player()}
  function monsters(){return API.monsters()}

  function positionForVigia(){
    const p=player();
    const world=API.world();

    for(let attempt=0;attempt<100;attempt++){
      const angle=Math.random()*Math.PI*2;
      const radius=260+Math.random()*100;
      const x=Math.max(45,Math.min(world.W-45,p.x+Math.cos(angle)*radius));
      const y=Math.max(45,Math.min(world.H-45,p.y+Math.sin(angle)*radius));

      if(API.distance(x,y,p.x,p.y)<220)continue;
      if(!API.canMoveTo(x,y))continue;

      let occupied=false;
      for(const other of monsters()){
        if(other.alive&&API.distance(x,y,other.x,other.y)<other.r+30){
          occupied=true;
          break;
        }
      }
      if(!occupied)return {x,y};
    }

    return {x:Math.max(45,Math.min(world.W-45,p.x-250)),y:Math.max(45,Math.min(world.H-45,p.y-100))};
  }

  function createVigia(){
    if(vigiaCriado||level()<CONFIG.unlockLevel)return;

    const spawn=positionForVigia();
    const vigia={
      name:"O VIGIA",
      kind:"vigia",
      x:spawn.x,
      y:spawn.y,
      spawnX:spawn.x,
      spawnY:spawn.y,
      r:19,
      speed:CONFIG.vigiaSpeed,
      baseSpeed:CONFIG.vigiaSpeed,
      health:CONFIG.vigiaHealth,
      maxHealth:CONFIG.vigiaHealth,
      alive:true,
      respawnTimer:0,
      hitFlash:0,
      knockbackX:0,
      knockbackY:0,
      color:"#e5e7eb",
      darkColor:"#374151",
      patrolOffset:0,
      teleporting:false,
      isWatching:false
    };

    monsters().push(vigia);
    vigiaCriado=true;

    if(!avisoDesbloqueioMostrado){
      const message=document.getElementById("message");
      if(message)message.textContent="⚠ NÍVEL 20! O VIGIA DESPERTOU. NÃO TIRE OS OLHOS DELE!";
      API.playSound("warning");
      avisoDesbloqueioMostrado=true;
    }
  }

  // Usa a direção para a qual o personagem está virado.
  function playerIsWatching(vigia){
    const p=player();
    const dx=vigia.x-p.x;
    const dy=vigia.y-p.y;
    const d=Math.hypot(dx,dy);

    if(d>CONFIG.visionRange||d<1)return false;

    const facingLength=Math.hypot(p.facingX,p.facingY)||1;
    const fx=p.facingX/facingLength;
    const fy=p.facingY/facingLength;
    const dot=(dx/d)*fx+(dy/d)*fy;

    return dot>=Math.cos(CONFIG.visionHalfAngle);
  }

  function updateVigia(vigia){
    const p=player();

    if(!vigia.alive){
      vigia.respawnTimer--;
      if(vigia.respawnTimer<=0){
        const spawn=positionForVigia();
        vigia.x=spawn.x;
        vigia.y=spawn.y;
        vigia.spawnX=spawn.x;
        vigia.spawnY=spawn.y;
        vigia.health=vigia.maxHealth;
        vigia.alive=true;
        vigia.hitFlash=0;
        vigia.knockbackX=0;
        vigia.knockbackY=0;
        const message=document.getElementById("message");
        if(message)message.textContent="O VIGIA VOLTOU. CUIDADO!";
      }
      return;
    }

    if(vigia.hitFlash>0)vigia.hitFlash--;

    if(Math.abs(vigia.knockbackX)>0.2||Math.abs(vigia.knockbackY)>0.2){
      const nx=vigia.x+vigia.knockbackX;
      const ny=vigia.y+vigia.knockbackY;
      if(API.canMoveTo(nx,ny)){vigia.x=nx;vigia.y=ny}
      vigia.knockbackX*=0.65;
      vigia.knockbackY*=0.65;
      return;
    }

    vigia.isWatching=playerIsWatching(vigia);
    if(vigia.isWatching)return;

    const dx=p.x-vigia.x;
    const dy=p.y-vigia.y;
    const d=Math.hypot(dx,dy)||1;
    const tier=Math.floor((level()-1)/5);
    const difficulty=window.caosDifficultyMultiplier?window.caosDifficultyMultiplier():1;
    const speed=CONFIG.vigiaSpeed*(1+0.12*tier)*difficulty;
    const nx=vigia.x+(dx/d)*speed;
    const ny=vigia.y+(dy/d)*speed;

    if(API.canMoveTo(nx,ny)){
      vigia.x=nx;
      vigia.y=ny;
    }else{
      if(API.canMoveTo(nx,vigia.y))vigia.x=nx;
      else if(API.canMoveTo(vigia.x,ny))vigia.y=ny;
    }

    if(API.distance(p.x,p.y,vigia.x,vigia.y)<p.r+vigia.r){
      API.endGame(false);
    }
  }

  API.sync=function(){
    if(level()>=CONFIG.unlockLevel)createVigia();
  };

  API.updateMonster=function(monster){
    if(monster.kind!=="vigia")return false;
    updateVigia(monster);
    return true;
  };

  API.sync();
  console.log("CAOS TOTAL: atualizações carregadas.");
})();