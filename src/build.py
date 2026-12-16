# 產生網站上的所有頁面：
#   index.html            ← 首頁選單（src/hub.html）
#   cafe/index.html       ← 咖啡廳遊戲（src/cafe/template.html）
#   restaurant/index.html ← 餐廳遊戲（src/restaurant/template.html）
# 每個遊戲會把用到的角色圖片和配音直接包進檔案裡，所以單獨一個 html 檔也能玩。
import base64, json, pathlib, shutil
root = pathlib.Path(__file__).resolve().parent.parent

def data_url(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode()

GAMES = {
    'cafe': {
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig', 'cupgirl',
                   'cafe3d/wall', 'cafe3d/counter', 'cafe3d/table', 'cafe3d/storefront'],
        'audio': [('cafe', None)],
    },
    'restaurant': {
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'],
        # 餐廳自己的配音，加上和咖啡廳共用的兩句中文
        'audio': [('restaurant', None), ('cafe', ['zh_retry', 'zh_clear', 'yes_please',
                                                   'l_A', 'l_E', 'l_I', 'l_K', 'l_L', 'l_T'])],
    },
    'station': {
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'],
        'audio': [('station', None), ('cafe', ['zh_retry', 'zh_clear'])],
    },
}

for game, cfg in GAMES.items():
    imgs = {pathlib.Path(n).name: data_url(root / 'images' / f'{n}.webp', 'image/webp') for n in cfg['images']}
    audio = {}
    for folder, only in cfg['audio']:
        for f in sorted((root / 'audio' / folder).glob('*.mp3')):
            if only is None or f.stem in only:
                audio[f.stem] = data_url(f, 'audio/mpeg')
    tpl = (root / 'src' / game / 'template.html').read_text(encoding='utf-8')
    assert '/*IMAGES*/' in tpl and '/*AUDIO*/' in tpl, game
    out = tpl.replace('/*IMAGES*/', json.dumps(imgs, indent=6)).replace('/*AUDIO*/', json.dumps(audio, indent=6))
    (root / game).mkdir(exist_ok=True)
    (root / game / 'index.html').write_text(out, encoding='utf-8')
    print(f'{game}/index.html', len(out.encode()) // 1024, 'KB,', len(audio), 'audio clips')

shutil.copyfile(root / 'src' / 'hub.html', root / 'index.html')
print('index.html (menu)')
