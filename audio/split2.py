# 用法: python3 split2.py 輸出資料夾 原始檔.mp3 名稱1 名稱2 ...
# 句子之間停頓很短時用這個：找出所有靜音，挑最長的 N-1 段當作分段點（開頭結尾的靜音不算）
import re, subprocess, sys, pathlib
out = pathlib.Path(__file__).parent / sys.argv[1]; out.mkdir(exist_ok=True)
src, names = sys.argv[2], sys.argv[3:]
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-38dB:d=0.08', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src],
                           capture_output=True, text=True).stdout)
gaps = [(s, e) for s, e in zip(starts, ends) if s > 0.2 and e < dur - 0.2]
need = len(names) - 1
if len(gaps) < need:
    sys.exit(f'停頓不夠：找到 {len(gaps)} 個，需要 {need} 個')
cut = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[:need])
bounds = [0.0] + [x for s, e in cut for x in (s, e)] + [dur]
for i, n in enumerate(names):
    a, b = bounds[2 * i], bounds[2 * i + 1]
    a = max(0, a - 0.06); b = min(dur, b + 0.1)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ss', f'{a:.3f}', '-to', f'{b:.3f}',
                    '-ac', '1', '-b:a', '64k', str(out / f'{n}.mp3')], check=True)
    print(f'{n:22s} {b - a:5.2f}s')
