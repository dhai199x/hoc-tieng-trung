# Dựng bản PWA offline từ nguồn chung (không ghi vào thư mục dự án)
import json,re,os,shutil,hashlib,sys
import opencc
SRC='/mnt/project-files/bai-hoc/nguon'; AUD='/mnt/project-files/bai-hoc/audio'; OUT=sys.argv[1] if len(sys.argv)>1 else '/home/user/pwa'
d=json.load(open(f'{SRC}/giao-trinh.json'))
mp=json.load(open(f'{AUD}/map.json'))
mp={k:v for k,v in mp.items() if os.path.exists(f'{AUD}/{v}.mp3')}
os.makedirs(f'{OUT}/audio',exist_ok=True)
files=[]
for h in sorted(set(mp.values())):
  for nm in (h,h+'s'):
    p=f'{AUD}/{nm}.mp3'
    if os.path.exists(p):
      (os.path.exists(f'{OUT}/audio/{nm}.mp3') and os.path.getsize(f'{OUT}/audio/{nm}.mp3')==os.path.getsize(p)) or shutil.copyfile(p,f'{OUT}/audio/{nm}.mp3'); files.append(f'audio/{nm}.mp3')
mp['_goi']={}
cc=opencc.OpenCC('s2t'); s=json.dumps(d,ensure_ascii=False)
ph={c:cc.convert(c) for c in set(c for c in s if '一'<=c<='鿿') if cc.convert(c)!=c}
html=open(f'{SRC}/app.html').read()
gj=json.dumps(d,ensure_ascii=False,indent=1).replace('<','\\u003c')
html=html.replace('/*GIAO_TRINH*/',gj).replace('/*PHON_THE*/',json.dumps(ph,ensure_ascii=False)).replace('/*AM_THANH*/',json.dumps(mp,ensure_ascii=False))
head='''<script>window.__PWA=1;window.__AUDIO='''+json.dumps([f[6:-4] for f in files])+''';window.__AUDIO_MB='''+str(round(sum(os.path.getsize(f'{OUT}/'+f) for f in files)/1e6))+'''</script>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#b3261e">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Tiếng Trung">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
'''
html=html.replace('<title>',head+'<title>',1)
reg=open('/home/user/pwa-src/offline.js').read()
def patch(a,b):
  global html
  assert html.count(a)==1,('patch',a[:60]); html=html.replace(a,b)
# 1) âm thanh: phát qua blob URL (Safari không phát được mp3 từ cache khi xin Range)
patch('function audSrc(name){const pk=GOI[name];if(!pk)return Promise.resolve("audio/"+name+".mp3");',
 'const BLOBU={};function audSrc(name){const pk=GOI[name];if(!pk)return BLOBU[name]||(BLOBU[name]=fetch("audio/"+name+".mp3").then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(e=>{delete BLOBU[name];throw e}));')
# 2) xuất tệp: chia sẻ/lưu tệp thật thay vì chỉ chép
patch(' if(location.hash!=="#cai-dat")go("cai-dat");setTimeout(()=>{const d=$("details")',
 ' try{const file=new File([data],fn,{type:"application/json"});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:fn});toast("Đã xuất "+fn);return}const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=fn;document.body.appendChild(a);a.click();a.remove();toast("Đã lưu tệp "+fn);return}catch(e){if(e&&e.name==="AbortError")return}\n if(location.hash!=="#cai-dat")go("cai-dat");setTimeout(()=>{const d=$("details")')
# 3) trang Đồng bộ: khung offline thay cho cảnh báo
patch('"dong-bo":vSync,','"dong-bo":vOff,')
patch('function vSync(){','function vOff(){$("#app").innerHTML=`<div class="wrap"><section class="v"><h2>Học không cần mạng</h2><div id="offbox"></div></section></div>`;$("#sBak2")}\nfunction vSync(){')
patch('const VOICES=[["file","Chuẩn"],["glassy","Claude C"],["buttery","Claude A"],["may","Máy"]];','const VOICES=[["file","Chuẩn"],["may","Máy"]];')
patch('if(!cloud)return "Chưa đồng bộ · chỉ lưu trên máy này"','if(!cloud)return "Offline · lưu trên máy"')
patch('async function dlBackup(){','window.__dlBackup=()=>dlBackup();async function dlBackup(){')
patch('function importText(t){','window.__importText=t=>importText(t);function importText(t){')

html=html.replace('</body>','<script>'+reg+'</script>\n</body>',1)
open(f'{OUT}/index.html','w').write(html)
for f in ['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']: shutil.copyfile(f'/home/user/pwa-src/{f}',f'{OUT}/{f}')
core=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
ver=hashlib.md5((html+''.join(files)).encode()).hexdigest()[:10]
sw=open('/home/user/pwa-src/sw.js').read().replace('__VER__',ver).replace('__CORE__',json.dumps(core)).replace('__AUDIO__',json.dumps(files))
open(f'{OUT}/sw.js','w').write(sw)
print('ver',ver,'audio files',len(files),'html',len(html))
