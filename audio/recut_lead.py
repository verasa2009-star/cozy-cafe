# 重新切 Clara 的片段：開頭多留一點（S、F、H 這種很小聲的開頭音才不會被剪掉）
import json, subprocess, numpy as np, pathlib, sys
S = pathlib.Path('/tmp/claude-0/-home-user/5714d463-f240-5770-88bc-ecb1e42d8c50/scratchpad')
SR = 16000
def pcm(f, ss=None, t=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss is not None else []) + ['-i', str(f)] + (['-t', str(t)] if t else []) + ['-ac', '1', '-ar', str(SR), '-f', 's16le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.int16).astype(np.float32)
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(f)],capture_output=True,text=True).stdout)
LEAD = 0.22
for j in json.load(open(S / 'clara_todo.json')):
    g = j['game']; raw = pathlib.Path(j['raw'])
    if not raw.exists(): continue
    R = pcm(raw); out = pathlib.Path(j['outdir']); pos = 0; prev_end = 0.0; starts = []
    for n in j['names']:
        c = pcm(out / f'{n}.mp3')[:int(0.6 * SR)]
        # 在 pos 之後找最吻合的位置
        best, bi = -1, pos
        seg = R[pos:pos + 60 * SR]
        # 用能量包絡快速比對
        win = 160
        def env(x): return np.sqrt(np.convolve(x * x, np.ones(win) / win, 'valid'))[::win]
        e1, e2 = env(c), env(seg)
        sc = [np.dot(e1, e2[k:k + len(e1)]) / (np.linalg.norm(e2[k:k + len(e1)]) + 1e-6) for k in range(0, len(e2) - len(e1))]
        k = int(np.argmax(sc)) * win
        a = (pos + k) / SR; d = dur(out / f'{n}.mp3')
        starts.append((n, a, d)); pos = pos + k + int(d * SR * 0.8)
    for i, (n, a, d) in enumerate(starts):
        prev_speech_end = starts[i - 1][1] + starts[i - 1][2] - 0.1 if i else 0
        na = max(prev_speech_end + 0.03, a - LEAD, 0)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(raw),'-ss',f'{na:.3f}','-to',f'{a + d:.3f}','-ac','1','-b:a','64k',str(out / f'{n}.mp3')], check=True)
        if n in ('bn_here', 'sc_here', 'fi_w_school', 'fi_w_shop') or i < 2: print(g, n, f'a={a:.2f} lead={a - na:.2f}')
