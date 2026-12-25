# 用法: python3 split3.py 輸出資料夾 原始檔.mp3 "切點1,切點2,..." 名稱1 名稱2 ...
# 切點＝ElevenLabs 回傳的文字時間軸裡「...」的位置（秒）。每個切點會對齊到最近的靜音中間。
import re, subprocess, sys, pathlib
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
src, cuts, names = sys.argv[2], [float(x) for x in sys.argv[3].split(',')], sys.argv[4:]
assert len(cuts) == len(names) - 1, (len(cuts), len(names))
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-40dB:d=0.05', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
sil = list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
bounds = []
for c in cuts:
    near = [s for s in sil if s[0] - 0.35 <= c <= s[1] + 0.35]
    if near:
        s = min(near, key=lambda s: abs((s[0] + s[1]) / 2 - c)); bounds.append((s[0], s[1]))
    else:
        bounds.append((c, c)); print('  (沒有靜音，直接切)', c)
segs = [0.0] + [x for b in bounds for x in b] + [dur]
for i, n in enumerate(names):
    a, b = segs[2 * i], segs[2 * i + 1]
    # 開頭多留 0.22 秒（S、F、H 這種很小聲的開頭音才不會被當成靜音剪掉），但不跨過前一句
    a = max(0, a - 0.22, segs[2 * i - 1] + 0.03 if i else 0); b = min(dur, b + 0.1)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-ac', '1', '-b:a', '64k', str(out / f'{n}.mp3')], check=True)
    print(f'{n:24s} {b - a:5.2f}s')
