# 用法: python3 split.py 輸出資料夾 原始檔.mp3 名稱1 名稱2 ...
# 依照句子之間的停頓把一個語音檔切成多段，輸出到指定資料夾（單聲道 64kbps，檔案比較小）
# 例如: python3 split.py restaurant raw/xxx.mp3 r_w_steak r_w_pasta
import re, subprocess, sys, pathlib
out = pathlib.Path(__file__).parent / sys.argv[1]
src, names = sys.argv[2], sys.argv[3:]
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-40dB:d=0.6', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src],
                           capture_output=True, text=True).stdout)
# 開頭結尾的靜音不算分段點
pairs = [(s, e) for s, e in zip(starts, ends) if s > 0.2 and e < dur - 0.2]
bounds = [0.0] + [x for s, e in pairs for x in (s, e)] + [dur]
segs = [(bounds[i], bounds[i + 1]) for i in range(0, len(bounds), 2)]
if len(segs) != len(names):
    sys.exit(f'段數不符：找到 {len(segs)} 段，需要 {len(names)} 段')
for (a, b), n in zip(segs, names):
    a = max(0, a - 0.08); b = min(dur, b + 0.12)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ss', f'{a:.3f}', '-to', f'{b:.3f}',
                    '-ac', '1', '-b:a', '64k', str(out / f'{n}.mp3')], check=True)
    print(n, f'{b - a:.2f}s')
