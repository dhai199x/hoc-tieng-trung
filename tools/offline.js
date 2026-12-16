{// Bản offline: service worker, tải âm thanh, gợi ý cài và gộp tiến độ
const $=s=>document.querySelector(s),A=window.__AUDIO||[],MB=window.__AUDIO_MB||0;
const sa=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(e=>console.warn('sw',e));
 let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)showBar('Đã có bản mới của ứng dụng. <button class="b sm" id="offReload">Mở lại</button>');had=true})}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
let busy=false,have=0;
async function count(){try{const c=await caches.open('tt-audio');const k=new Set((await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()));have=A.filter(n=>k.has(n+'.mp3')).length}catch(e){have=0}return have}
async function dlAll(){if(busy)return;busy=true;draw();const c=await caches.open('tt-audio');const ks=new Set((await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()));
 const todo=A.filter(n=>!ks.has(n+'.mp3'));let i=0,fail=0;have=A.length-todo.length;
 const w=async()=>{while(i<todo.length){const n=todo[i++];try{const r=await fetch('audio/'+n+'.mp3',{cache:'no-store'});if(!r.ok)throw 0;await c.put('audio/'+n+'.mp3',r);have++}catch(e){fail++}if(have%20===0)draw()}};
 await Promise.all([w(),w(),w(),w(),w(),w()]);busy=false;draw(fail?'Còn '+fail+' tệp chưa tải được (mất mạng?). Bấm tải tiếp khi có mạng.':'')}
function stateHtml(msg){const full=have>=A.length&&A.length>0,pct=A.length?Math.round(have*100/A.length):0;
 return `<h3>Học không cần mạng</h3><div class="card">
 <p style="margin-top:0">Trạng thái mạng: <b>${navigator.onLine?'Đang có mạng':'Đang offline'}</b> · ${sa?'đang chạy như ứng dụng trên màn hình chính':'đang mở trong trình duyệt'}.</p>
 <p>Âm thanh đã lưu trên máy: <b>${have}/${A.length}</b> tệp (${pct}%).</p>
 <div style="height:10px;background:var(--line,#ddd);border-radius:5px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#2e7d32"></div></div>
 ${full?'<p>✅ Đã đủ bài học và âm thanh. Bạn có thể tắt mạng và học bình thường.</p>':`<p><button class="b" id="offDl" ${busy?'disabled':''}>${busy?'Đang tải…':'Tải toàn bộ âm thanh (~'+MB+' MB)'}</button></p><p class="mute">Nên tải khi có Wi‑Fi. Chưa tải thì câu nào đã nghe một lần cũng được lưu lại.</p>`}
 ${msg?`<p class="note">${msg}</p>`:''}
 ${!sa?(ios?'<p>📲 Cài lên iPhone: mở trang này bằng <b>Safari</b>, bấm nút Chia sẻ, chọn <b>Thêm vào MH chính</b>. Sau đó luôn mở từ biểu tượng 中 trên màn hình chính.</p>':'<p>📲 Cài lên máy: trong Chrome bấm menu ⋮ và chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</p>'):''}
 </div>
 <h3>Tiến độ của máy này</h3><div class="card">
 <p style="margin-top:0">Ứng dụng chạy độc lập: điểm, XP, bài đã học và thẻ ôn chỉ lưu trên máy này, không gửi lên mạng. Mỗi máy, mỗi người có tiến độ riêng.</p>
 <p>Khi đổi máy hoặc muốn giữ một bản an toàn: bấm <b>Xuất tiến độ</b> để lưu tệp, rồi ở máy mới bấm <b>Nhập tiến độ</b> (dữ liệu được gộp, không ghi đè).</p>
 <p class="row"><button class="b alt" id="offExp">Xuất tiến độ</button> <label class="b alt" for="offImp">Nhập tiến độ</label><input type="file" id="offImp" accept=".json,application/json,text/plain" hidden></p></div>`}
function draw(msg){const b=$('#offbox');if(b)b.innerHTML=stateHtml(msg);const e=$('#offDl');if(e)e.onclick=dlAll;
 const x=$('#offExp');if(x)x.onclick=()=>window.__dlBackup&&window.__dlBackup();
 const im=$('#offImp');if(im)im.onchange=ev=>{const f=ev.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const t=$('#exptxt'),btn=$('#impTxt');if(window.__importText)window.__importText(r.result)};r.readAsText(f)};
 drawBar()}
function showBar(h){let d=$('#offbar');if(!d){d=document.createElement('div');d.id='offbar';d.className='wrap';const m=$('#multi');m.parentNode.insertBefore(d,m.nextSibling)}d.innerHTML='<div class="note">'+h+'</div>';const r=$('#offReload');if(r)r.onclick=()=>location.reload()}
function drawBar(){const r=(location.hash||'#trang-chu').slice(1);const d=$('#offbar');
 if(r==='trang-chu'&&A.length&&have<A.length&&!busy){showBar(`📶 Âm thanh mới lưu ${have}/${A.length} tệp. <a href="#dong-bo">Tải để học không cần mạng</a>`)}else if(d&&!$('#offReload'))d.remove()}
new MutationObserver(()=>{const b=$('#offbox');if(b&&!b.childElementCount)draw()}).observe($('#app'),{childList:true,subtree:true});
addEventListener('online',()=>draw());addEventListener('offline',()=>draw());addEventListener('hashchange',()=>setTimeout(drawBar,50));
count().then(()=>draw());
}
