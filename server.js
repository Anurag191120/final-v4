/**
 * ANURAG GAMING ZONE — Server v4.0
 * 1v1, 2v2, 4v4, Tournament, Spectator, Global Leaderboard
 */
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 8080;
const LB_FILE = path.join(__dirname, 'leaderboard.json');

/* ── LEADERBOARD ── */
let lb = {1:[],2:[],3:[],4:[]};
try { if(fs.existsSync(LB_FILE)) lb = JSON.parse(fs.readFileSync(LB_FILE,'utf8')); } catch(e){}
function saveLB(){ try{ fs.writeFileSync(LB_FILE,JSON.stringify(lb)); }catch(e){} }
function addScore(gid,name,score){
  if(!lb[gid]) lb[gid]=[];
  lb[gid].push({name:String(name).slice(0,20),score:Number(score),date:new Date().toLocaleDateString()});
  lb[gid].sort((a,b)=>b.score-a.score);
  lb[gid]=lb[gid].slice(0,50);
  saveLB();
}

/* ── HTTP ── */
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css',
  '.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'};

const server = http.createServer((req,res)=>{
  if(req.url==='/health'){res.writeHead(200);res.end('OK');return;}
  if(req.url==='/api/leaderboard'){
    res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});
    res.end(JSON.stringify(lb));return;
  }
  let fp=path.join(__dirname,req.url==='/'?'index.html':req.url.split('?')[0]);
  fs.readFile(fp,(err,data)=>{
    if(err){
      fs.readFile(path.join(__dirname,'index.html'),(e2,d2)=>{
        if(e2){res.writeHead(404);res.end('Not Found');return;}
        res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-cache'});res.end(d2);
      });return;
    }
    const ext=path.extname(fp).toLowerCase();
    res.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream','Cache-Control':'no-cache','Access-Control-Allow-Origin':'*'});
    res.end(data);
  });
});

/* ── WEBSOCKET ── */
const wss = new WebSocketServer({server});
const rooms = new Map();    // code -> room
const clients = new Map();  // ws -> clientData
const tournaments = new Map(); // code -> tournament

function genCode(map){
  const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s='';for(let i=0;i<4;i++)s+=c[Math.floor(Math.random()*c.length)];
  return map.has(s)?genCode(map):s;
}
function send(ws,type,p={}){ if(ws&&ws.readyState===1) ws.send(JSON.stringify({type,...p})); }
function broadcast(room,type,p={},skip=null){
  if(!room)return;
  [...(room.players||[]),...(room.spectators||[])].forEach(w=>{if(w!==skip)send(w,type,p);});
}
function getClient(ws){ return clients.get(ws)||{}; }

function roomInfo(code){
  const r=rooms.get(code);if(!r)return null;
  return {
    code,mode:r.mode,maxPlayers:r.maxPlayers,
    playerCount:r.players.length,spectatorCount:r.spectators.length,
    players:r.players.map((w,i)=>{const c=getClient(w);return{index:i,name:c.name||`P${i+1}`,team:r.mode==='2v2'||r.mode==='4v4'?(i<r.maxPlayers/2?'A':'B'):null};}),
    gameId:r.gameId,started:r.started,ready:r.ready,scores:r.scores,teamScores:r.teamScores
  };
}
function tournInfo(code){
  const t=tournaments.get(code);if(!t)return null;
  return {code,size:t.size,started:t.started,participants:t.participants.map(p=>({name:p.name})),bracket:t.bracket,round:t.round};
}
function shuffled(arr){return [...arr].sort(()=>Math.random()-0.5);}
function makeBracket(participants){
  const sh=shuffled(participants);const matches=[];
  for(let i=0;i<sh.length;i+=2)if(sh[i+1])matches.push({p1:sh[i].name,p1ws:sh[i].ws,p2:sh[i+1].name,p2ws:sh[i+1].ws,winner:null,scores:[0,0],roomCode:null});
  return matches;
}

