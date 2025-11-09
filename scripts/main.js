// ==== main.js ====
// start-up and main game loop

lives=MAX_LIVES;
updateHUD();
initActiveBox();

function loop(now){
    var dt=Math.min((now-last)/1000,0.05); last=now;
    if(!paused){
        time+=dt;
        var gW=game.clientWidth,gH=game.clientHeight;

        if(mode==="moving"){
        activeX+=activeDir*speed*dt;
        if(activeX<=0){activeX=0;activeDir=1;}
        else if(activeX>=gW-BOX_W){activeX=gW-BOX_W;activeDir=-1;}
        if(box){box.style.left=activeX+"px";box.style.top=activeY+"px";}
        }

        else if(mode==="falling"){
        vy+=GRAVITY*dt;activeY+=vy*dt;if(box)box.style.top=activeY+"px";
        if(checkCollision(activeY)){
            settleStartY=activeY;settleTargetY=gH-BOX_H-stack.length*BOX_H;
            settleElapsed=0;mode="settling";if(box)box.style.zIndex=20000;
        }
        var overlap=computeOverlapWithTop();
        if(overlap>=1){placeActiveBox();}else{handleMiss();}
        }

        else if(mode==="settling"){
        settleElapsed+=dt;var t=Math.min(1,settleElapsed/settleDuration);
        var ease=1-Math.pow(1-t,2);
        activeY=settleStartY+(settleTargetY-settleStartY)*ease;
        if(box)box.style.top=activeY+"px";
        if(t>=1)placeActiveBox();
        }

        else if(mode==="miss"){
        vy+=GRAVITY*dt;activeY+=vy*dt;if(box)box.style.top=activeY+"px";
        if(activeY>game.clientHeight+100){
            if(box)box.remove();box=null;
            if(lives>0){initActiveBox();}
            else if(gameOverPending){
            gameOverPending=false;paused=true;
            var details=`Level: ${level} — Time: ${time.toFixed(1)}s — Score: ${score}`;
            showOverlay("GAME OVER",false,details);
            }
        }
        }

        updateHUD();
    }
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
