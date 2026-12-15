from pathlib import Path
import json,subprocess,concurrent.futures
d=Path(__file__).resolve().parents[1]
def test(x):
 p=d/'web/media'/x['path'][:10]
 assert (p/'cover.jpg').read_bytes()[:2]==b'\xff\xd8'
 v=d/x['path'] if x['codec_name']=='h264' else p/'play.mp4'
 data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name:format=duration','-of','json',v]))
 assert {'aac','h264'}<={s['codec_name'] for s in data['streams']} and abs(float(data['format']['duration'])-x['duration'])<0.25
 for g in x['gifs']:assert (d/g['path']).is_file()
a=json.load(open(d/'index.json'))
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(test,a))
print(len(a))