wss.on('connection',(ws,req)=>{
  clients.set(ws,{roomCode:null,playerIndex:-1,name:'Player',role:'player',tournCode:null});
  console.log(`[+] Online:${wss.clients.size}`);

  ws.on('message',raw=>{
    let msg;try{msg=JSON.parse(raw);}catch{return;}
    const cd=clients.get(ws);

    switch(msg.type){

      case 'CREATE_ROOM':{
        const mode=(['1v1','2v2','4v4'].includes(msg.mode)?msg.mode:'1v1');
        const max=mode==='4v4'?8:mode==='2v2'?4:2;
        const code=genCode(rooms);
        rooms.set(code,{code,mode,maxPlayers:max,players:[ws],spectators:[],scores:[0],ready:[false],teamScores:{A:0,B:0},gameId:null,started:false,finishedCount:0,tournCode:null});
        Object.assign(cd,{roomCode:code,playerIndex:0,name:(msg.name||'Player 1').slice(0,20),role:'player'});
        send(ws,'ROOM_CREATED',{roomCode:code,playerIndex:0,mode,maxPlayers:max,roomInfo:roomInfo(code)});
        console.log(`[Room] ${code} created (${mode}) by ${cd.name}`);
        break;
      }

      case 'JOIN_ROOM':{
        const code=(msg.roomCode||'').toUpperCase().trim();
        const r=rooms.get(code);
        if(!r){send(ws,'ERROR',{message:'Room not found! Check the code.'});return;}
        if(r.started){send(ws,'ERROR',{message:'Game already started!'});return;}
        if(msg.asSpectator||r.players.length>=r.maxPlayers){
          r.spectators.push(ws);
          Object.assign(cd,{roomCode:code,playerIndex:-1,name:(msg.name||'Spectator').slice(0,20),role:'spectator'});
          send(ws,'ROOM_JOINED',{roomCode:code,playerIndex:-1,asSpectator:true,mode:r.mode,maxPlayers:r.maxPlayers,roomInfo:roomInfo(code)});
          broadcast(r,'SPECTATOR_JOINED',{name:cd.name,spectatorCount:r.spectators.length},ws);
          console.log(`[Room] ${code} - ${cd.name} spectating`);
          return;
        }
        const idx=r.players.length;
        r.players.push(ws);r.scores.push(0);r.ready.push(false);
        Object.assign(cd,{roomCode:code,playerIndex:idx,name:(msg.name||`Player ${idx+1}`).slice(0,20),role:'player'});
        send(ws,'ROOM_JOINED',{roomCode:code,playerIndex:idx,asSpectator:false,mode:r.mode,maxPlayers:r.maxPlayers,roomInfo:roomInfo(code)});
        broadcast(r,'PLAYER_JOINED',{roomInfo:roomInfo(code),joinerName:cd.name,playerIndex:idx},ws);
        console.log(`[Room] ${code} - ${cd.name} joined (${idx+1}/${r.maxPlayers})`);
        break;
      }

      case 'SELECT_GAME':{
        const r=rooms.get(cd.roomCode);if(!r||cd.playerIndex!==0)return;
        r.gameId=msg.gameId;r.ready=r.ready.map(()=>false);
        broadcast(r,'GAME_SELECTED',{gameId:msg.gameId,roomInfo:roomInfo(cd.roomCode)});
        break;
      }

      case 'READY':{
        const r=rooms.get(cd.roomCode);if(!r||cd.role!=='player')return;
        r.ready[cd.playerIndex]=true;
        broadcast(r,'PLAYER_READY',{playerIndex:cd.playerIndex,name:cd.name});
        if(r.players.length>=2&&r.ready.slice(0,r.players.length).every(Boolean)){
          r.started=true;r.finishedCount=0;r.scores=r.scores.map(()=>0);r.teamScores={A:0,B:0};
          broadcast(r,'GAME_START',{gameId:r.gameId,mode:r.mode,roomInfo:roomInfo(cd.roomCode)});
          console.log(`[Room] ${cd.roomCode} - GAME START (${r.mode}, game ${r.gameId})`);
        }
        break;
      }

      case 'SCORE_UPDATE':{
        const r=rooms.get(cd.roomCode);if(!r)return;
        r.scores[cd.playerIndex]=msg.score;
        const half=r.maxPlayers/2;
        r.teamScores.A=r.scores.slice(0,half).reduce((a,b)=>a+(b||0),0);
        r.teamScores.B=r.scores.slice(half).reduce((a,b)=>a+(b||0),0);
        broadcast(r,'SCORE_UPDATE',{playerIndex:cd.playerIndex,score:msg.score,name:cd.name,scores:r.scores,teamScores:r.teamScores},ws);
        break;
      }

      case 'CANVAS_FRAME':{
        const r=rooms.get(cd.roomCode);if(!r)return;
        broadcast(r,'OPPONENT_FRAME',{playerIndex:cd.playerIndex,frame:msg.frame},ws);
        break;
      }

      case 'GAME_OVER':{
        const r=rooms.get(cd.roomCode);if(!r)return;
        r.scores[cd.playerIndex]=msg.finalScore;
        r.finishedCount=(r.finishedCount||0)+1;
        if(r.gameId&&msg.finalScore>0)addScore(r.gameId,cd.name,msg.finalScore);
        broadcast(r,'PLAYER_FINISHED',{playerIndex:cd.playerIndex,finalScore:msg.finalScore,name:cd.name});
        if(r.finishedCount>=r.players.length){
          const sc=r.scores,ts=r.teamScores;
          let winner,winnerName;
          if(r.mode==='2v2'||r.mode==='4v4'){
            winner=ts.A>ts.B?'A':ts.B>ts.A?'B':'DRAW';
            winnerName=winner==='DRAW'?'DRAW!':winner==='A'?'Team A Wins!':'Team B Wins!';
          } else {
            const mx=Math.max(...sc);const idx=sc.indexOf(mx);
            winner=sc.filter(s=>s===mx).length>1?-1:idx;
            winnerName=winner===-1?'DRAW!':(getClient(r.players[winner]).name||`P${winner+1}`);
          }
          broadcast(r,'MATCH_RESULT',{scores:sc,teamScores:ts,winner,winnerName,mode:r.mode,players:roomInfo(cd.roomCode).players,leaderboard:lb});
          r.started=false;r.finishedCount=0;r.ready=r.ready.map(()=>false);
          console.log(`[Room] ${cd.roomCode} - Over. Winner: ${winnerName}`);
          if(r.tournCode){const t=tournaments.get(r.tournCode);if(t)advanceTournament(t,cd.roomCode,winner,sc);}
        }
        break;
      }

      case 'CHAT':{
        const r=rooms.get(cd.roomCode);if(!r)return;
        broadcast(r,'CHAT_MSG',{playerIndex:cd.playerIndex,name:cd.name,message:(msg.message||'').slice(0,100),emoji:!!msg.emoji,role:cd.role},ws);
        break;
      }

      case 'CREATE_TOURNAMENT':{
        const size=[4,8].includes(msg.size)?msg.size:4;
        const code=genCode(tournaments);
        const name=(msg.name||'Host').slice(0,20);
        tournaments.set(code,{code,host:ws,size,participants:[{ws,name}],bracket:[],round:0,started:false,currentMatch:0});
        Object.assign(cd,{tournCode:code,name});
        send(ws,'TOURNAMENT_CREATED',{code,size,tournInfo:tournInfo(code)});
        console.log(`[Tourn] ${code} created (${size}p) by ${name}`);
        break;
      }

      case 'JOIN_TOURNAMENT':{
        const code=(msg.code||'').toUpperCase().trim();
        const t=tournaments.get(code);
        if(!t){send(ws,'ERROR',{message:'Tournament not found!'});return;}
        if(t.started){send(ws,'ERROR',{message:'Tournament already started!'});return;}
        if(t.participants.length>=t.size){send(ws,'ERROR',{message:`Tournament full! (${t.size}/${t.size})`});return;}
        const name=(msg.name||`Player ${t.participants.length+1}`).slice(0,20);
        t.participants.push({ws,name});
        Object.assign(cd,{tournCode:code,name});
        send(ws,'TOURNAMENT_JOINED',{code,tournInfo:tournInfo(code)});
        t.participants.forEach(p=>{if(p.ws!==ws)send(p.ws,'TOURNAMENT_UPDATE',{tournInfo:tournInfo(code),joinedName:name});});
        console.log(`[Tourn] ${code} - ${name} joined (${t.participants.length}/${t.size})`);
        if(t.participants.length===t.size)startTournament(t);
        break;
      }

      case 'GET_LEADERBOARD':
        send(ws,'LEADERBOARD_DATA',{leaderboard:lb});break;

      case 'PING':send(ws,'PONG',{ts:msg.ts});break;
    }
  });

  ws.on('close',()=>{
    const cd=clients.get(ws)||{};
    if(cd.roomCode){
      const r=rooms.get(cd.roomCode);
      if(r){
        if(cd.role==='spectator'){
          r.spectators=r.spectators.filter(s=>s!==ws);
          broadcast(r,'SPECTATOR_LEFT',{name:cd.name,spectatorCount:r.spectators.length});
        } else {
          r.players=r.players.filter(p=>p!==ws);
          r.scores.splice(cd.playerIndex,1);r.ready.splice(cd.playerIndex,1);
          if(r.players.length===0&&r.spectators.length===0){rooms.delete(cd.roomCode);console.log(`[Room] ${cd.roomCode} deleted`);}
          else{broadcast(r,'PLAYER_LEFT',{playerIndex:cd.playerIndex,name:cd.name,roomInfo:roomInfo(cd.roomCode)});r.started=false;r.ready=r.ready.map(()=>false);r.finishedCount=0;}
        }
      }
    }
    if(cd.tournCode){
      const t=tournaments.get(cd.tournCode);
      if(t){t.participants=t.participants.filter(p=>p.ws!==ws);if(t.participants.length===0)tournaments.delete(cd.tournCode);}
    }
    clients.delete(ws);
    console.log(`[-] Online:${wss.clients.size}`);
  });
  ws.on('error',e=>console.error('[Err]',e.message));
});

