# 把 images/ 的角色圖片和 audio/clips/ 的配音內嵌進 template.html，輸出成單一檔案 index.html
import base64, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
imgs = {}
for name in ['penguin', 'frog', 'chick', 'koala', 'pig', 'cupgirl']:
    data = (root / 'images' / f'{name}.webp').read_bytes()
    imgs[name] = 'data:image/webp;base64,' + base64.b64encode(data).decode()
audio = {}
for f in sorted((root / 'audio' / 'clips').glob('*.mp3')):
    audio[f.stem] = 'data:audio/mpeg;base64,' + base64.b64encode(f.read_bytes()).decode()
tpl = (root / 'src' / 'template.html').read_text(encoding='utf-8')
assert '/*IMAGES*/' in tpl and '/*AUDIO*/' in tpl
out = tpl.replace('/*IMAGES*/', json.dumps(imgs, indent=6)).replace('/*AUDIO*/', json.dumps(audio, indent=6))
(root / 'index.html').write_text(out, encoding='utf-8')
print('index.html', len(out.encode()) // 1024, 'KB,', len(audio), 'audio clips:', ', '.join(audio))
