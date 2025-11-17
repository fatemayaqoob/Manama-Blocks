// ==== main.js ====
// start-up and main game loop

lives=MAX_LIVES;
updateHUD();
initActiveBox();
showGuideLines();

function loop(now){
    var dt=Math.min((now-last)/1000,0.05); last=now;
    if(!paused){
        time+=dt;
        var gW=game.clientWidth,gH=game.clientHeight;
        updateUmbrellas(dt);
        updateBumpers(dt);

        if(mode==="moving"){ // arc movement
            // update angle
            arcAngle += arcDirection * arcAngularSpeed * dt;
            
            // reverse direction at ±90 degrees (±PI/2 radians)
            if (arcAngle >= Math.PI / 2) {
                arcAngle = Math.PI / 2;
                arcDirection = -1;
            } else if (arcAngle <= -Math.PI / 2) {
                arcAngle = -Math.PI / 2;
                arcDirection = 1;
            }
            
            // calculate horizontal position on arc
            var centerX = gW / 2;
            activeX = centerX + arcRadius * Math.sin(arcAngle) - BOX_W / 2;
            
            // calculate vertical offset from arc (INVERTED - now highest at edges, lowest at center)
            // at center (angle=0), offset is 0 (lowest point)
            // at edges (angle=±PI/2), offset is maximum (highest point)
            var verticalArcOffset = arcRadius * Math.abs(Math.sin(arcAngle));
            
            // position box in playable zone above visible blocks
            // start from top of visible stack area + some margin
            var topOfStack = gH - (5 * BOX_H); // top of 5-block area
            activeY = topOfStack - arcBaseHeight - verticalArcOffset;
            
            // apply floor offset if jumping between levels
            activeY -= playerFloor * BOX_H;
            
            if (box){
                box.style.left = activeX + "px";
                box.style.top = activeY + "px";
            }

        } else if (mode==="falling"){ // falling
            vy+=GRAVITY*dt; activeY+=vy*dt;
            if (box){box.style.top=activeY+"px";}
            if (checkCollision(activeY)){
                var overlap=computeOverlapWithTop();
                if (overlap<=0){
                    handleMiss();
                    requestAnimationFrame(loop);
                    return;
                }
                mode="settling"; settleElapsed=0;
                settleStartY=activeY; settleTargetY=gH-BOX_H-stack.length*BOX_H;
            }

        } else if(mode==="settling" ){ // settling
            settleElapsed+=dt;
            var progress=Math.min(1,settleElapsed/settleDuration);
            activeY=settleStartY+(settleTargetY-settleStartY)*progress;
            if (box){box.style.top=activeY+"px";}
            if (progress>=1){placeActiveBox();}

        } else if(mode==="miss") { // miss
            if (gameOverPending){
                showOverlay("YOU LOST",false,"Press Enter to restart");
                paused = true;
            }
        }

        updateHUD();
    }
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function clearAllAnomalies() {
    clearAllUmbrellas();
    clearAllBumpers();
}

function updatePlayerFloor() {
    playerFloor = 0; // reset to ground level of visible area
}