function startTournament(t){
  t.started=true;t.bracket=makeBracket(t.participants);t.round=1;t.currentMatch=0;
  t.participants.forEach(p=>send(p.ws,'TOURNAMENT_STARTED',{tournInfo:tournInfo(t.code)}));
  console.log(`[Tourn] ${t.code} STARTED ${t.participants.length}p`);
  setTimeout(()=>startMatch(t,0),2000);
}

function startMatch(t,idx){
  if(idx>=t.bracket.length)return;
  const m=t.bracket[idx];t.currentMatch=idx;
  const code=genCode(rooms);
  rooms.set(code,{code,mode:'1v1',maxPlayers:2,tournCode:t.code,players:[m.p1ws,m.p2ws],spectators:[],scores:[0,0],ready:[false,false],teamScores:{A:0,B:0},gameId:1,started:false,finishedCount:0});
  m.roomCode=code;
  clients.get(m.p1ws).roomCode=code;clients.get(m.p1ws).playerIndex=0;
  clients.get(m.p2ws).roomCode=code;clients.get(m.p2ws).playerIndex=1;
  t.participants.forEach(p=>{
    if(p.ws!==m.p1ws&&p.ws!==m.p2ws){
      rooms.get(code).spectators.push(p.ws);
      clients.get(p.ws).roomCode=code;clients.get(p.ws).role='spectator';
    }
    send(p.ws,'TOURNAMENT_MATCH_START',{matchIdx:idx,roomCode:code,p1:m.p1,p2:m.p2,isPlayer:p.ws===m.p1ws||p.ws===m.p2ws,playerIndex:p.ws===m.p1ws?0:p.ws===m.p2ws?1:-1,tournInfo:tournInfo(t.code)});
  });
  console.log(`[Tourn] ${t.code} Match ${idx+1}: ${m.p1} vs ${m.p2}`);
}

