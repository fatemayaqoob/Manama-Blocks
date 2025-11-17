// ==== settings.js ====
// hud + overlay + restart/pause

function updateHUD(){
    timeE1.textContent=time.toFixed(1);
    scoreE1.textContent=score;
    livesE1.textContent=lives;
    if(levelE1)levelE1.textContent=level;
}

function showLevelUp(lvl){
    var existing=document.querySelector('.level-notify');
    if(existing)existing.remove();
    var n=document.createElement('div');
    n.className='level-notify';
    n.textContent='Level '+lvl;
    game.appendChild(n);
    setTimeout(function(){
        n.style.opacity='0';
        setTimeout(function(){n.remove()}, 700);
    }, 1200);
}

function showOverlay(title,showContinue=true,details=""){
    overlayTitle.textContent=title;
    overlayDetails.textContent=details;
    continueBtn.style.display=showContinue?"inline-block":"none";
    restartBtn.style.display="inline-block";
    pauseOverlay.style.display="flex";
}

function resumeGame(){
    if(lives===0)return;
    pauseOverlay.style.display="none";
    paused=false;
}

function restartGame(){
    stack.forEach(el=>el.remove());
    stack.length=0; stackHeight=0;
    clearAllAnomalies();
    
    if(box){box.remove(); box=null;}
    score=0;time=0;lives=MAX_LIVES;placedCount=0;level=1;
    speed=BASE_SPEED;gameOverPending=false;paused=false;
    playerFloor = 0; // reset player floor
    
    // **NEW: Reset arc variables**
    arcAngle = 0;
    arcDirection = 1;
    
    overlayDetails.textContent="";pauseOverlay.style.display="none";
    initActiveBox();updateHUD();
}
