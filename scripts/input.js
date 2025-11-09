// ==== input.js ====
// key and button input

window.addEventListener("keydown",e=>{
    if(lives===0 && e.key==="Enter"){restartGame();return;}
    if(paused && lives===0 && e.key!=="Escape")return;
    keys[e.key]=true;

    if(e.key==="p"||e.key==="Escape"){
        if(!paused){paused=true;showOverlay("PAUSED",true);}
        else{if(lives===0)return;resumeGame();}
    }

    if(e.key==="Enter" && mode==="moving" && !paused){
        mode="falling";vy=0;
        if(box)box.style.zIndex=20000;
    }
});
window.addEventListener("keyup",e=>keys[e.key]=false);
continueBtn.addEventListener("click",resumeGame);
restartBtn.addEventListener("click",restartGame);
