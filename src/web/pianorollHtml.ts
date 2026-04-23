// Piano roll HTML bundled as a string for WebView
// Generated from pianoroll.html
export const PIANO_ROLL_HTML = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Muse Roll</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body { background: #0f172a; color: #f1f5f9; font-family: -apple-system, sans-serif; overflow: hidden; height: 100vh; display: flex; flex-direction: column; }
  button { cursor: pointer; }
  input[type=range] { -webkit-appearance: none; height: 4px; border-radius: 2px; background: #334155; outline: none; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; background: #3b82f6; }
  #toolbar { background: #1e293b; border-bottom: 1px solid #334155; padding: 8px 10px; display: flex; align-items: center; gap: 8px; flex-shrink: 0; position: relative; z-index: 500; }
  .tool-btn { height: 40px; border: none; border-radius: 10px; font-weight: 700; font-size: 14px; color: white; padding: 0 12px; }
  .overlay { position: absolute; top: 57px; left: 10px; right: 10px; background: #1e293b; border: 1px solid #475569; border-radius: 10px; padding: 10px 16px; display: flex; align-items: center; gap: 10px; z-index: 900; box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
  .overlay.hidden { display: none; }
  #grid-wrap { flex: 1; overflow-y: scroll; overflow-x: hidden; -webkit-overflow-scrolling: touch; position: relative; }
  #grid { position: relative; width: 100%; }
  .row { display: flex; height: 28px; border-bottom: 1px solid #1e293b; position: relative; }
  .key-label { width: 44px; flex-shrink: 0; border-right: 2px solid #334155; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; position: sticky; left: 0; z-index: 10; }
  .cells { flex: 1; display: flex; position: relative; }
  .cell { flex: 1; height: 100%; border-right: 1px solid #1e293b; position: relative; }
  .cell.beat-bar { border-right-color: #334155; }
  .note-block { position: absolute; top: 2px; left: 1px; height: calc(100% - 4px); background: #3b82f6; border-radius: 3px; border: 1px solid #60a5fa; z-index: 5; pointer-events: none; box-shadow: 0 0 6px rgba(59,130,246,0.4); }
  #playhead { position: absolute; top: 0; bottom: 0; background: rgba(239,68,68,0.18); z-index: 200; pointer-events: none; display: none; }
  #statusbar { height: 48px; background: #0f172a; border-top: 1px solid #1e293b; display: flex; align-items: center; padding: 0 10px; gap: 8px; flex-shrink: 0; }
  .sb-btn { width: 36px; height: 36px; background: #1e293b; color: #94a3b8; border: none; border-radius: 8px; font-weight: 700; font-size: 16px; }
  #status-info { font-family: monospace; font-size: 11px; color: #22d3ee; flex: 1; }
</style>
</head>
<body>
<div id="toolbar">
  <button id="btn-play" class="tool-btn" style="width:40px;font-size:16px;background:#22c55e">▶</button>
  <button id="btn-all" class="tool-btn" style="background:#10b981">≡▶ ALL</button>
  <button id="btn-bpm" class="tool-btn" style="background:#374151">BPM 120</button>
  <button id="btn-settings" class="tool-btn" style="background:#374151">⚙</button>
</div>
<div id="overlay-bpm" class="overlay hidden">
  <span style="color:#94a3b8;font-size:12px;font-weight:700">BPM</span>
  <input type="range" id="bpm-slider" min="40" max="240" value="120" style="flex:1">
  <span id="bpm-val" style="color:#f1f5f9;font-weight:900;min-width:30px">120</span>
</div>
<div id="overlay-settings" class="overlay hidden" style="gap:10px">
  <button id="btn-back" class="tool-btn" style="flex:1;background:#374151">🏠 Home</button>
  <button id="btn-export" class="tool-btn" style="flex:1;background:#3b82f6">💾 Export WAV</button>
</div>
<div id="grid-wrap">
  <div id="grid"><div id="playhead"></div></div>
</div>
<div id="statusbar">
  <button class="sb-btn" id="btn-prev">◀</button>
  <button class="sb-btn" id="btn-next">▶</button>
  <button class="sb-btn" id="btn-add" style="background:#3b82f6;color:white">+</button>
  <div id="status-info">M: 1 / 1 | 120 BPM | Project</div>
</div>
<script>
const NOTES_BASE=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const ALL_NOTES=[];
for(let i=0;i<=127;i++) ALL_NOTES[i]=NOTES_BASE[i%12]+(Math.floor(i/12)-1);
const FREQS={};
ALL_NOTES.forEach((n,i)=>{FREQS[n]=440*Math.pow(2,(i-69)/12);});
const MIDI_MIN=21,MIDI_MAX=108,BEATS=16,KEY_W=44;

let project={id:'',name:'Project',tempo:120,data:{0:{}}};
let measure=0,bpm=120,playing=false,playingAll=false,playhead=-1,beatIdx=0,playTimer=null,audioCtx=null,overlayMode=null;
const dragState={active:false,midi:null,startBeat:null,key:null,lastLen:1};

function ensureAudio(){
  if(!audioCtx){try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(audioCtx&&audioCtx.state==='suspended') audioCtx.resume();
}
function playNote(noteName,tiles,when){
  if(!audioCtx) return;
  const spb=(60/bpm)/4,duration=tiles*spb;
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.frequency.value=FREQS[noteName]; o.type='triangle';
  const t=when??audioCtx.currentTime;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.18,t+0.01);
  g.gain.setValueAtTime(0.18,t+duration-0.02); g.gain.exponentialRampToValueAtTime(0.001,t+duration);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t+duration);
}
function doPlayStep(){
  if(!playing&&!playingAll) return;
  const bd=project.data[measure]||{};
  for(let i=MIDI_MIN;i<=MIDI_MAX;i++){const n=bd[i+'-'+beatIdx];if(n) playNote(ALL_NOTES[i],n.len);}
  setPlayhead(beatIdx);
  beatIdx++;
  if(beatIdx>=BEATS){
    beatIdx=0;
    if(playingAll){const total=Object.keys(project.data).length;measure=(measure+1)%total;renderGrid();updateStatus();}
  }
  playTimer=setTimeout(doPlayStep,(60000/bpm)/4);
}
function stopLoop(){
  playing=false;playingAll=false;
  if(playTimer) clearTimeout(playTimer);
  setPlayhead(-1); updatePlayBtn();
}
function togglePlay(isAll){
  ensureAudio();
  if(playing||playingAll){const wasAll=playingAll;stopLoop();if(isAll===wasAll) return;}
  beatIdx=0;
  if(isAll){measure=0;playingAll=true;playing=false;}else{playing=true;playingAll=false;}
  renderGrid(); updatePlayBtn();
  setTimeout(doPlayStep,0);
}
function updatePlayBtn(){
  const btn=document.getElementById('btn-play'),btnAll=document.getElementById('btn-all');
  btn.textContent=playing?'■':'▶'; btn.style.background=playing?'#dc2626':'#22c55e';
  btnAll.textContent=playingAll?'■ STOP':'≡▶ ALL'; btnAll.style.background=playingAll?'#dc2626':'#10b981';
}
function setPlayhead(beat){
  playhead=beat;
  const el=document.getElementById('playhead');
  if(beat<0){el.style.display='none';return;}
  const gridW=document.getElementById('grid').offsetWidth-KEY_W;
  const cellW=gridW/BEATS;
  el.style.display='block';el.style.left=(KEY_W+beat*cellW)+'px';el.style.width=cellW+'px';
}
function renderGrid(){
  const grid=document.getElementById('grid'),ph=document.getElementById('playhead');
  grid.innerHTML=''; grid.appendChild(ph);
  const bd=project.data[measure]||{};
  for(let idx=0;idx<=MIDI_MAX-MIDI_MIN;idx++){
    const midi=MIDI_MAX-idx,noteName=ALL_NOTES[midi];
    const isBlack=noteName.includes('#'),isC=noteName.startsWith('C')&&!isBlack;
    const row=document.createElement('div'); row.className='row';
    const keyEl=document.createElement('div'); keyEl.className='key-label';
    keyEl.style.background=isBlack?'#0f172a':'#f8fafc';
    keyEl.style.color=isBlack?'#64748b':'#94a3b8';
    if(isC) keyEl.style.borderBottom='2px solid #3b82f6';
    keyEl.textContent=isC?noteName:(isBlack?'':noteName[0]);
    row.appendChild(keyEl);
    const cells=document.createElement('div'); cells.className='cells';
    cells.style.background=isBlack?'#0f172a':'#111827';
    for(let b=0;b<BEATS;b++){
      const cell=document.createElement('div');
      cell.className='cell'+(b%4===3?' beat-bar':'');
      cell.dataset.midi=midi; cell.dataset.beat=b;
      if(b%4>=2) cell.style.background='rgba(255,255,255,0.015)';
      const note=bd[midi+'-'+b];
      if(note){const noteEl=document.createElement('div');noteEl.className='note-block';noteEl.style.width='calc('+note.len*100+'% - 2px)';cell.appendChild(noteEl);}
      cell.addEventListener('mousedown',e=>{e.preventDefault();onCellDown(midi,b);});
      cell.addEventListener('mousemove',()=>onCellMove(midi,b));
      cell.addEventListener('touchstart',e=>{e.preventDefault();onCellDown(midi,b);},{passive:false});
      cell.addEventListener('touchmove',e=>{
        e.preventDefault();
        const t=e.touches[0],el=document.elementFromPoint(t.clientX,t.clientY);
        if(el&&el.dataset.beat!==undefined) onCellMove(Number(el.dataset.midi),Number(el.dataset.beat));
      },{passive:false});
      cells.appendChild(cell);
    }
    row.appendChild(cells); grid.appendChild(row);
  }
  updateStatus();
}
function onCellDown(midi,beat){
  ensureAudio();
  const bd={...(project.data[measure]||{})};
  let found=null;
  for(let pb=beat;pb>=0;pb--){const k=midi+'-'+pb;if(bd[k]&&pb+bd[k].len>beat){found=k;break;}}
  if(found){delete bd[found];project.data[measure]=bd;renderGrid();postSave();}
  else{
    const key=midi+'-'+beat;
    bd[key]={len:1};
    dragState.active=true;dragState.midi=midi;dragState.startBeat=beat;dragState.key=key;dragState.lastLen=1;
    project.data[measure]=bd;playNote(ALL_NOTES[midi],1);renderGrid();postSave();
  }
}
function onCellMove(midi,beat){
  if(!dragState.active||dragState.midi!==midi) return;
  const newLen=Math.max(1,beat-dragState.startBeat+1);
  if(newLen!==dragState.lastLen){
    dragState.lastLen=newLen;
    const bd={...(project.data[measure]||{})};
    bd[dragState.key]={len:newLen};
    project.data[measure]=bd;renderGrid();postSave();
  }
}
window.addEventListener('mouseup',()=>{dragState.active=false;});
window.addEventListener('touchend',()=>{dragState.active=false;});
function addMeasure(){const next=Object.keys(project.data).length;project.data[next]={};measure=next;renderGrid();postSave();}
function updateStatus(){
  const total=Object.keys(project.data).length;
  document.getElementById('status-info').textContent='M: '+(measure+1)+' / '+total+'  |  '+bpm+' BPM  |  '+project.name;
}
function showOverlay(mode){
  document.getElementById('overlay-bpm').classList.add('hidden');
  document.getElementById('overlay-settings').classList.add('hidden');
  if(mode&&mode!==overlayMode){document.getElementById('overlay-'+mode).classList.remove('hidden');overlayMode=mode;}
  else{overlayMode=null;}
}
async function exportWav(){
  const p=project,spb=(60/p.tempo)/4,measures=Object.keys(p.data).length;
  const totalDur=measures*16*spb,sr=44100;
  const offCtx=new OfflineAudioContext(2,Math.ceil(sr*totalDur),sr);
  for(let m=0;m<measures;m++){
    const bd=p.data[m]||{};
    for(let i=MIDI_MIN;i<=MIDI_MAX;i++){
      for(let b=0;b<BEATS;b++){
        const note=bd[i+'-'+b];
        if(note){
          const st=(m*16+b)*spb,dur=note.len*spb;
          const o=offCtx.createOscillator(),g=offCtx.createGain();
          o.type='triangle';o.frequency.setValueAtTime(FREQS[ALL_NOTES[i]],st);
          g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(0.18,st+0.01);
          g.gain.setValueAtTime(0.18,st+dur-0.02);g.gain.exponentialRampToValueAtTime(0.001,st+dur);
          o.connect(g);g.connect(offCtx.destination);o.start(st);o.stop(st+dur);
        }
      }
    }
  }
  const rendered=await offCtx.startRendering();
  const blob=audioBufferToWav(rendered);
  const reader=new FileReader();
  reader.onload=function(){postMsg({type:'exportWav',name:p.name,data:reader.result});};
  reader.readAsDataURL(blob);
}
function audioBufferToWav(buffer){
  const nc=buffer.numberOfChannels,sr=buffer.sampleRate,len=buffer.length*nc*2+44;
  const ab=new ArrayBuffer(len),v=new DataView(ab);
  let pos=0;
  const u32=d=>{v.setUint32(pos,d,true);pos+=4;};
  const u16=d=>{v.setUint16(pos,d,true);pos+=2;};
  u32(0x46464952);u32(len-8);u32(0x45564157);u32(0x20746d66);
  u32(16);u16(1);u16(nc);u32(sr);u32(sr*2*nc);u16(nc*2);u16(16);
  u32(0x61746164);u32(len-pos-4);
  const chs=[];for(let i=0;i<nc;i++) chs.push(buffer.getChannelData(i));
  let off=0;
  while(pos<len){for(let i=0;i<nc;i++){let s=Math.max(-1,Math.min(1,chs[i][off]));s=s<0?s*0x8000:s*0x7FFF;v.setInt16(pos,s,true);pos+=2;}off++;}
  return new Blob([ab],{type:'audio/wav'});
}
function postMsg(obj){if(window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(obj));}
function postSave(){postMsg({type:'save',project});}
window.loadProject=function(projectJson){
  project=JSON.parse(projectJson);bpm=project.tempo;measure=0;
  document.getElementById('bpm-slider').value=bpm;
  document.getElementById('bpm-val').textContent=bpm;
  document.getElementById('btn-bpm').textContent='BPM '+bpm;
  renderGrid();
};
document.getElementById('btn-play').addEventListener('click',()=>togglePlay(false));
document.getElementById('btn-all').addEventListener('click',()=>togglePlay(true));
document.getElementById('btn-bpm').addEventListener('click',()=>showOverlay('bpm'));
document.getElementById('btn-settings').addEventListener('click',()=>showOverlay('settings'));
document.getElementById('bpm-slider').addEventListener('input',function(){
  bpm=Number(this.value);project.tempo=bpm;
  document.getElementById('bpm-val').textContent=bpm;
  document.getElementById('btn-bpm').textContent='BPM '+bpm;
  updateStatus();postSave();
});
document.getElementById('btn-back').addEventListener('click',()=>{stopLoop();postMsg({type:'back'});});
document.getElementById('btn-export').addEventListener('click',async()=>{showOverlay(null);postMsg({type:'exportStart'});try{await exportWav();}catch(e){postMsg({type:'exportError',message:e.message});}});
document.getElementById('btn-prev').addEventListener('click',()=>{if(measure>0){measure--;renderGrid();}});
document.getElementById('btn-next').addEventListener('click',()=>{const total=Object.keys(project.data).length;if(measure<total-1){measure++;renderGrid();}});
document.getElementById('btn-add').addEventListener('click',addMeasure);
document.getElementById('grid-wrap').addEventListener('click',()=>showOverlay(null));
renderGrid();postMsg({type:'ready'});
</script>
</body>
</html>`;
