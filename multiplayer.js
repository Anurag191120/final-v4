/* ANURAG GAMING ZONE — Multiplayer v4.0 */
(function(){
'use strict';

var state = {
  ws:null, connected:false, roomCode:null, playerIndex:-1,
  playerName:'Player', mode:'1v1', asSpectator:false,
  gameId:null, active:false, inGame:false,
  scores:[], teamScores:{A:0,B:0}, ping:0,
  tournCode:null, lbData:null, frameTimer:null,
  roomInfo:null
};

var isCloud = location.protocol==='https:' || (location.hostname!=='localhost'&&location.hostname!=='127.0.0.1');
var WS_URL = isCloud
  ? (location.protocol==='https:'?'wss://':'ws://')+location.hostname
  : 'ws://'+location.hostname+':8080';

/* ── connect ── */
function connect(cb){
  if(state.ws && state.ws.readyState<2){if(cb)cb();return;}
  setStatus('Connecting…','warn');
  try{
    state.ws = new WebSocket(WS_URL);
    state.ws.onopen = function(){state.connected=true;setStatus('Connected ✓','ok');pingLoop();if(cb)cb();};
    state.ws.onclose = function(){state.connected=false;setStatus('Disconnected','err');if(state.active)setTimeout(function(){connect();},3000);};
    state.ws.onerror = function(){setStatus('Cannot reach server — check Railway is running','err');};
    state.ws.onmessage = function(e){try{handleMsg(JSON.parse(e.data));}catch(ex){console.warn('MP parse error',ex);}};
  }catch(ex){setStatus('WebSocket error','err');}
}

function wsSend(type,p){
  if(state.ws&&state.ws.readyState===1) state.ws.send(JSON.stringify(Object.assign({type:type},p||{})));
}

function pingLoop(){
  setInterval(function(){wsSend('PING',{ts:Date.now()});},5000);
}

/* ── message handler ── */
function handleMsg(msg){
  switch(msg.type){
    case 'PONG':
      state.ping=Date.now()-msg.ts;
      updatePing(state.ping);
      break;
    case 'ROOM_CREATED':
      state.roomCode=msg.roomCode;state.playerIndex=0;state.mode=msg.mode||'1v1';
      state.roomInfo=msg.roomInfo;state.active=true;
      showLobby(msg.roomCode,0,msg.mode,msg.maxPlayers,false);
      notify('Room created! Code: '+msg.roomCode,'ok');
      break;
    case 'ROOM_JOINED':
      state.roomCode=msg.roomCode;state.playerIndex=msg.playerIndex;
      state.mode=msg.mode||'1v1';state.asSpectator=!!msg.asSpectator;
      state.roomInfo=msg.roomInfo;state.active=true;
      showLobby(msg.roomCode,msg.playerIndex,msg.mode,msg.maxPlayers,msg.asSpectator);
      notify(msg.asSpectator?'Watching as spectator!':'Joined room!',msg.asSpectator?'info':'ok');
      break;
    case 'ERROR':
      notify(msg.message,'err');
      break;
    case 'PLAYER_JOINED':
      state.roomInfo=msg.roomInfo;
      onPlayerJoined(msg.joinerName,msg.playerIndex,msg.roomInfo);
      notify(msg.joinerName+' joined!','ok');
      break;
    case 'SPECTATOR_JOINED':
      notify(msg.name+' is spectating ('+msg.spectatorCount+' watching)','info');
      break;
    case 'PLAYER_READY':
      onPlayerReady(msg.playerIndex,msg.name);
      break;
    case 'GAME_SELECTED':
      state.gameId=msg.gameId;
      onGameSelected(msg.gameId);
      break;
    case 'GAME_START':
      state.inGame=true;state.scores=[];state.teamScores={A:0,B:0};
      onGameStart(msg.gameId,msg.mode||state.mode);
      break;
    case 'SCORE_UPDATE':
      state.scores=msg.scores||[];state.teamScores=msg.teamScores||{A:0,B:0};
      updateScoreDisplay(msg.scores,msg.teamScores,msg.playerIndex);
      break;
    case 'OPPONENT_FRAME':
      renderPiPFrame(msg.playerIndex,msg.frame);
      break;
    case 'PLAYER_FINISHED':
      notify(msg.name+' finished: '+msg.finalScore+' pts','info');
      break;
    case 'PLAYER_LEFT':
      notify(msg.name+' left the room','warn');
      state.inGame=false;hideGameUI();
      break;
    case 'SPECTATOR_LEFT':
      notify(msg.name+' stopped watching','info');
      break;
    case 'MATCH_RESULT':
      state.inGame=false;
      showResult(msg);hideGameUI();
      break;
    case 'TOURNAMENT_CREATED':
      state.tournCode=msg.code;state.active=true;
      showTournamentLobby(msg.code,msg.tournInfo);
      notify('Tournament created! Code: '+msg.code,'ok');
      break;
    case 'TOURNAMENT_JOINED':
      state.tournCode=msg.code;state.active=true;
      showTournamentLobby(msg.code,msg.tournInfo);
      notify('Joined tournament!','ok');
      break;
    case 'TOURNAMENT_UPDATE':
      updateTournamentLobby(msg.tournInfo,msg.joinedName);
      if(msg.joinedName) notify(msg.joinedName+' joined the tournament!','ok');
      break;
    case 'TOURNAMENT_STARTED':
      onTournamentStarted(msg.tournInfo);
      notify('Tournament is starting! 🏆','ok');
      break;
    case 'TOURNAMENT_MATCH_START':
      state.roomCode=msg.roomCode;state.playerIndex=msg.playerIndex;
      state.asSpectator=!msg.isPlayer;state.active=true;
      onTournamentMatchStart(msg);
      break;
    case 'TOURNAMENT_MATCH_RESULT':
      onTournamentMatchResult(msg.winner,msg.matchIdx,msg.tournInfo);
      break;
    case 'TOURNAMENT_OVER':
      onTournamentOver(msg.champion,msg.tournInfo);
      break;
    case 'LEADERBOARD_DATA':
      state.lbData=msg.leaderboard;
      renderLeaderboard(state.lbData,state._lbTab||1);
      break;
    case 'CHAT_MSG':
      addChatMsg(msg);
      break;
  }
}

/* ── PUBLIC API ── */
function createRoom(name,mode){
  state.playerName=(name||'Player').slice(0,20);
  connect(function(){wsSend('CREATE_ROOM',{name:state.playerName,mode:mode||'1v1'});});
}
function joinRoom(code,name,asSpec){
  state.playerName=(name||'Player').slice(0,20);
  connect(function(){wsSend('JOIN_ROOM',{roomCode:code,name:state.playerName,asSpectator:!!asSpec});});
}
function doReady(gid){
  state.gameId=gid;
  wsSend('SELECT_GAME',{gameId:gid});
  wsSend('READY');
}
function sendScore(s){
  if(!state.active||!state.inGame)return;
  wsSend('SCORE_UPDATE',{score:s});
}
function sendFrame(canvas){
  if(!state.active||!state.inGame)return;
  clearTimeout(state.frameTimer);
  state.frameTimer=setTimeout(function(){
    try{
      var sm=document.createElement('canvas');sm.width=160;sm.height=120;
      sm.getContext('2d').drawImage(canvas,0,0,160,120);
      wsSend('CANVAS_FRAME',{frame:sm.toDataURL('image/jpeg',0.3)});
    }catch(e){}
  },220);
}
function sendGameOver(finalScore){
  if(!state.active)return;
  state.inGame=false;
  wsSend('GAME_OVER',{finalScore:finalScore});
}
function sendChat(m,isEmoji){
  wsSend('CHAT',{message:m,emoji:!!isEmoji});
}
function createTournament(name,size){
  state.playerName=(name||'Player').slice(0,20);
  connect(function(){wsSend('CREATE_TOURNAMENT',{name:state.playerName,size:size||4});});
}
function joinTournament(code,name){
  state.playerName=(name||'Player').slice(0,20);
  connect(function(){wsSend('JOIN_TOURNAMENT',{code:code,name:state.playerName});});
}
function requestLeaderboard(){
  connect(function(){wsSend('GET_LEADERBOARD');});
}
function leaveRoom(){
  state.active=false;state.inGame=false;state.roomCode=null;
  if(state.ws)state.ws.close();
  hideGameUI();hideLobbyPanel();
}

/* ════════════════════════════════════════════
   UI
════════════════════════════════════════════ */
function injectStyles(){
  var s=document.createElement('style');
  s.textContent=[
    '/* MP BUTTON */',
    '#mpOpenBtn{background:linear-gradient(135deg,#00c6ff,#0072ff);border:none;color:#fff;padding:.45rem 1rem;border-radius:8px;font-weight:800;font-family:Rajdhani,sans-serif;font-size:.82rem;letter-spacing:1px;cursor:pointer;box-shadow:0 3px 12px rgba(0,114,255,.4);transition:all .25s;text-transform:uppercase;}',
    '#mpOpenBtn:hover{transform:translateY(-2px);box-shadow:0 6px 20px rgba(0,114,255,.6);}',
    '#mpOpenBtn.on{background:linear-gradient(135deg,#ff416c,#ff4b2b);}',
    '#lbOpenBtn{background:linear-gradient(135deg,#ffd700,#ff8f00);border:none;color:#fff;padding:.45rem 1rem;border-radius:8px;font-weight:800;font-family:Rajdhani,sans-serif;font-size:.82rem;letter-spacing:1px;cursor:pointer;box-shadow:0 3px 10px rgba(255,215,0,.35);transition:all .25s;text-transform:uppercase;}',
    '#lbOpenBtn:hover{transform:translateY(-2px);}',
    '/* OVERLAY */',
    '.mpOverlay{position:fixed;inset:0;background:rgba(0,0,0,.9);backdrop-filter:blur(14px);z-index:8500;display:none;align-items:center;justify-content:center;padding:1rem;}',
    '.mpOverlay.open{display:flex;}',
    '.mpBox{background:linear-gradient(145deg,#0d1b2a,#1b263b);border:1px solid rgba(0,198,255,.2);border-radius:22px;width:100%;max-width:500px;max-height:90vh;overflow-y:auto;padding:1.8rem;position:relative;box-shadow:0 0 60px rgba(0,114,255,.2);}',
    '.mpBox::-webkit-scrollbar{width:3px;}.mpBox::-webkit-scrollbar-thumb{background:#0072ff;border-radius:2px;}',
    '.mpClose{position:absolute;top:.9rem;right:.9rem;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#fff;width:30px;height:30px;border-radius:7px;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center;transition:all .2s;}',
    '.mpClose:hover{background:#ff416c;transform:rotate(90deg);}',
    '.mpTitle{font-family:Orbitron,sans-serif;font-size:1.2rem;font-weight:900;background:linear-gradient(90deg,#00c6ff,#0072ff,#7b2ff7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:1rem;text-align:center;}',
    '.mpStatus{display:flex;align-items:center;gap:.5rem;padding:.45rem .85rem;border-radius:8px;margin-bottom:1rem;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);font-size:.8rem;font-family:Rajdhani,sans-serif;font-weight:600;}',
    '.mpDotEl{width:7px;height:7px;border-radius:50%;flex-shrink:0;background:#555;}',
    '/* TABS */',
    '.mpTabs{display:flex;gap:.35rem;margin-bottom:1rem;flex-wrap:wrap;}',
    '.mpTab{flex:1;min-width:60px;padding:.48rem .2rem;border-radius:8px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.04);color:rgba(255,255,255,.5);cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;font-size:.78rem;letter-spacing:.5px;transition:all .2s;text-align:center;}',
    '.mpTab.act{background:rgba(0,114,255,.18);border-color:#0072ff;color:#00c6ff;}',
    '/* INPUT */',
    '.mpInput{width:100%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:9px;padding:.65rem .95rem;color:#fff;font-family:Rajdhani,sans-serif;font-size:.92rem;font-weight:600;outline:none;transition:border-color .2s;margin-bottom:.75rem;box-sizing:border-box;}',
    '.mpInput:focus{border-color:#0072ff;box-shadow:0 0 0 2px rgba(0,114,255,.18);}',
    '.mpInput::placeholder{color:rgba(255,255,255,.25);}',
    '.mpLabel{font-family:Rajdhani,sans-serif;font-size:.68rem;font-weight:700;color:#00c6ff;letter-spacing:3px;text-transform:uppercase;margin-bottom:.45rem;display:block;}',
    '/* BUTTONS */',
    '.mpBtn{width:100%;padding:.7rem;border-radius:9px;border:none;background:linear-gradient(135deg,#00c6ff,#0072ff);color:#fff;font-family:Rajdhani,sans-serif;font-weight:800;font-size:.92rem;letter-spacing:1.5px;cursor:pointer;box-shadow:0 4px 16px rgba(0,114,255,.3);transition:all .25s;text-transform:uppercase;margin-bottom:.45rem;}',
    '.mpBtn:hover{transform:translateY(-2px);box-shadow:0 7px 22px rgba(0,114,255,.45);}',
    '.mpBtn:disabled{opacity:.4;cursor:not-allowed;transform:none;}',
    '.mpBtn.gr{background:linear-gradient(135deg,#00e676,#00b248);box-shadow:0 4px 16px rgba(0,230,118,.3);}',
    '.mpBtn.gr:hover{box-shadow:0 7px 22px rgba(0,230,118,.45);}',
    '.mpBtn.rd{background:linear-gradient(135deg,#ff416c,#ff4b2b);}',
    '.mpBtn.gd{background:linear-gradient(135deg,#ffd700,#ff8f00);}',
    '/* MODE GRID */',
    '.mpModeGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:.55rem;margin-bottom:.85rem;}',
    '.mpModeBtn{padding:.8rem .3rem;border-radius:10px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.04);cursor:pointer;transition:all .2s;font-family:Rajdhani,sans-serif;font-size:.8rem;font-weight:700;color:rgba(255,255,255,.6);text-align:center;}',
    '.mpModeBtn:hover{border-color:#0072ff;background:rgba(0,114,255,.1);color:#fff;transform:translateY(-1px);}',
    '.mpModeBtn.sel{border-color:#00e676;background:rgba(0,230,118,.09);color:#00e676;}',
    '.mpModeIcon{font-size:1.4rem;display:block;margin-bottom:.25rem;}',
    '/* CODE BOX */',
    '.mpCodeBox{text-align:center;padding:.9rem;background:rgba(0,114,255,.07);border:1px solid rgba(0,198,255,.2);border-radius:12px;margin-bottom:.9rem;}',
    '.mpCode{font-family:Orbitron,sans-serif;font-size:2.2rem;font-weight:900;color:#00c6ff;letter-spacing:8px;text-shadow:0 0 18px rgba(0,198,255,.5);}',
    '.mpCodeHint{font-size:.72rem;color:rgba(255,255,255,.35);margin-top:.25rem;}',
    '.mpCopyBtn{background:rgba(0,198,255,.1);border:1px solid rgba(0,198,255,.22);color:#00c6ff;padding:.3rem .85rem;border-radius:6px;cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;font-size:.78rem;margin-top:.4rem;transition:all .2s;}',
    '.mpCopyBtn:hover{background:rgba(0,198,255,.2);}',
    '/* PLAYER CARDS */',
    '.mpCards{display:grid;gap:.5rem;margin-bottom:.85rem;}',
    '.mpCards.c2{grid-template-columns:1fr 1fr;}',
    '.mpCards.c4{grid-template-columns:1fr 1fr;}',
    '.mpCards.c8{grid-template-columns:repeat(4,1fr);}',
    '.mpCard{padding:.65rem .4rem;border-radius:10px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.04);text-align:center;transition:all .3s;}',
    '.mpCard.cMe{border-color:rgba(0,198,255,.4);background:rgba(0,114,255,.07);}',
    '.mpCard.cOpp{border-color:rgba(255,65,108,.3);background:rgba(255,65,108,.05);}',
    '.mpCard.cTA{border-color:rgba(0,198,255,.35);background:rgba(0,114,255,.06);}',
    '.mpCard.cTB{border-color:rgba(255,65,108,.3);background:rgba(255,65,108,.05);}',
    '.mpCard.cReady{border-color:#00e676;box-shadow:0 0 10px rgba(0,230,118,.2);}',
    '.mpCard.cEmpty{opacity:.38;}',
    '.mpCardIcon{font-size:1.3rem;margin-bottom:.2rem;}',
    '.mpCardName{font-family:Orbitron,sans-serif;font-size:.62rem;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.mpCardBadge{display:inline-block;font-size:.56rem;padding:.1rem .38rem;border-radius:5px;margin-top:.22rem;font-family:Rajdhani,sans-serif;font-weight:700;letter-spacing:.8px;}',
    '.bHost{background:rgba(0,114,255,.28);color:#00c6ff;}',
    '.bGuest{background:rgba(255,65,108,.2);color:#ff7096;}',
    '.bReady{background:rgba(0,230,118,.18);color:#00e676;}',
    '.bWait{background:rgba(255,255,255,.07);color:rgba(255,255,255,.35);}',
    '.bTA{background:rgba(0,114,255,.22);color:#00c6ff;}',
    '.bTB{background:rgba(255,65,108,.2);color:#ff7096;}',
    '.bSpec{background:rgba(255,215,0,.14);color:#ffd700;}',
    '/* GAME SELECT */',
    '.mpGameGrid{display:grid;grid-template-columns:1fr 1fr;gap:.55rem;margin-bottom:.85rem;}',
    '.mpGameBtn{padding:.65rem .3rem;border-radius:9px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.04);cursor:pointer;transition:all .2s;font-family:Rajdhani,sans-serif;font-size:.82rem;font-weight:700;color:rgba(255,255,255,.6);}',
    '.mpGameBtn:hover{border-color:#0072ff;background:rgba(0,114,255,.1);color:#fff;transform:translateY(-1px);}',
    '.mpGameBtn.sel{border-color:#00e676;background:rgba(0,230,118,.09);color:#00e676;}',
    '/* CHAT */',
    '.mpChat{background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.07);border-radius:10px;margin-top:.85rem;overflow:hidden;}',
    '.mpChatMsgs{height:75px;overflow-y:auto;padding:.45rem .7rem;display:flex;flex-direction:column;gap:.22rem;scrollbar-width:thin;scrollbar-color:rgba(0,114,255,.3) transparent;}',
    '.mpChatMsg{font-size:.76rem;font-family:Rajdhani,sans-serif;line-height:1.4;}',
    '.mpChatMsg .cn{font-weight:700;margin-right:.28rem;}',
    '.mpChatMsg.msgMe .cn{color:#00c6ff;}.mpChatMsg.msgOpp .cn{color:#ff7096;}.mpChatMsg.msgSpec .cn{color:#ffd700;}',
    '.mpEmojiRow{display:flex;gap:.22rem;padding:.3rem .45rem;flex-wrap:wrap;}',
    '.mpEmojiBtn{background:none;border:1px solid rgba(255,255,255,.07);border-radius:5px;cursor:pointer;font-size:.9rem;padding:.15rem .28rem;transition:transform .15s;}',
    '.mpEmojiBtn:hover{transform:scale(1.3);}',
    '.mpChatRow{display:flex;gap:.35rem;padding:.35rem .45rem;border-top:1px solid rgba(255,255,255,.05);}',
    '.mpChatIn{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:6px;padding:.35rem .6rem;color:#fff;font-family:Rajdhani,sans-serif;font-size:.8rem;outline:none;}',
    '.mpChatIn:focus{border-color:#0072ff;}',
    '.mpSendBtn{background:rgba(0,114,255,.2);border:1px solid rgba(0,114,255,.3);color:#00c6ff;padding:.35rem .65rem;border-radius:6px;cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;font-size:.78rem;}',
    '/* PiP */',
    '#mpPiPs{position:fixed;top:78px;right:14px;z-index:7600;display:none;flex-direction:column;gap:7px;}',
    '#mpPiPs.show{display:flex;}',
    '.mpPiP{border-radius:11px;overflow:hidden;box-shadow:0 5px 20px rgba(0,0,0,.7),0 0 0 1px rgba(0,198,255,.25);width:175px;cursor:move;user-select:none;}',
    '.mpPiPHead{background:linear-gradient(90deg,#0a1520,#162030);padding:.28rem .55rem;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(0,198,255,.14);}',
    '.mpPiPName{font-family:Orbitron,sans-serif;font-size:.55rem;font-weight:700;color:#00c6ff;max-width:95px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.mpPiPPts{font-family:Orbitron,sans-serif;font-size:.57rem;font-weight:700;color:#ff7096;}',
    '.mpPiPCanvas{width:175px;height:125px;background:#080e18;display:block;}',
    '.mpPiPTB .mpPiPName{color:#ff7096;}.mpPiPTB .mpPiPHead{background:linear-gradient(90deg,#150a10,#200812);}',
    '/* SCOREBOARD */',
    '#mpSB{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:7600;display:none;background:rgba(5,8,14,.88);backdrop-filter:blur(14px);border:1px solid rgba(0,198,255,.18);border-radius:14px;padding:.6rem 1.1rem;min-width:270px;box-shadow:0 6px 28px rgba(0,0,0,.6);}',
    '#mpSB.show{display:block;}',
    '.sb1v1{display:flex;align-items:center;justify-content:space-between;gap:.7rem;}',
    '.sbPlayer{display:flex;align-items:center;gap:.45rem;font-family:Rajdhani,sans-serif;}',
    '.sbName{font-size:.72rem;font-weight:700;color:rgba(255,255,255,.55);}',
    '.sbPts{font-family:Orbitron,sans-serif;font-size:1.1rem;font-weight:900;}',
    '.sbBlue{color:#00c6ff;text-shadow:0 0 8px rgba(0,198,255,.4);}',
    '.sbRed{color:#ff7096;text-shadow:0 0 8px rgba(255,112,150,.4);}',
    '.sbVs{font-size:.9rem;color:rgba(255,255,255,.18);}',
    '.sbBar{margin-top:.38rem;height:3px;border-radius:2px;background:rgba(255,255,255,.07);display:flex;overflow:hidden;}',
    '.sbBarB{background:#00c6ff;transition:width .4s;}',
    '.sbBarR{background:#ff7096;transition:width .4s;}',
    '.sb2v2{text-align:center;}',
    '.sbTeams{display:flex;align-items:center;justify-content:center;gap:1rem;margin-bottom:.3rem;}',
    '.sbTeam{text-align:center;}',
    '.sbTName{font-size:.62rem;color:rgba(255,255,255,.45);font-family:Rajdhani,sans-serif;letter-spacing:2px;text-transform:uppercase;}',
    '.sbTPts{font-family:Orbitron,sans-serif;font-size:1.3rem;font-weight:900;}',
    '/* RESULT */',
    '#mpResult{position:fixed;inset:0;background:rgba(0,0,0,.93);backdrop-filter:blur(20px);z-index:9200;display:none;align-items:center;justify-content:center;}',
    '#mpResult.show{display:flex;}',
    '#mpResultBox{background:linear-gradient(145deg,#0d1b2a,#1b263b);border:1px solid rgba(0,198,255,.22);border-radius:20px;padding:2rem 1.6rem;text-align:center;width:90%;max-width:440px;box-shadow:0 0 60px rgba(0,114,255,.2);animation:mpPop .45s cubic-bezier(.175,.885,.32,1.275);}',
    '@keyframes mpPop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}',
    '.resTrophy{font-size:3.2rem;animation:resTrophyFloat 2s ease-in-out infinite;}',
    '@keyframes resTrophyFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}',
    '.resTitle{font-family:Orbitron,sans-serif;font-size:1.4rem;font-weight:900;-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin:.3rem 0 .15rem;}',
    '.resSub{color:rgba(255,255,255,.45);font-size:.82rem;margin-bottom:1.1rem;}',
    '.resScores{display:flex;gap:.6rem;justify-content:center;margin-bottom:1.1rem;flex-wrap:wrap;}',
    '.resCard{flex:1;min-width:80px;padding:.75rem .5rem;border-radius:11px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.04);}',
    '.resCard.winner{border-color:#ffd700;background:rgba(255,215,0,.07);box-shadow:0 0 16px rgba(255,215,0,.16);}',
    '.resPName{font-size:.68rem;color:rgba(255,255,255,.45);margin-bottom:.22rem;font-family:Rajdhani,sans-serif;font-weight:700;letter-spacing:.8px;}',
    '.resPts{font-family:Orbitron,sans-serif;font-size:1.3rem;font-weight:900;color:#fff;}',
    '.resCard.winner .resPts{color:#ffd700;}',
    '.resBtns{display:flex;gap:.5rem;flex-wrap:wrap;}',
    '.resBtn{flex:1;min-width:90px;padding:.6rem;border-radius:9px;cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:800;font-size:.85rem;letter-spacing:.8px;text-transform:uppercase;transition:all .22s;border:none;}',
    '.resBtnAgain{background:linear-gradient(135deg,#00e676,#00b248);color:#fff;box-shadow:0 3px 12px rgba(0,230,118,.3);}',
    '.resBtnLB{background:linear-gradient(135deg,#ffd700,#ff8f00);color:#fff;}',
    '.resBtnClose{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11)!important;color:rgba(255,255,255,.6);}',
    '/* LEADERBOARD MODAL */',
    '#mpLBModal{position:fixed;inset:0;background:rgba(0,0,0,.9);backdrop-filter:blur(14px);z-index:8600;display:none;align-items:center;justify-content:center;padding:1rem;}',
    '#mpLBModal.open{display:flex;}',
    '#mpLBBox{background:linear-gradient(145deg,#0d1b2a,#1b263b);border:1px solid rgba(255,215,0,.22);border-radius:20px;width:100%;max-width:480px;max-height:88vh;overflow-y:auto;padding:1.8rem;position:relative;}',
    '.lbTitle{font-family:Orbitron,sans-serif;font-size:1.2rem;font-weight:900;background:linear-gradient(90deg,#ffd700,#ff8f00);-webkit-background-clip:text;-webkit-text-fill-color:transparent;text-align:center;margin-bottom:1rem;}',
    '.lbTabs{display:flex;gap:.35rem;margin-bottom:.9rem;flex-wrap:wrap;}',
    '.lbTab{flex:1;padding:.42rem .2rem;border-radius:7px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.04);color:rgba(255,255,255,.45);cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;font-size:.75rem;transition:all .2s;text-align:center;}',
    '.lbTab.act{background:rgba(255,215,0,.1);border-color:#ffd700;color:#ffd700;}',
    '.lbTable{width:100%;border-collapse:collapse;}',
    '.lbTable th{font-family:Rajdhani,sans-serif;font-size:.67rem;font-weight:700;color:rgba(255,255,255,.3);letter-spacing:2px;text-transform:uppercase;padding:.35rem .55rem;text-align:left;border-bottom:1px solid rgba(255,255,255,.06);}',
    '.lbTable td{padding:.45rem .55rem;font-family:Rajdhani,sans-serif;font-size:.85rem;font-weight:600;border-bottom:1px solid rgba(255,255,255,.04);}',
    '.lbTable tr:nth-child(1) td{color:#ffd700;font-weight:800;}',
    '.lbTable tr:nth-child(2) td{color:#c0c0c0;}',
    '.lbTable tr:nth-child(3) td{color:#cd7f32;}',
    '.lbRank{color:rgba(255,255,255,.3);font-family:Orbitron,sans-serif;font-size:.65rem;text-align:center;}',
    '.lbScore{color:#00e676;font-family:Orbitron,sans-serif;font-size:.85rem;font-weight:900;}',
    '.lbDate{color:rgba(255,255,255,.28);font-size:.72rem;}',
    '.lbEmpty{text-align:center;padding:1.8rem;color:rgba(255,255,255,.28);font-family:Rajdhani,sans-serif;}',
    '/* TOURNAMENT */',
    '.tCodeBox{text-align:center;padding:.85rem;background:rgba(255,215,0,.06);border:1px solid rgba(255,215,0,.2);border-radius:12px;margin-bottom:.85rem;}',
    '.tCode{font-family:Orbitron,sans-serif;font-size:2rem;font-weight:900;color:#ffd700;letter-spacing:7px;text-shadow:0 0 16px rgba(255,215,0,.4);}',
    '.tParticipants{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.85rem;}',
    '.tParticipant{padding:.25rem .65rem;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);font-family:Rajdhani,sans-serif;font-size:.8rem;font-weight:700;color:rgba(255,255,255,.65);}',
    '.tParticipant.tMe{border-color:rgba(0,198,255,.4);color:#00c6ff;}',
    '.bracketMatch{display:flex;align-items:center;gap:.45rem;padding:.45rem .65rem;border-radius:8px;border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.04);margin-bottom:.4rem;}',
    '.bMNum{font-size:.6rem;color:rgba(255,255,255,.28);font-family:Orbitron,sans-serif;min-width:18px;}',
    '.bMPlayers{flex:1;font-family:Rajdhani,sans-serif;font-size:.85rem;font-weight:700;display:flex;align-items:center;gap:.35rem;}',
    '.bMVs{color:rgba(255,255,255,.2);font-size:.68rem;}',
    '.bMWinner{font-size:.72rem;padding:.12rem .45rem;border-radius:5px;background:rgba(255,215,0,.14);color:#ffd700;font-family:Rajdhani,sans-serif;font-weight:700;}',
    '.bMPending{font-size:.68rem;color:rgba(255,255,255,.28);font-family:Rajdhani,sans-serif;}',
    '/* NOTIF */',
    '#mpNotif{position:fixed;top:70px;left:50%;transform:translateX(-50%) translateY(-16px);z-index:9700;opacity:0;transition:all .3s;pointer-events:none;white-space:nowrap;background:rgba(5,8,14,.93);border-radius:9px;padding:.5rem 1rem;font-family:Rajdhani,sans-serif;font-weight:700;font-size:.85rem;letter-spacing:.5px;border:1px solid rgba(255,255,255,.09);}',
    '#mpNotif.show{opacity:1;transform:translateX(-50%) translateY(0);}',
    '#mpNotif.ok{border-color:rgba(0,230,118,.32);color:#00e676;}',
    '#mpNotif.warn{border-color:rgba(255,215,64,.32);color:#ffd740;}',
    '#mpNotif.err{border-color:rgba(255,65,108,.32);color:#ff7096;}',
    '#mpNotif.info{border-color:rgba(0,198,255,.32);color:#00c6ff;}',
    '/* PING */',
    '#mpPingEl{position:fixed;bottom:10px;right:12px;background:rgba(5,8,14,.8);border:1px solid rgba(255,255,255,.07);border-radius:7px;padding:.2rem .5rem;font-family:Orbitron,sans-serif;font-size:.57rem;font-weight:700;color:rgba(255,255,255,.38);z-index:5000;display:none;}',
    '#mpPingEl.show{display:block;}',
    '/* SPECTATOR BANNER */',
    '#mpSpecEl{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:6000;display:none;background:rgba(255,215,0,.1);border:1px solid rgba(255,215,0,.28);border-radius:8px;padding:.38rem .9rem;font-family:Rajdhani,sans-serif;font-size:.8rem;font-weight:700;color:#ffd700;letter-spacing:.5px;white-space:nowrap;pointer-events:none;}',
    '#mpSpecEl.show{display:block;}',
    '/* LIVE BADGE */',
    '.mpLiveBadge{font-family:Orbitron,sans-serif;font-size:.48rem;background:linear-gradient(135deg,#00c6ff,#0072ff);color:#fff;padding:.09rem .38rem;border-radius:5px;margin-left:.55rem;vertical-align:middle;letter-spacing:.8px;}',
    '/* TOURN SIZE GRID */',
    '.tSizeGrid{display:flex;gap:.6rem;margin-bottom:.85rem;}',
    '.tSizeBtn{flex:1;padding:.7rem .3rem;border-radius:9px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.04);cursor:pointer;font-family:Rajdhani,sans-serif;font-weight:700;font-size:.85rem;color:rgba(255,255,255,.55);transition:all .2s;text-align:center;}',
    '.tSizeBtn.sel{border-color:#ffd700;background:rgba(255,215,0,.07);color:#ffd700;}',
    '@media(max-width:480px){.mpCards.c8{grid-template-columns:repeat(4,1fr);}.mpModeGrid{grid-template-columns:1fr 1fr;}.mpBox{padding:1.3rem;}}'
  ].join('\n');
  document.head.appendChild(s);
}

/* ── BUILD DOM ── */
function buildDOM(){
  /* nav buttons */
  var nav=document.querySelector('.nav-menu');
  if(nav){
    var w1=document.createElement('div');w1.className='nav-item-wrap';
    w1.innerHTML='<button id="mpOpenBtn" onclick="window.MP.openMain()">🌐 Multiplayer</button>';
    var w2=document.createElement('div');w2.className='nav-item-wrap';
    w2.innerHTML='<button id="lbOpenBtn" onclick="window.MP.openLB()">🏆 Rankings</button>';
    nav.insertBefore(w2,nav.firstChild);nav.insertBefore(w1,nav.firstChild);
  }

  /* main modal */
  var m=document.createElement('div');m.className='mpOverlay';m.id='mpMainModal';
  m.innerHTML='<div class="mpBox" id="mpBoxInner">'+
    '<button class="mpClose" onclick="window.MP.closeMain()">×</button>'+
    '<div class="mpTitle">🌐 MULTIPLAYER</div>'+
    '<div class="mpStatus" id="mpStatusEl"><div class="mpDotEl" id="mpDotEl"></div><span id="mpStatusTxt" style="color:rgba(255,255,255,.4)">Not connected</span></div>'+
    '<div id="mpHomePanel">'+
      '<div class="mpTabs" id="mpMainTabs">'+
        '<button class="mpTab act" onclick="switchMT(\'create\')">➕ Create</button>'+
        '<button class="mpTab" onclick="switchMT(\'join\')">🔗 Join</button>'+
        '<button class="mpTab" onclick="switchMT(\'tourn\')">🏆 Tournament</button>'+
      '</div>'+
      '<div id="mpCreateP">'+
        '<span class="mpLabel">Your Name</span><input class="mpInput" id="mpNameC" placeholder="Enter your name…" maxlength="16">'+
        '<span class="mpLabel">Game Mode</span>'+
        '<div class="mpModeGrid">'+
          '<button class="mpModeBtn sel" data-m="1v1" onclick="selMode(\'1v1\')"><span class="mpModeIcon">⚔️</span>1v1<br><small style="opacity:.45;font-size:.68rem">2 players</small></button>'+
          '<button class="mpModeBtn" data-m="2v2" onclick="selMode(\'2v2\')"><span class="mpModeIcon">👥</span>2v2<br><small style="opacity:.45;font-size:.68rem">4 players</small></button>'+
          '<button class="mpModeBtn" data-m="4v4" onclick="selMode(\'4v4\')"><span class="mpModeIcon">🏟️</span>4v4<br><small style="opacity:.45;font-size:.68rem">8 players</small></button>'+
        '</div>'+
        '<button class="mpBtn" onclick="doCreate()">🚀 Create Room</button>'+
      '</div>'+
      '<div id="mpJoinP" style="display:none">'+
        '<span class="mpLabel">Your Name</span><input class="mpInput" id="mpNameJ" placeholder="Enter your name…" maxlength="16">'+
        '<span class="mpLabel">Room Code</span><input class="mpInput" id="mpCodeJ" placeholder="XXXX" maxlength="4" style="font-size:1.3rem;font-family:Orbitron,sans-serif;letter-spacing:6px;text-transform:uppercase;text-align:center">'+
        '<div style="display:flex;gap:.5rem">'+
          '<button class="mpBtn" style="margin:0" onclick="doJoin(false)">🎮 Join as Player</button>'+
          '<button class="mpBtn gd" style="margin:0" onclick="doJoin(true)">👁 Spectate</button>'+
        '</div>'+
      '</div>'+
      '<div id="mpTournP" style="display:none">'+
        '<span class="mpLabel">Your Name</span><input class="mpInput" id="mpNameT" placeholder="Enter your name…" maxlength="16">'+
        '<div class="mpTabs" style="margin-bottom:.85rem">'+
          '<button class="mpTab act" onclick="switchTT(\'create\')">Create</button>'+
          '<button class="mpTab" onclick="switchTT(\'join\')">Join</button>'+
        '</div>'+
        '<div id="mpTCPane">'+
          '<span class="mpLabel">Players</span>'+
          '<div class="tSizeGrid">'+
            '<button class="tSizeBtn sel" data-sz="4" onclick="selTSize(4)">🏆 4 Players<br><small>2 matches</small></button>'+
            '<button class="tSizeBtn" data-sz="8" onclick="selTSize(8)">🏆 8 Players<br><small>4 matches</small></button>'+
          '</div>'+
          '<button class="mpBtn gd" onclick="doCreateTourn()">🏆 Create Tournament</button>'+
        '</div>'+
        '<div id="mpTJPane" style="display:none">'+
          '<span class="mpLabel">Tournament Code</span><input class="mpInput" id="mpTCodeIn" placeholder="XXXX" maxlength="4" style="font-size:1.3rem;font-family:Orbitron,sans-serif;letter-spacing:6px;text-transform:uppercase;text-align:center">'+
          '<button class="mpBtn gd" onclick="doJoinTourn()">🏆 Join Tournament</button>'+
        '</div>'+
      '</div>'+
    '</div>'+
    '<div id="mpLobbyPanel" style="display:none">'+
      '<div class="mpCodeBox"><div style="font-size:.65rem;color:rgba(255,255,255,.32);font-family:Rajdhani,sans-serif;letter-spacing:2px;text-transform:uppercase;margin-bottom:.18rem" id="mpCodeLbl">Room Code</div>'+
        '<div class="mpCode" id="mpCodeDisp">----</div>'+
        '<div class="mpCodeHint">Share with your friends!</div>'+
        '<button class="mpCopyBtn" onclick="doCopy()">📋 Copy Code</button></div>'+
      '<div id="mpCardGrid"></div>'+
      '<div id="mpGameSelArea" style="display:none">'+
        '<span class="mpLabel" style="margin-bottom:.6rem">Select Game</span>'+
        '<div class="mpGameGrid">'+
          '<button class="mpGameBtn" data-g="1" onclick="selGame(1)">🎈 Bubble Pop</button>'+
          '<button class="mpGameBtn" data-g="2" onclick="selGame(2)">🏎️ Pixel Racer</button>'+
          '<button class="mpGameBtn" data-g="3" onclick="selGame(3)">🥷 Ninja Runner</button>'+
          '<button class="mpGameBtn" data-g="4" onclick="selGame(4)">🎯 Pinball</button>'+
        '</div>'+
      '</div>'+
      '<button class="mpBtn gr" id="mpReadyBtn" disabled onclick="doReady()">⚡ READY TO PLAY</button>'+
      '<div class="mpChat"><div class="mpChatMsgs" id="mpChatMsgs"></div>'+
        '<div class="mpEmojiRow">'+['👍','🔥','🎮','😂','😮','💀','🏆','😤','⚡','🎯'].map(function(e){return '<button class="mpEmojiBtn" onclick="window.MP.sendChat(\''+e+'\',true)">'+e+'</button>';}).join('')+
        '</div>'+
        '<div class="mpChatRow"><input class="mpChatIn" id="mpChatIn" placeholder="Say something…" maxlength="80" onkeydown="if(event.key===\'Enter\')doChat()"><button class="mpSendBtn" onclick="doChat()">Send</button></div>'+
      '</div>'+
      '<button class="mpBtn rd" style="margin-top:.85rem" onclick="doLeave()">🚪 Leave Room</button>'+
    '</div>'+
    '<div id="mpTournPanel" style="display:none">'+
      '<div class="tCodeBox"><div style="font-size:.65rem;color:rgba(255,215,0,.5);font-family:Rajdhani,sans-serif;letter-spacing:2px;margin-bottom:.16rem">Tournament Code</div>'+
        '<div class="tCode" id="mpTCodeDisp">----</div>'+
        '<div class="mpCodeHint">Share with players!</div>'+
        '<button class="mpCopyBtn" style="border-color:rgba(255,215,0,.25);color:#ffd700" onclick="copyTCode()">📋 Copy Code</button></div>'+
      '<span class="mpLabel" id="mpTSizeLbl">Players: 0/4</span>'+
      '<div class="tParticipants" id="mpParticipants"></div>'+
      '<div id="mpBracketArea" style="display:none"><div style="font-family:Orbitron,sans-serif;font-size:.72rem;color:#ffd700;letter-spacing:2px;margin-bottom:.55rem">🏆 BRACKET</div><div id="mpBracketList"></div></div>'+
    '</div>'+
  '</div>';
  document.body.appendChild(m);

  /* PiP container */
  var pip=document.createElement('div');pip.id='mpPiPs';document.body.appendChild(pip);
  /* Scoreboard */
  var sb=document.createElement('div');sb.id='mpSB';document.body.appendChild(sb);
  /* Result */
  var res=document.createElement('div');res.id='mpResult';res.innerHTML='<div id="mpResultBox"></div>';document.body.appendChild(res);
  /* LB Modal */
  var lb=document.createElement('div');lb.className='mpOverlay';lb.id='mpLBModal';
  lb.innerHTML='<div id="mpLBBox">'+
    '<button class="mpClose" onclick="document.getElementById(\'mpLBModal\').classList.remove(\'open\')">×</button>'+
    '<div class="lbTitle">🏆 GLOBAL RANKINGS</div>'+
    '<div class="lbTabs">'+
      '<button class="lbTab act" onclick="switchLBTab(1)">🎈 Bubble</button>'+
      '<button class="lbTab" onclick="switchLBTab(2)">🏎️ Racer</button>'+
      '<button class="lbTab" onclick="switchLBTab(3)">🥷 Ninja</button>'+
      '<button class="lbTab" onclick="switchLBTab(4)">🎯 Pinball</button>'+
    '</div>'+
    '<div id="mpLBContent"></div>'+
  '</div>';
  document.body.appendChild(lb);
  /* Notif */
  var n=document.createElement('div');n.id='mpNotif';document.body.appendChild(n);
  /* Ping */
  var pg=document.createElement('div');pg.id='mpPingEl';pg.textContent='📡 --ms';document.body.appendChild(pg);
  /* Spectator */
  var sp=document.createElement('div');sp.id='mpSpecEl';sp.textContent='👁️ SPECTATING LIVE';document.body.appendChild(sp);

  /* close on backdrop */
  document.getElementById('mpMainModal').addEventListener('click',function(e){if(e.target===this)closeMain();});
  document.getElementById('mpLBModal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('open');});
}

/* ── INNER HELPERS (exposed via inline onclick) ── */
var selectedMode='1v1', selectedTSize=4, activeLBTab=1;

function switchMT(tab){
  ['create','join','tourn'].forEach(function(t){document.getElementById('mp'+t.charAt(0).toUpperCase()+t.slice(1)+'P').style.display=t===tab?'':'none';});
  document.querySelectorAll('#mpMainTabs .mpTab').forEach(function(b,i){b.classList.toggle('act',i===['create','join','tourn'].indexOf(tab));});
}
function selMode(m){
  selectedMode=m;
  document.querySelectorAll('.mpModeBtn').forEach(function(b){b.classList.toggle('sel',b.dataset.m===m);});
}
function doCreate(){
  var name=(document.getElementById('mpNameC').value||'').trim()||'Player 1';
  createRoom(name,selectedMode);
}
function doJoin(asSpec){
  var name=(document.getElementById('mpNameJ').value||'').trim()||'Player';
  var code=(document.getElementById('mpCodeJ').value||'').trim().toUpperCase();
  if(code.length!==4){notify('Enter a valid 4-letter code','err');return;}
  joinRoom(code,name,asSpec);
}
function switchTT(tab){
  document.getElementById('mpTCPane').style.display=tab==='create'?'':'none';
  document.getElementById('mpTJPane').style.display=tab==='join'?'':'none';
  document.querySelectorAll('#mpTournP .mpTab').forEach(function(b,i){b.classList.toggle('act',i===(tab==='create'?0:1));});
}
function selTSize(sz){
  selectedTSize=sz;
  document.querySelectorAll('.tSizeBtn').forEach(function(b){b.classList.toggle('sel',+b.dataset.sz===sz);});
}
function doCreateTourn(){
  var name=(document.getElementById('mpNameT').value||'').trim()||'Host';
  createTournament(name,selectedTSize);
}
function doJoinTourn(){
  var name=(document.getElementById('mpNameT').value||'').trim()||'Player';
  var code=(document.getElementById('mpTCodeIn').value||'').trim().toUpperCase();
  if(code.length!==4){notify('Enter a valid 4-letter tournament code','err');return;}
  joinTournament(code,name);
}
function doCopy(){ navigator.clipboard&&navigator.clipboard.writeText(state.roomCode).then(function(){notify('Copied!','ok');}); }
function copyTCode(){ navigator.clipboard&&navigator.clipboard.writeText(state.tournCode).then(function(){notify('Copied!','ok');}); }
function selGame(id){
  state.gameId=id;
  document.querySelectorAll('.mpGameBtn').forEach(function(b){b.classList.toggle('sel',+b.dataset.g===id);});
  wsSend('SELECT_GAME',{gameId:id});
}
function doReady(){
  if(!state.gameId){notify('Select a game first!','err');return;}
  var btn=document.getElementById('mpReadyBtn');btn.textContent='⏳ Waiting…';btn.disabled=true;
  wsSend('SELECT_GAME',{gameId:state.gameId});wsSend('READY');
  var c=document.getElementById('mpCard'+state.playerIndex);if(c){c.classList.add('cReady');var b=c.querySelector('.mpCardBadge');if(b){b.textContent='✅ READY';b.className='mpCardBadge bReady';}}
}
function doChat(){
  var inp=document.getElementById('mpChatIn');var m=(inp.value||'').trim();if(!m)return;
  addChatMsg({playerIndex:state.playerIndex,name:state.playerName,message:m,role:'player',self:true});
  sendChat(m,false);inp.value='';
}
function doLeave(){if(confirm('Leave room?')){leaveRoom();hideLobbyPanel();document.getElementById('mpPingEl').className='';}}
function switchLBTab(id){
  activeLBTab=id;
  document.querySelectorAll('.lbTab').forEach(function(b,i){b.classList.toggle('act',i+1===id);});
  renderLeaderboard(state.lbData,id);
}

/* ── LOBBY PANEL ── */
function showLobby(code,idx,mode,maxPlayers,asSpec){
  document.getElementById('mpHomePanel').style.display='none';
  document.getElementById('mpLobbyPanel').style.display='';
  document.getElementById('mpTournPanel').style.display='none';
  document.getElementById('mpCodeDisp').textContent=code;
  document.getElementById('mpCodeLbl').textContent=mode==='1v1'?'Room Code':mode.toUpperCase()+' Room Code';
  document.getElementById('mpOpenBtn').classList.add('on');
  buildCards(maxPlayers||2,idx,mode||'1v1');
  if(idx===0)document.getElementById('mpGameSelArea').style.display='';
  if(asSpec){document.getElementById('mpReadyBtn').style.display='none';}
  if(asSpec)document.getElementById('mpSpecEl').classList.add('show');
}
function hideLobbyPanel(){
  document.getElementById('mpHomePanel').style.display='';
  document.getElementById('mpLobbyPanel').style.display='none';
  document.getElementById('mpTournPanel').style.display='none';
  document.getElementById('mpOpenBtn').classList.remove('on');
  document.getElementById('mpSpecEl').classList.remove('show');
}

function buildCards(max,myIdx,mode){
  var g=document.getElementById('mpCardGrid');g.innerHTML='';
  var cls=max<=2?'c2':max<=4?'c4':'c8';
  g.className='mpCards '+cls;
  for(var i=0;i<max;i++){
    var isMe=i===myIdx;
    var half=max/2;
    var cardCls='mpCard '+(isMe?'cMe':(mode!=='1v1'?(i<half?'cTA':'cTB'):'cOpp'))+(i>0&&!isMe?' cEmpty':'');
    var badgeCls=isMe&&i===0?'bHost':isMe?'bGuest':mode!=='1v1'?(i<half?'bTA':'bTB'):'bWait';
    var badgeTxt=isMe&&i===0?'HOST':isMe?'YOU':mode!=='1v1'?(i<half?'TEAM A':'TEAM B'):'...';
    var icon=isMe?'🎮':i===0?'👑':'⏳';
    var div=document.createElement('div');
    div.className=cardCls;div.id='mpCard'+i;
    div.innerHTML='<div class="mpCardIcon">'+icon+'</div><div class="mpCardName" id="mpCN'+i+'">'+(isMe?state.playerName:'Waiting…')+'</div><span class="mpCardBadge '+badgeCls+'" id="mpCB'+i+'">'+badgeTxt+'</span>';
    g.appendChild(div);
  }
}

function onPlayerJoined(name,idx,ri){
  state.roomInfo=ri;
  var c=document.getElementById('mpCard'+idx);if(!c)return;
  c.classList.remove('cEmpty','cOpp');
  var half=(ri.maxPlayers||2)/2;
  c.classList.add(ri.mode!=='1v1'?(idx<half?'cTA':'cTB'):'cOpp');
  var cn=document.getElementById('mpCN'+idx);if(cn)cn.textContent=name;
  var cb=document.getElementById('mpCB'+idx);if(cb){cb.textContent=ri.mode!=='1v1'?(idx<half?'TEAM A':'TEAM B'):'JOINED';cb.className='mpCardBadge '+(ri.mode!=='1v1'?(idx<half?'bTA':'bTB'):'bGuest');}
  c.querySelector('.mpCardIcon').textContent='👾';
  if(ri.playerCount>=2)document.getElementById('mpReadyBtn').disabled=false;
}

function onPlayerReady(idx){
  var c=document.getElementById('mpCard'+idx);if(!c)return;
  c.classList.add('cReady');
  var cb=document.getElementById('mpCB'+idx);if(cb){cb.textContent='✅ READY';cb.className='mpCardBadge bReady';}
}

function onGameSelected(gid){
  document.querySelectorAll('.mpGameBtn').forEach(function(b){b.classList.toggle('sel',+b.dataset.g===gid);});
  document.getElementById('mpReadyBtn').disabled=false;
  notify('Host selected a game — click Ready!','info');
}

/* ── GAME START ── */
function onGameStart(gameId,mode){
  closeMain();
  if(state.asSpectator)document.getElementById('mpSpecEl').classList.add('show');
  setTimeout(function(){
    if(!state.asSpectator&&typeof openGame==='function')openGame(gameId);
    buildPiPs(mode);
    buildScoreboard(mode);
  },350);
}

/* ── PiP ── */
function buildPiPs(mode){
  var container=document.getElementById('mpPiPs');container.innerHTML='';
  var ri=state.roomInfo;var players=ri&&ri.players||[];
  var toShow=players.filter(function(p){return p.index!==state.playerIndex||state.asSpectator;});
  if(toShow.length===0){return;}
  toShow.forEach(function(p){
    var isB=mode!=='1v1'&&p.index>=(ri.maxPlayers/2);
    var w=document.createElement('div');
    w.className='mpPiP'+(isB?' mpPiPTB':'');w.id='mpPiP'+p.index;
    w.innerHTML='<div class="mpPiPHead"><span class="mpPiPName">'+(isB?'🔴 ':'🔵 ')+p.name+'</span><span class="mpPiPPts" id="mpPiPPts'+p.index+'">0 pts</span></div><canvas class="mpPiPCanvas" id="mpPiPC'+p.index+'" width="160" height="120"></canvas>';
    container.appendChild(w);
    makeDraggable(w);
  });
  container.classList.add('show');
}

function renderPiPFrame(idx,dataUrl){
  var canvas=document.getElementById('mpPiPC'+idx);if(!canvas)return;
  var img=new Image();img.onload=function(){canvas.getContext('2d').drawImage(img,0,0,160,120);};img.src=dataUrl;
}

/* ── SCOREBOARD ── */
function buildScoreboard(mode){
  var sb=document.getElementById('mpSB');if(!sb)return;
  var ri=state.roomInfo;var players=ri&&ri.players||[];
  if(mode==='2v2'||mode==='4v4'){
    var tA=players.filter(function(p){return p.index<(ri.maxPlayers/2);}).map(function(p){return p.name;}).join(' + ')||'Team A';
    var tB=players.filter(function(p){return p.index>=(ri.maxPlayers/2);}).map(function(p){return p.name;}).join(' + ')||'Team B';
    sb.innerHTML='<div class="sb2v2"><div class="sbTeams"><div class="sbTeam"><div class="sbTName" style="color:#00c6ff">TEAM A</div><div class="sbTPts sbBlue" id="sbTA">0</div><div style="font-size:.6rem;color:rgba(255,255,255,.28)">'+tA+'</div></div><div style="font-size:1.2rem;color:rgba(255,255,255,.15)">⚡</div><div class="sbTeam"><div class="sbTName" style="color:#ff7096">TEAM B</div><div class="sbTPts sbRed" id="sbTB">0</div><div style="font-size:.6rem;color:rgba(255,255,255,.28)">'+tB+'</div></div></div><div class="sbBar"><div class="sbBarB" id="sbBarB" style="width:50%"></div><div class="sbBarR" id="sbBarR" style="width:50%"></div></div></div>';
  } else {
    var me=players.find(function(p){return p.index===state.playerIndex;});
    var opp=players.find(function(p){return p.index!==state.playerIndex;});
    var myName=(me&&me.name)||state.playerName;var oppName=(opp&&opp.name)||'Opponent';
    sb.innerHTML='<div class="sb1v1"><div class="sbPlayer"><div style="font-size:1rem">🎮</div><div><div class="sbName">'+myName+'</div><div class="sbPts sbBlue" id="sbMyPts">0</div></div></div><div class="sbVs">⚡</div><div class="sbPlayer" style="flex-direction:row-reverse"><div style="font-size:1rem">👾</div><div style="text-align:right"><div class="sbName">'+oppName+'</div><div class="sbPts sbRed" id="sbOppPts">0</div></div></div></div><div class="sbBar"><div class="sbBarB" id="sbBarB" style="width:50%"></div><div class="sbBarR" id="sbBarR" style="width:50%"></div></div>';
  }
  sb.classList.add('show');
}

function updateScoreDisplay(scores,ts,updatedIdx){
  if(!scores)return;
  var mode=state.mode;
  if(mode==='2v2'||mode==='4v4'){
    var ta=document.getElementById('sbTA');if(ta)ta.textContent=ts&&ts.A||0;
    var tb=document.getElementById('sbTB');if(tb)tb.textContent=ts&&ts.B||0;
    var total=(ts&&ts.A||0)+(ts&&ts.B||0)||1;
    var bb=document.getElementById('sbBarB');if(bb)bb.style.width=((ts&&ts.A||0)/total*100)+'%';
    var br=document.getElementById('sbBarR');if(br)br.style.width=((ts&&ts.B||0)/total*100)+'%';
  } else {
    var myS=scores[state.playerIndex]||0;
    var oppI=state.playerIndex===0?1:0;var oppS=scores[oppI]||0;
    var mEl=document.getElementById('sbMyPts');if(mEl)mEl.textContent=myS;
    var oEl=document.getElementById('sbOppPts');if(oEl)oEl.textContent=oppS;
    var tot=myS+oppS||1;
    var bb2=document.getElementById('sbBarB');if(bb2)bb2.style.width=(myS/tot*100)+'%';
    var br2=document.getElementById('sbBarR');if(br2)br2.style.width=(oppS/tot*100)+'%';
  }
  if(scores)scores.forEach(function(s,i){var el=document.getElementById('mpPiPPts'+i);if(el)el.textContent=s+' pts';});
}

function hideGameUI(){
  document.getElementById('mpPiPs').classList.remove('show');
  document.getElementById('mpSB').classList.remove('show');
  document.getElementById('mpSpecEl').classList.remove('show');
  document.getElementById('mpPingEl').className='';
  var b=document.getElementById('mpLiveBadgeEl');if(b)b.remove();
}

/* ── MATCH RESULT ── */
function showResult(data){
  var box=document.getElementById('mpResultBox');if(!box)return;
  var mode=data.mode||state.mode;var myIdx=state.playerIndex;var isSpec=state.asSpectator;
  var iWon=false,isDraw=false;
  if(mode==='2v2'||mode==='4v4'){
    var myTeam=myIdx<(state.roomInfo&&state.roomInfo.maxPlayers||2)/2?'A':'B';
    iWon=!isSpec&&data.winner===myTeam;isDraw=data.winner==='DRAW';
  } else {
    iWon=!isSpec&&data.winner===myIdx;isDraw=data.winner===-1;
  }
  var trophy=isDraw?'🤝':iWon?'🏆':'💀';
  var title=isDraw?'DRAW!':iWon?'YOU WIN!':isSpec?String(data.winnerName||'')+'WINS!':'YOU LOSE';
  var grad=isDraw?'linear-gradient(90deg,#00c6ff,#0072ff)':iWon?'linear-gradient(90deg,#ffd700,#ff8f00)':'linear-gradient(90deg,#ff7096,#ff416c)';
  var sub=isSpec?'Match complete!':isDraw?'Perfectly matched!':iWon?'Brilliant performance! 🎉':'Better luck next time!';
  var players=data.players||[];
  var scoreCards='';
  if(mode==='2v2'||mode==='4v4'){
    var ts=data.teamScores||{A:0,B:0};
    scoreCards='<div class="resCard'+(data.winner==='A'?' winner':'')+'"><div class="resPName" style="color:#00c6ff">TEAM A</div><div class="resPts">'+ts.A+'</div></div>'+
      '<div class="resCard'+(data.winner==='B'?' winner':'')+'"><div class="resPName" style="color:#ff7096">TEAM B</div><div class="resPts">'+ts.B+'</div></div>';
  } else {
    scoreCards=players.map(function(p,i){return '<div class="resCard'+(data.winner===i?' winner':'')+'"><div class="resPName">'+p.name+'</div><div class="resPts">'+(data.scores&&data.scores[i]||0)+'</div></div>';}).join('');
  }
  box.innerHTML='<div class="resTrophy">'+trophy+'</div>'+
    '<div class="resTitle" style="background:'+grad+';-webkit-background-clip:text;-webkit-text-fill-color:transparent">'+title+'</div>'+
    '<div class="resSub">'+sub+'</div>'+
    '<div class="resScores">'+scoreCards+'</div>'+
    '<div class="resBtns">'+
      '<button class="resBtn resBtnAgain" onclick="mpPlayAgain()">🔁 Play Again</button>'+
      '<button class="resBtn resBtnLB" onclick="window.MP.openLB()">🏆 Rankings</button>'+
      '<button class="resBtn resBtnClose" onclick="document.getElementById(\'mpResult\').classList.remove(\'show\')">✕</button>'+
    '</div>';
  document.getElementById('mpResult').classList.add('show');
  if(iWon)doConfetti();
}

function mpPlayAgain(){
  document.getElementById('mpResult').classList.remove('show');
  openMain();
  var btn=document.getElementById('mpReadyBtn');if(btn){btn.textContent='⚡ READY TO PLAY';btn.disabled=false;btn.style.display='';}
  for(var i=0;i<8;i++){var c=document.getElementById('mpCard'+i);if(!c)break;c.classList.remove('cReady');var b=c.querySelector('.mpCardBadge');if(b){b.textContent=i===state.playerIndex?(i===0?'HOST':'YOU'):'JOINED';b.className='mpCardBadge '+(i===state.playerIndex?(i===0?'bHost':'bGuest'):'bGuest');}}
}
window.mpPlayAgain=mpPlayAgain;

/* ── TOURNAMENT UI ── */
function showTournamentLobby(code,ti){
  document.getElementById('mpHomePanel').style.display='none';
  document.getElementById('mpLobbyPanel').style.display='none';
  document.getElementById('mpTournPanel').style.display='';
  document.getElementById('mpTCodeDisp').textContent=code;
  updateTournamentLobby(ti);
}
function updateTournamentLobby(ti,joinedName){
  if(!ti)return;
  document.getElementById('mpTSizeLbl').textContent='Players: '+ti.participants.length+'/'+ti.size;
  var pp=document.getElementById('mpParticipants');pp.innerHTML='';
  ti.participants.forEach(function(p){
    var sp=document.createElement('span');sp.className='tParticipant'+(p.name===state.playerName?' tMe':'');
    sp.textContent=(p.name===state.playerName?'🎮 ':'')+p.name;pp.appendChild(sp);
  });
}
function onTournamentStarted(ti){
  document.getElementById('mpBracketArea').style.display='';
  renderBracket(ti&&ti.bracket||[]);
  notify('Tournament started! 🏆','ok');
}
function renderBracket(bracket){
  var list=document.getElementById('mpBracketList');if(!list)return;list.innerHTML='';
  bracket.forEach(function(m,i){
    var div=document.createElement('div');div.className='bracketMatch';
    var p1color=m.p1===state.playerName?'#00c6ff':'rgba(255,255,255,.75)';
    var p2color=m.p2===state.playerName?'#00c6ff':'rgba(255,255,255,.75)';
    div.innerHTML='<span class="bMNum">M'+(i+1)+'</span><span class="bMPlayers"><span style="color:'+p1color+'">'+m.p1+'</span><span class="bMVs">vs</span><span style="color:'+p2color+'">'+m.p2+'</span></span>'+(m.winner?'<span class="bMWinner">🏆 '+m.winner+'</span>':'<span class="bMPending">Upcoming</span>');
    list.appendChild(div);
  });
}
function onTournamentMatchStart(msg){
  document.getElementById('mpTournPanel').style.display='none';
  showLobby(msg.roomCode,msg.playerIndex,'1v1',2,!msg.isPlayer);
  document.getElementById('mpCodeLbl').textContent='Tournament Match';
  if(msg.isPlayer&&msg.playerIndex===0){selGame(1);doReady();}
  notify(msg.isPlayer?'Your match! ⚔️ vs '+(msg.playerIndex===0?msg.p2:msg.p1):'👁 Watching: '+msg.p1+' vs '+msg.p2,msg.isPlayer?'ok':'info');
}
function onTournamentMatchResult(winner,matchIdx,ti){
  if(ti&&ti.bracket)renderBracket(ti.bracket);
  updateTournamentLobby(ti);
}
function onTournamentOver(champion,ti){
  var box=document.getElementById('mpResultBox');if(!box)return;
  var isChamp=champion===state.playerName;
  box.innerHTML='<div class="resTrophy">'+(isChamp?'👑':'🏆')+'</div>'+
    '<div class="resTitle" style="background:linear-gradient(90deg,#ffd700,#ff8f00);-webkit-background-clip:text;-webkit-text-fill-color:transparent">'+(isChamp?'CHAMPION!':'TOURNAMENT OVER')+'</div>'+
    '<div class="resSub">'+(isChamp?'You won the entire tournament! 🎉':'Champion: '+champion)+'</div>'+
    '<div class="resBtns"><button class="resBtn resBtnLB" onclick="window.MP.openLB()">🏆 Rankings</button><button class="resBtn resBtnClose" onclick="document.getElementById(\'mpResult\').classList.remove(\'show\')">✕</button></div>';
  document.getElementById('mpResult').classList.add('show');
  if(isChamp)doConfetti();
}

/* ── LEADERBOARD ── */
function renderLeaderboard(lb,tab){
  var content=document.getElementById('mpLBContent');if(!content)return;
  var names={1:'🎈 Bubble Pop',2:'🏎️ Pixel Racer',3:'🥷 Ninja Runner',4:'🎯 Pinball'};
  var data=(lb&&lb[tab])||[];
  if(!data.length){content.innerHTML='<div class="lbEmpty">No scores yet for '+names[tab]+'!<br>Be the first! 🎮</div>';return;}
  var medals=['🥇','🥈','🥉'];
  var rows=data.map(function(e,i){
    var isMine=e.name===state.playerName;
    var nc=isMine?'#00c6ff':'rgba(255,255,255,.7)';
    var nw=isMine?'800':'600';
    return '<tr><td class="lbRank">'+(medals[i]||i+1)+'</td>'+
      '<td style="color:'+nc+';font-weight:'+nw+'">'+(isMine?'⭐ ':'')+e.name+'</td>'+
      '<td class="lbScore">'+e.score+'</td>'+
      '<td class="lbDate">'+e.date+'</td></tr>';
  }).join('');
  content.innerHTML='<table class="lbTable"><thead><tr><th>#</th><th>Player</th><th>Score</th><th>Date</th></tr></thead><tbody>'+rows+'</tbody></table>';
}

/* ── CHAT ── */
function addChatMsg(data){
  var msgs=document.getElementById('mpChatMsgs');if(!msgs)return;
  var isSelf=data.playerIndex===state.playerIndex;var isSpec=data.role==='spectator';
  var div=document.createElement('div');
  div.className='mpChatMsg '+(isSelf?'msgMe':isSpec?'msgSpec':'msgOpp');
  div.innerHTML='<span class="cn">'+data.name+':</span>'+data.message;
  msgs.appendChild(div);msgs.scrollTop=msgs.scrollHeight;
  if(data.emoji&&state.inGame)floatEmoji(data.message,isSelf);
}
function floatEmoji(emoji,isSelf){
  var el=document.createElement('div');el.textContent=emoji;
  el.style.cssText='position:fixed;font-size:2rem;z-index:9999;pointer-events:none;'+(isSelf?'left:24px':'right:24px')+';bottom:120px;animation:efloat 1.8s ease-out forwards;';
  var s=document.createElement('style');s.textContent='@keyframes efloat{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-100px);opacity:0}}';
  document.head.appendChild(s);document.body.appendChild(el);setTimeout(function(){el.remove();},2000);
}

/* ── HELPERS ── */
function makeDraggable(el){
  var ox,oy,d=false;
  var hd=el.querySelector('.mpPiPHead');if(!hd)return;
  hd.addEventListener('mousedown',function(e){d=true;ox=e.clientX-el.offsetLeft;oy=e.clientY-el.offsetTop;e.preventDefault();});
  document.addEventListener('mousemove',function(e){if(!d)return;el.style.position='fixed';el.style.right='auto';el.style.left=Math.max(0,Math.min(window.innerWidth-el.offsetWidth,e.clientX-ox))+'px';el.style.top=Math.max(0,Math.min(window.innerHeight-el.offsetHeight,e.clientY-oy))+'px';});
  document.addEventListener('mouseup',function(){d=false;});
}

function doConfetti(){
  var colors=['#ffd700','#ff416c','#00e676','#00c6ff','#f093fb'];
  for(var i=0;i<65;i++){
    var el=document.createElement('div');
    var c=colors[i%colors.length];
    el.style.cssText='position:fixed;top:'+(Math.random()*20-10)+'%;left:'+(Math.random()*100)+'%;width:'+(5+Math.random()*8)+'px;height:'+(5+Math.random()*8)+'px;background:'+c+';border-radius:'+(Math.random()>.5?'50%':'2px')+';z-index:9998;pointer-events:none;animation:cf '+(1.5+Math.random()*2)+'s ease-out '+(Math.random()*.4)+'s forwards;';
    document.body.appendChild(el);setTimeout(function(){el.remove();},4000);
  }
  var s=document.createElement('style');s.textContent='@keyframes cf{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(100vh) rotate(720deg);opacity:0}}';document.head.appendChild(s);
}

var notifTimer;
function notify(txt,type){
  var el=document.getElementById('mpNotif');if(!el)return;
  el.textContent=txt;el.className='show '+(type||'info');
  clearTimeout(notifTimer);notifTimer=setTimeout(function(){el.className='';},3600);
}

function setStatus(txt,type){
  var dot=document.getElementById('mpDotEl'),t=document.getElementById('mpStatusTxt');if(!dot||!t)return;
  var c={ok:'#00e676',warn:'#ffd740',err:'#ff416c'};
  dot.style.background=c[type]||'#555';dot.style.boxShadow='0 0 5px '+(c[type]||'#555');
  t.textContent=txt;t.style.color=c[type]||'rgba(255,255,255,.4)';
}

function updatePing(ms){
  var el=document.getElementById('mpPingEl');if(!el||!state.active)return;
  el.textContent='📡 '+ms+'ms';el.className='show';
  el.style.color=ms<80?'#00e676':ms<200?'#ffd740':'#ff7096';
}

function openMain(){document.getElementById('mpMainModal').classList.add('open');}
function closeMain(){document.getElementById('mpMainModal').classList.remove('open');}
function openLB(){requestLeaderboard();document.getElementById('mpLBModal').classList.add('open');}

/* ── SCORE HOOK (called from app.js) ── */
function hookScoreEl(){
  if(!state.active)return;
  var scoreEl=document.getElementById('currentScore');
  if(!scoreEl)return;
  if(window._mpObs)window._mpObs.disconnect();
  window._mpObs=new MutationObserver(function(){
    var s=parseInt(scoreEl.textContent)||0;sendScore(s);
    updateScoreDisplay(null,null,null);
    var sb=document.getElementById('sbMyPts');if(sb)sb.textContent=s;
    var ts=state.teamScores;if(ts){var half=state.roomInfo&&state.roomInfo.maxPlayers/2||1;if(state.playerIndex<half)ts.A=s;else ts.B=s;}
    updateScoreDisplay(state.scores,state.teamScores,state.playerIndex);
  });
  window._mpObs.observe(scoreEl,{childList:true,characterData:true,subtree:true});
  clearInterval(window._mpFrameInterval);
  var canvas=document.getElementById('gameCanvas');
  window._mpFrameInterval=setInterval(function(){if(state.inGame&&canvas)sendFrame(canvas);},250);
  var old=document.getElementById('mpLiveBadgeEl');if(old)old.remove();
  var badge=document.createElement('span');badge.id='mpLiveBadgeEl';badge.className='mpLiveBadge';badge.textContent='🌐 LIVE';
  var title=document.getElementById('modalTitle');if(title)title.appendChild(badge);
}

function unhookScore(){
  if(window._mpObs)window._mpObs.disconnect();
  clearInterval(window._mpFrameInterval);
  var b=document.getElementById('mpLiveBadgeEl');if(b)b.remove();
  var fs=parseInt((document.getElementById('currentScore')||{}).textContent)||0;
  if(state.active&&state.inGame)sendGameOver(fs);
}

/* ── EXPOSE ── */
window.MP={
  createRoom:createRoom,joinRoom:joinRoom,doReady:doReady,
  sendScore:sendScore,sendFrame:sendFrame,sendGameOver:sendGameOver,
  sendChat:sendChat,createTournament:createTournament,joinTournament:joinTournament,
  requestLeaderboard:requestLeaderboard,leaveRoom:leaveRoom,
  openMain:openMain,closeMain:closeMain,openLB:openLB,
  hookScore:hookScoreEl,unhookScore:unhookScore,
  get state(){return state;}
};

/* expose inline helpers */
window.switchMT=switchMT;window.selMode=selMode;window.doCreate=doCreate;
window.doJoin=doJoin;window.switchTT=switchTT;window.selTSize=selTSize;
window.doCreateTourn=doCreateTourn;window.doJoinTourn=doJoinTourn;
window.doCopy=doCopy;window.copyTCode=copyTCode;window.selGame=selGame;
window.doReady=doReady;window.doChat=doChat;window.doLeave=doLeave;
window.switchLBTab=switchLBTab;

/* ── INIT ── */
function init(){injectStyles();buildDOM();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();

})();