function advanceTournament(t,roomCode,winner,scores){
  const m=t.bracket.find(x=>x.roomCode===roomCode);if(!m)return;
  m.winner=winner===-1?'DRAW':(winner===0?m.p1:m.p2);m.scores=scores;
  t.participants.forEach(p=>send(p.ws,'TOURNAMENT_MATCH_RESULT',{matchIdx:t.bracket.indexOf(m),winner:m.winner,tournInfo:tournInfo(t.code)}));
  if(t.bracket.every(x=>x.winner)){
    const champ=t.bracket[t.bracket.length-1].winner;
    t.participants.forEach(p=>send(p.ws,'TOURNAMENT_OVER',{champion:champ,tournInfo:tournInfo(t.code)}));
    console.log(`[Tourn] ${t.code} CHAMPION: ${champ}`);
  } else {
    const next=t.bracket.findIndex(x=>!x.winner);
    if(next!==-1)setTimeout(()=>startMatch(t,next),3000);
  }
}

server.listen(PORT,'0.0.0.0',()=>{
  console.log(`\n╔═══════════════════════════════════════╗`);
  console.log(`║  🎮 ANURAG GAMING ZONE v4.0           ║`);
  console.log(`║  1v1 · 2v2 · 4v4 · Tournament        ║`);
  console.log(`║  Spectator · Global Leaderboard       ║`);
  console.log(`║  Port: ${String(PORT).padEnd(30)}║`);
  console.log(`╚═══════════════════════════════════════╝\n`);
});
process.on('SIGTERM',()=>{saveLB();server.close();process.exit(0);});
process.on('SIGINT',()=>{saveLB();server.close();process.exit(0);});
