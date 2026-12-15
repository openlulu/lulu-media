"""在仓库内运行 python3 web/prepare.py，为新增视频生成封面和网页播放副本。"""
import subprocess as sp,json,os,concurrent.futures as cf
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
ff=os.getenv('FFMPEG','ffmpeg')
encoder='libx264' in sp.check_output([ff,'-hide_banner','-encoders'],text=True)
def prepare(x):
 day=x['path'].split('/')[0]
 out=Path('web/media')/day
 out.mkdir(parents=True,exist_ok=True)
 def make(name,*opts):
  p=out/name
  if p.exists():return
  tmp=out/('tmp-'+name)
  sp.run([ff,'-nostdin','-loglevel','error','-y','-threads','2','-i',x['path'],*opts,tmp],check=True)
  tmp.replace(p)
 g=x['gifs'][0]
 make('cover.jpg','-ss',str(g['start']+g['duration']*.5),'-frames:v','1','-vf','scale=640:640:force_original_aspect_ratio=increase,crop=640:640','-q:v','3')
 if x['codec_name']!='h264':
  codec=['-c:v','libx264','-crf','23','-preset','veryfast'] if encoder else ['-c:v','h264_videotoolbox','-b:v','1050k']
  make('play.mp4','-vf','scale=720:720:force_original_aspect_ratio=decrease:force_divisible_by=2','-pix_fmt','yuv420p',*codec,'-threads','2','-c:a','aac','-b:a','96k','-movflags','+faststart')
 print(day,flush=True)
with cf.ThreadPoolExecutor(3) as pool:list(pool.map(prepare,json.load(open('index.json'))))
