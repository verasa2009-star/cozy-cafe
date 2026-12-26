# 產生網站上的所有頁面：
#   index.html            ← 首頁選單（src/hub.html）
#   cafe/index.html       ← 咖啡廳遊戲（src/cafe/template.html）
#   restaurant/index.html ← 餐廳遊戲（src/restaurant/template.html）
#   station/index.html    ← 火車站遊戲（src/station/template.html）
#   hotel/index.html      ← 飯店遊戲（src/hotel/template.html）
#   cinema/index.html     ← 電影院遊戲（src/cinema/template.html）
#   zoo/index.html        ← 動物園遊戲（src/zoo/template.html）
#   icecream/index.html   ← 冰淇淋店遊戲（src/icecream/template.html）
#   hospital/index.html   ← 醫院遊戲（src/hospital/template.html）
#   airport/index.html    ← 機場遊戲（src/airport/template.html）
#   market/index.html     ← 市場遊戲（src/market/template.html）
#   shop/index.html       ← 商店（src/shop/template.html），用遊戲賺的金幣買衣服
# 所有頁面共用 src/wallet.js（金幣錢包）。
# 每個遊戲用到的角色圖片和配音，用網址（../images/…、../audio/…）載入。
import base64, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent

def data_url(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode()

# 圖和配音改成用網址載入（不再整包塞進 html）：頁面馬上出現，圖片同時下載，第二次打開還有快取。
# ?v= 是檔案內容的指紋，圖換了網址就變，手機才不會一直用舊圖。
import hashlib
def file_url(path, mime=None):
    v = hashlib.md5(path.read_bytes()).hexdigest()[:8]
    return '../' + path.relative_to(root).as_posix() + '?v=' + v

LETTERS = ['l_' + c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ']   # 咖啡廳錄好的字母（拼字關卡共用）
KIDS = ['kids/girl', 'kids/boy', 'kids/girl_pink', 'kids/girl_mint', 'kids/girl_strawberry',
        'kids/boy_caramel', 'kids/boy_blueberry', 'kids/boy_matcha', 'kids/boy_pilot', 'kids/girl_pilotg',
        'kids/boy_sun', 'kids/boy_pilot_sun', 'kids/girl_pilotg_sun']   # 玩家的小店長（原本的制服＋買來的衣服）
BAGS = ['kids/bag_' + c for c in ['pink', 'mint', 'strawberry', 'caramel', 'blueberry', 'matcha']]   # 商店的包包
GAMES = {
    'cafe': {
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig', 'cupgirl',
                   'cafe3d/wall', 'cafe3d/counter', 'cafe3d/table', 'cafe3d/storefront'] + KIDS,
        'audio': [('cafe', None)],
    },
    'restaurant': {
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS,
        # 餐廳自己的配音，加上和咖啡廳共用的兩句中文
        'audio': [('restaurant', None), ('cafe', ['zh_retry', 'zh_clear', 'yes_please',
                                                   'l_A', 'l_E', 'l_I', 'l_K', 'l_L', 'l_T'])],
    },
    'station': {
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS,
        'audio': [('station', None), ('cafe', ['zh_retry', 'zh_clear'])],
    },
    'hotel': {
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['hotel/lobby'] + ['hotel/act_' + a for a in ['skiing', 'hiking', 'fishing', 'snorkeling']]
                  + ['hotel/bow_flat', 'hotel/arrow_up', 'hotel/target_clean'],
        'audio': [('hotel', None), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'])],
    },
    'cinema': {
        # 電影海報：images/cinema/ 裡有的圖（mv_action.webp …）會自動包進來，沒有的先用表情符號
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['cinema/' + p.stem for p in sorted((root / 'images' / 'cinema').glob('*.webp'))],
        'audio': [('cinema', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'])],
    },
    'zoo': {
        # 動物園：images/zoo/a_<動物>.webp（無尾熊、袋熊、台灣黑熊、小熊貓、樹懶、狐獴）
        'images': ['penguin', 'frog', 'chick', 'pig'] + KIDS
                  + ['zoo/' + p.stem for p in sorted((root / 'images' / 'zoo').glob('*.webp'))],
        'audio': [('zoo', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'])],
    },
    'icecream': {
        # 冰淇淋店：images/icecream/ 甜筒 ic_<口味>、冰淇淋球 sc_<口味>、空甜筒 ic_cone、店門口 front
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['icecream/' + p.stem for p in sorted((root / 'images' / 'icecream').glob('*.webp'))],
        'audio': [('icecream', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'])],
    },
    'hospital': {
        # 醫院：images/hospital/ 身體部位 p_<部位>、病人 sick_/well_<部位>、診療室 clinic、醫院門口 front
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['hospital/' + p.stem for p in sorted((root / 'images' / 'hospital').glob('*.webp'))],
        'audio': [('hospital', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'] + LETTERS)],
    },
    'airport': {
        # 機場：images/airport/ 明信片 place_<國家>、國旗 flag_<國家>、行李 bag_<顏色>、飛機 plane、報到櫃台 counter、行李轉盤 carousel、制服 crew_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['airport/' + p.stem for p in sorted((root / 'images' / 'airport').glob('*.webp'))],
        'audio': [('airport', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear'] + LETTERS)],
    },
    'market': {
        # 市場：images/market/ 蔬果 it_<名稱>、菜籃 basket、收銀機 register、金幣 coins、攤位 stall、圍裙小主人公 seller_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['market/' + p.stem for p in sorted((root / 'images' / 'market').glob('*.webp'))],
        'audio': [('market', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'] + LETTERS)],
    },
    'flower': {
        # 花店：images/flower/ 花 it_<名稱>、包花紙 wrap、小卡片 card、店內 stall、花店裝小主人公 seller_<girl|boy>；金幣借用市場的
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS + ['market/coins']
                  + ['flower/' + p.stem for p in sorted((root / 'images' / 'flower').glob('*.webp'))],
        'audio': [('flower', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'] + LETTERS)],
    },
    'toys': {
        # 玩具店：images/toys/ 玩具 it_<名稱>、禮物盒 giftbox、包好的禮物 gift、店內 stall、玩具店裝小主人公 seller_<girl|boy>；金幣借用市場的
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS + ['market/coins']
                  + ['toys/' + p.stem for p in sorted((root / 'images' / 'toys').glob('*.webp'))],
        'audio': [('toys', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear', 'yes_please'] + LETTERS)],
    },
    'thief': {
        # 突發事件：抓小偷。images/thief/ 小偷 thief_run/thief_caught、兔子太太 victim、跑步 run_<girl|boy>、手銬 cuffs、市長 mayor、徽章 badge、街道 street、頒獎台 stage
        'images': KIDS + ['thief/' + p.stem for p in sorted((root / 'images' / 'thief').glob('*.webp'))],
        'audio': [('cafe', LETTERS)],
    },
    'bank': {
        # 銀行：images/bank/ 鈔票 money_<ten|twenty|fifty|hundred>、金庫架子 vault、小豬撲滿 piggy、大廳 counter、門口 front、行員裝 crew_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['bank/' + p.stem for p in sorted((root / 'images' / 'bank').glob('*.webp'))],
        'audio': [('bank', None), ('hotel', ['h_no']), ('cafe', ['zh_retry', 'zh_clear'] + LETTERS)],
    },
    'school': {
        # 學校：images/school/ 文具 item_<pencil|eraser|ruler|crayon>、置物櫃 cubby、書包 bag、教室 counter、校門 front、制服 crew_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['school/' + p.stem for p in sorted((root / 'images' / 'school').glob('*.webp'))],
        'audio': [('school', None), ('hotel', ['h_no']), ('cafe', ['zh_retry', 'zh_clear'] + LETTERS)],
    },
    'library': {
        # 圖書館：images/library/ 書 book_<主題>、書架 shelf、推車 cart、櫃台 counter、門口 front、館員裝 crew_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['library/' + p.stem for p in sorted((root / 'images' / 'library').glob('*.webp'))],
        'audio': [('library', None), ('hotel', ['h_no']), ('cafe', ['zh_retry', 'zh_clear'] + LETTERS)],
    },
    'fire': {
        # 消防局：images/fire/ 地方 place_<名稱>、火焰 flame、消防車 truck、水花 water、車庫 counter、門口 front、消防員裝 crew_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['fire/' + p.stem for p in sorted((root / 'images' / 'fire').glob('*.webp'))],
        'audio': [('fire', None), ('hotel', ['h_no']), ('cafe', ['zh_retry', 'zh_clear'] + LETTERS)],
    },
    'detective': {
        # 警察局・偵訊室：images/detective/ 嫌疑人 suspect_<hat|glasses|scarf|beard|bag|boots>、證據板 board、偵訊室 counter、門口 front、偵探裝 crew_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS
                  + ['detective/' + p.stem for p in sorted((root / 'images' / 'detective').glob('*.webp'))],
        'audio': [('detective', None), ('hotel', ['h_no']), ('cafe', ['zh_retry', 'zh_clear'] + LETTERS)],
    },
    'policehall': {
        # 警察局大廳：images/policehall/ 大廳 lobby、門 door、局長 chief
        'images': KIDS + ['policehall/' + p.stem for p in sorted((root / 'images' / 'policehall').glob('*.webp'))],
        'audio': [],
    },
    'police': {
        # 警察局（失物招領）：images/police/ 失物 it_<名稱>、箱子 box、桌子 table、失物單 form、局裡 stall、門口 front、警察裝小主人公 seller_<girl|boy>
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS + ['market/coins']
                  + ['police/' + p.stem for p in sorted((root / 'images' / 'police').glob('*.webp'))],
        'audio': [('police', None), ('hotel', ['h_no', 'h_thanks']), ('cafe', ['zh_retry', 'zh_clear'] + LETTERS)],
    },
    'home': {
        # 我的家：images/home/room_<裝潢>.webp（娃娃屋圖），小主人穿的衣服、配件、寵物
        'images': KIDS + ['home/' + p.stem for p in sorted((root / 'images' / 'home').glob('*.webp'))]
                  + ['pets/' + p.stem for p in sorted((root / 'images' / 'pets').glob('*.webp'))]
                  + ['acc/' + p.stem for p in sorted((root / 'images' / 'acc').glob('*.webp'))],
        'audio': [],
    },
    'town': {
        # 小鎮地圖：動物居民、小店長、交通工具；images/town/b_<建築>.webp 有圖就用圖，沒有就畫方塊
        'images': ['penguin', 'frog', 'chick', 'koala', 'pig'] + KIDS + [k + '_back' for k in KIDS if not k.endswith('_sun')]   # 背面：往遠處走的時候用
                  + [k + d for k in KIDS if not k.endswith('_sun') for d in ('_front_right', '_back_right')]   # 斜角走路（圖是面向左，往右走時翻過來）
                  + ['vehicles/' + p.stem for p in sorted((root / 'images' / 'vehicles').glob('*.webp'))]
                  + ['town/' + p.stem for p in sorted((root / 'images' / 'town').glob('*.webp'))]
                  + ['pets/' + p.stem for p in sorted((root / 'images' / 'pets').glob('*.webp'))]   # 寵物：跟在小店長後面
                  + ['acc/' + p.stem for p in sorted((root / 'images' / 'acc').glob('*.webp'))]   # 配件：小店長戴
                  + ['food/' + p.stem for p in sorted((root / 'images' / 'food').glob('*.webp'))]
                  + ['thief/thief_run', 'thief/victim'],   # 突發事件：抓小偷
        'audio': [],
    },
    'bakery': {
        # 麵包店：生日限量蛋糕（每個有點蠟燭、吹熄兩張圖）
        'images': KIDS + ['bakery/' + p.stem for p in sorted((root / 'images' / 'bakery').glob('*.webp'))],
        'audio': [],
    },
    'shop': {
        'images': KIDS + ['kids/pink', 'kids/mint', 'kids/strawberry', 'kids/caramel', 'kids/blueberry', 'kids/matcha', 'kids/pilot', 'kids/pilotg'] + BAGS
                  + ['vehicles/' + v for v in ['bike', 'scooter', 'car', 'plane', 'spaceship']]
                  + ['pets/' + p.stem for p in sorted((root / 'images' / 'pets').glob('*.webp'))]
                  + ['acc/' + p.stem for p in sorted((root / 'images' / 'acc').glob('*.webp'))]   # 配件：小店長戴
                  + ['food/' + p.stem for p in sorted((root / 'images' / 'food').glob('*.webp'))],   # 寵物零食
        'audio': [('shop', None)],
    },
}
WALLET = (root / 'src' / 'wallet.js').read_text(encoding='utf-8')

for game, cfg in GAMES.items():
    imgs = {pathlib.Path(n).name: file_url(root / 'images' / f'{n}.webp') for n in cfg['images']}
    audio = {}
    for folder, only in cfg['audio']:
        for f in sorted((root / 'audio' / folder).glob('*.mp3')):
            if only is None or f.stem in only:
                audio[f.stem] = file_url(f)
    tpl = (root / 'src' / game / 'template.html').read_text(encoding='utf-8')
    assert '/*AUDIO*/' in tpl and '/*WALLET*/' in tpl, game
    out = (tpl.replace('/*IMAGES*/', json.dumps(imgs, indent=6)).replace('/*AUDIO*/', json.dumps(audio, indent=6))
              .replace('/*WALLET*/', WALLET))
    (root / game).mkdir(exist_ok=True)
    (root / game / 'index.html').write_text(out, encoding='utf-8')
    print(f'{game}/index.html', len(out.encode()) // 1024, 'KB,', len(audio), 'audio clips')

hub = (root / 'src' / 'hub.html').read_text(encoding='utf-8')
assert '/*WALLET*/' in hub
(root / 'index.html').write_text(hub.replace('/*WALLET*/', WALLET), encoding='utf-8')
print('index.html (menu)')
