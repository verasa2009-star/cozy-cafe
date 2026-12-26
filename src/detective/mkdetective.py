# 從 src/fire/template.html 做出 src/detective/template.html（警察局・偵訊室：He has glasses!）
import re, pathlib
R = pathlib.Path('/home/user/cozy-cafe')
t = (R / 'src/fire/template.html').read_text(encoding='utf-8')
def rep(a, b, cnt=1, regex=False):
    global t
    n = len(re.findall(a, t, flags=re.S)) if regex else t.count(a)
    assert n, ('missing', a[:80])
    if cnt is not None: assert n == cnt, (a[:80], n)
    t = re.sub(a, lambda _m: b, t, flags=re.S) if regex else t.replace(a, b)

# ---------- 資料：六位嫌疑人，各有一個特徵 ----------
rep(r"const MOVIES = \[.*?\n    \];", """const MOVIES = [
      { id: 'hat', en: 'Red hat', full: 'a red hat', zh: '紅帽子', the: 'a red hat', art: '🧢', animal: '🦝', bg: 'linear-gradient(160deg, #FFF0F0, #FFC9C9)' },
      { id: 'glasses', en: 'Glasses', full: 'glasses', zh: '眼鏡', the: 'glasses', art: '👓', animal: '🦊', bg: 'linear-gradient(160deg, #F0F6FF, #C9DCFF)' },
      { id: 'scarf', en: 'Scarf', full: 'a scarf', zh: '圍巾', the: 'a scarf', art: '🧣', animal: '🐱', bg: 'linear-gradient(160deg, #FFF4EA, #FFD3AE)' },
      { id: 'beard', en: 'Beard', full: 'a beard', zh: '鬍子', the: 'a beard', art: '🧔', animal: '🐻', bg: 'linear-gradient(160deg, #F4FAEF, #D6EEC8)' },
      { id: 'bag', en: 'Big bag', full: 'a big bag', zh: '大包包', the: 'a big bag', art: '💰', animal: '🦦', bg: 'linear-gradient(160deg, #F5F0FF, #DCCBFA)' },
      { id: 'boots', en: 'Boots', full: 'boots', zh: '靴子', the: 'boots', art: '👢', animal: '🐺', bg: 'linear-gradient(160deg, #FFF8E0, #FFE39A)' }
    ];""", 1, True)
# 卡片：嫌疑人的圖；還沒有圖時用動物＋特徵
rep("""    const flameArt = cls => IMG.flame ? `<img class="${cls}" src="${IMG.flame}" alt="">` : `<span class="${cls}">🔥</span>`;
    function posterHTML(m, withTitle, fire) {
      const img = IMG['place_' + m.id];""", """    // 指紋卡（第 4 關）：白色小卡加上一圈一圈的指紋花紋
    const flameArt = cls => `<span class="${cls} fp-card"></span>`;
    function posterHTML(m, withTitle, fire) {
      fire = false;
      const img = IMG['suspect_' + m.id];""")
rep("const inner = img ? `<img class=\"mv-img ic\" src=\"${img}\" alt=\"\">` : `<span class=\"mv-art\">${m.art}</span>`;",
    "const inner = img ? `<img class=\"mv-img ic sus\" src=\"${img}\" alt=\"\">` : `<span class=\"mv-art\">${m.animal}<small class=\"mv-feat\">${m.art}</small></span>`;")
t = t.replace("IMG['place_' + m.id]", "IMG['suspect_' + m.id]")
rep("const wordClip = (m, talk) => en('fi_w_' + m.id, m.en + '.', 1, talk);", "const wordClip = (m, talk) => en('dt_w_' + m.id, m.en + '.', 1, talk);")
rep("const requestClip = (m, rate) => en('fi_q_' + m.id, `Help! There's a fire at ${m.the}!`, rate || 1, ['sayBub1']);",
    "const requestClip = (m, rate) => en('dt_q_' + m.id, `The thief has ${m.the}!`, rate || 1, ['sayBub1']);")
rep("const thanksClip = () => en('fi_hurry', 'Please hurry! Thank you, firefighter!', 1);", "const thanksClip = () => en('dt_thanks', \"That's him! Thank you, detective!\", 1);")
rep("'help there is theres fire at the a in school bank park farm zoo shop'", "'he has the thief a red big hat glasses scarf beard bag boots his him'")
rep("t.textContent = `🚒 💦 ${m.en.toUpperCase()}`;", "t.textContent = `🔍 ${m.art} ${m.en.toUpperCase()}`;")
# 第 2 關：看泡泡裡的嫌疑人，跟局長說 He has glasses!
rep("const askClip = (m, rate) => en('fi_ask_' + m.id, `There's a fire at ${m.the}!`, rate || 1, ['sayFrame2']);",
    "const askClip = (m, rate) => en('dt_ask_' + m.id, `He has ${m.the}!`, rate || 1, ['sayFrame2']);")
rep(r"const MOVIE_WORDS = \{.*?\n    \};", r"""const MOVIE_WORDS = {
      hat: /\bhats?\b|\bhad\b|\bhut\b|\bhot\b|\bred hat\b/,
      glasses: /\bglass(es)?\b|\bclasses\b|\bgrasses\b|\bglossy\b/,
      scarf: /\bscarfs?\b|\bscarves\b|\bscar\b|\bscuff\b|\bscarp\b/,
      beard: /\bbeards?\b|\bbeer\b|\bbeard's\b|\bbeered\b|\bbeared\b|\bbird\b/,
      bag: /\bbags?\b|\bback\b|\bbeg\b|\bbug\b|\bbig bag\b/,
      boots: /\bboots?\b|\bboot's\b|\bboats?\b|\bbook\b|\bbooth\b/
    };""", 1, True)
rep("const ASK_WORDS = /\\bfire\\b|\\bfires\\b|\\bfighter\\b|\\bfar\\b/;", "const ASK_WORDS = /\\bhas\\b|\\bhe\\b|\\bhe's\\b|\\bhis\\b|\\bhave\\b|\\bhad\\b|\\bthief\\b/;")
rep("""        ? `🗣️ There's a fire at ${m.the}!`
        : `🗣️ There's a fire at <span class="mini-mv">${posterHTML(m, false, true)}</span> !`;""",
    """        ? `🗣️ He has ${m.the}!`
        : `🗣️ He has <span class="mini-mv feat-mv">${m.art}</span> !`;""")
rep("$('sayFrame2').textContent = '🗣️ There\\'s a fire at …!';", "$('sayFrame2').textContent = '🗣️ He has …!';")
rep("short: `👍 ${m.en} 說對了！要說一整句喔：There's a fire at ${m.the}!`,", "short: `👍 ${m.en} 說對了！要說一整句喔：He has ${m.the}!`,")
rep("wrong: `🙅 我聽到「${texts[0]}」，失火的不是那裡喔！看看泡泡 💭`,", "wrong: `🙅 我聽到「${texts[0]}」，這位嫌疑人身上沒有這個喔！看看泡泡 💭`,")
rep("$('feedback-2').textContent = `🎉 There's a fire at ${m.the}!`;", "$('feedback-2').textContent = `🎉 He has ${m.the}!`;")
rep("en('fi_go', 'Fire truck, go go go!', 1, ['think2'])", "en('dt_go', \"Good job! Let's find him!\", 1, ['think2'])")
# 第 3 關：讀目擊者的線索卡
rep("const NOTE_DIRECT = m => `Help! There's a fire at ${m.the}!`;", "const NOTE_DIRECT = m => `The thief has ${m.the}.`;")
rep(r"const NOTE_CLUE = \{.*?\n    \};", """const NOTE_CLUE = {
      hat: ['He wears something red on his head.', 'It is on top of his head, and it is red.', 'Look at his head. It is red.'],
      glasses: ['He wears something on his eyes.', 'They help him see better.', 'Look at his eyes, not his head.'],
      scarf: ['He keeps his neck warm.', 'It is long and soft, around his neck.', 'Look at his neck. It is red and white.'],
      beard: ['He has white hair on his chin.', 'Look at his chin. It is big and white.', 'His face is very hairy.'],
      bag: ['He carries something big on his back.', 'He can put many things in it.', 'Look at his shoulder. It is brown and big.'],
      boots: ['Look at his feet. They are yellow.', 'He wears these on rainy days.', 'They are on his feet, not on his head.']
    };""", 1, True)
rep("$('feedback-3').textContent = q.clue ? '🔎 讀線索，猜猜哪裡失火了？' : '📖 ➜ 🚒';", "$('feedback-3').textContent = q.clue ? '🔎 讀線索，猜猜小偷是哪一位？' : '📖 ➜ 🔍';")
rep("'🙅 再讀一次報案單 📝 提示：想一想，哪個地方有這個？'", "'🙅 再讀一次線索卡 📝 提示：想一想，誰身上有這個？'")
# ---------- 第 4 關：比對指紋（證據板上的指紋卡） ----------
rep("// 救火：房子上有好幾團火，每團火有一個字母。照順序點對的火，消防車噴水滅火", "// 比對指紋：證據板上有好幾張指紋卡，每張有一個字母。照順序點對的卡，放大鏡照過去")
rep("const SPOTS = [[22, 22], [50, 16], [78, 22], [16, 46], [42, 42], [66, 46], [86, 44], [28, 68], [56, 66], [80, 68]];",
    "const SPOTS = [[19, 31], [34, 30], [49, 31], [64, 30], [19, 45], [34, 45.5], [49, 45], [64, 45.5], [19, 59], [34, 59.5], [49, 59], [64, 59.5]];   // 證據板軟木的範圍（圖的 x 6–82%、y 24–74%）")
rep("// 房子上放火：這個字的每個字母各一團，再加 2～3 團不相干的字母", "// 把指紋卡釘上證據板：這個字的每個字母各一張，再加 2～3 張不相干的字母")
rep("""      const img = IMG['suspect_' + m.id];
      $('fwBld').innerHTML = img ? `<img src="${img}" alt="">` : `<span class="fw-em">${m.art}</span>`;""",
    """      $('fwBld').innerHTML = IMG.board ? `<img src="${IMG.board}" alt="">` : '<span class="fw-cork"></span>';""")
rep("el.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';", "el.style.setProperty('--tilt', ((Math.random() - 0.5) * 14).toFixed(1) + 'deg');")
rep("// 消防車的水管噴水到 (x, y)（場景的 %）", "// 放大鏡照到 (x, y)（場景的 %）")
rep("const nx = 20, ny = 86;   // 水管口", "const nx = 14, ny = 88;   // 放大鏡的位置")
rep("        if (IMG.water) setTimeout(", "        if (false) setTimeout(")
rep("$('feedback-4').textContent = `💦 ${f.ch}！滅火成功，下一個字母～`;", "$('feedback-4').textContent = `🔍 ${f.ch}！指紋對上了，下一個字母～`;")
rep("// 噴錯了：火反而變大", "// 點錯了：指紋卡搖一搖")
rep("$('feedback-4').textContent = G.hint ? `🔥 ${f.ch} 不對，火變大了！ ➜ 找發光的 ${need}` : `🔥 ${f.ch} 不對，火變大了！再想想下一個字母`;",
    "$('feedback-4').textContent = G.hint ? `❌ ${f.ch} 的指紋對不上！ ➜ 找發光的 ${need}` : `❌ ${f.ch} 的指紋對不上！再想想下一個字母`;")
rep("$('feedback-4').textContent = G.hint ? '💦 點發光的火，照順序拼出地方！' : '🧠 自己想想下一個字母是哪一團火？';",
    "$('feedback-4').textContent = G.hint ? '🔍 點發光的指紋卡，照順序拼出線索！' : '🧠 自己想想下一個字母是哪一張卡？';")
rep("$('feedback-4').textContent = `🎉 ${m.art} ${curWord()}！火都滅了 🚒 ⭐+1`;", "$('feedback-4').textContent = `🎉 ${m.art} ${curWord()}！破案了 🔍 ⭐+1`;")
rep("en('fi_thanks', 'The fire is out! Thank you, firefighter!', 1)", "en('dt_found', 'We found the thief! Great job, detective!', 1)")
rep("$('feedback-4').textContent = '🏆 🚒 SCHOOL · BANK · PARK · FARM · ZOO · SHOP';", "$('feedback-4').textContent = '🏆 🔍 HAT · GLASSES · SCARF · BEARD · BAG · BOOTS';")
rep(r"const SPELL = \{.*?\n    \};", """const SPELL = {
      hat: { word: 'HAT' }, glasses: { word: 'GLASSES' }, scarf: { word: 'SCARF' },
      beard: { word: 'BEARD' }, bag: { word: 'BAG' }, boots: { word: 'BOOTS' }
    };""", 1, True)
rep("if (IMG.truck) { $('catchWrap').classList.add('has-truck'); $('catchWrap').style.setProperty('--truck', `url(${IMG.truck})`); }", "")
# ---------- 中文說明 ----------
rep(r"    const INTRO = \{.*?\n    \};", """    const INTRO = {
      '1a': { k: 'zh_dt_intro1a', t: '歡迎來到偵訊室！今天你是小偵探。先點點看這六位嫌疑人，聽聽他們身上的特徵，英文怎麼說！' },
      '1b': { k: 'zh_dt_intro1b', t: '目擊者來了！仔細聽，小偷身上有什麼？從指認牆上點出對的嫌疑人！' },
      2: { k: 'zh_dt_intro2', t: '第二關，換你報告！看看泡泡裡的特徵，按嘴巴按鈕，用英文告訴局長：He has，再加上特徵！' },
      3: { k: 'zh_dt_intro3', t: '第三關，讀一讀目擊者的線索卡！讀懂小偷身上有什麼，再點對的嫌疑人！' },
      4: { k: 'zh_dt_intro4', t: '最後一關，比對指紋！證據板上有好幾張指紋卡，每張都有一個字母。照順序點對的卡，拼出線索的英文！' }
    };""", 1, True)
for a, b in [('<title>快樂消防局 Happy Fire Station</title>', '<title>偵訊室 Detective Room</title>'),
             ('快樂消防局小消防員', '偵訊室小偵探'), ('快樂消防局', '偵訊室'), ('HAPPY FIRE STATION', 'DETECTIVE ROOM'), ('🚨 119', '🔍 LINEUP'),
             ('小消防員', '小偵探'), ('👆 點地方，聽英文！', '👆 點嫌疑人，聽英文！'),
             ('👂 聽哪裡失火了<br>👆 點對的地方，出動！', '👂 聽目擊者說小偷的樣子<br>👆 點對的嫌疑人'),
             ('💭 哪裡失火了？<br>按 <span class="inline-mouth"></span> 用英文大聲說！', '💭 小偷身上有什麼？<br>按 <span class="inline-mouth"></span> 用英文告訴局長！'),
             ('📖 讀報案單<br>👆 點失火的地方', '📖 讀目擊者的線索卡<br>👆 點對的嫌疑人'),
             ('💦 照順序點火，拼出地方！<br>🔥 點錯了火會變大', '🔍 照順序點指紋卡，拼出線索！<br>❌ 點錯了卡片會搖一搖'),
             ('👆 看火焰上的字母，照順序噴水', '👆 看指紋卡上的字母，照順序點'),
             ('<div class="feedback-box" id="feedback-4">🚒</div>', '<div class="feedback-box" id="feedback-4">🔍</div>'),
             ('aria-label="有人求救">🚨', 'aria-label="目擊者來了">🕵️'), ('alt="報案的人"', 'alt="目擊者"'), ('👆 點失火的地方', '👆 點對的嫌疑人'),
             ("content: '🚒';", "content: '🔍';"), ('🚒', '🔍')]:
    t = t.replace(a, b)
t = t.replace("'fi_", "'dt_").replace("zh_fi_", "zh_dt_")
t = t.replace('href="../town/"', 'href="../policehall/"').replace('aria-label="走出去，回到小鎮"', 'aria-label="回到警察局大廳"').replace('🚪 回小鎮', '🚪 回大廳')
# 顏色：消防紅 → 偵探咖啡
for a, b in [('#D62F2F', '#8B5E34'), ('#A61E22', '#5C3A1E'), ('214,47,47', '139,94,52'), ('214, 47, 47', '139, 94, 52')]:
    t = t.replace(a, b)
# ---------- 樣式 ----------
k = t.index("  </style>")
t = t[:k] + """    /* 偵訊室：嫌疑人卡片、證據板、指紋卡 */
    .mv .mv-img.sus { padding: 4% 10% 0; object-position: center bottom; }
    .mv .mv-art { position: relative; }
    .mv .mv-feat { position: absolute; right: -0.35em; bottom: -0.1em; font-size: 0.5em; }
    .mini-mv.feat-mv { font-size: 1.6em; vertical-align: middle; }
    .fire-wrap { background: linear-gradient(180deg, #EFE6DA 0%, #E5D6C2 100%); }
    .fw-bld { filter: none; left: 6%; right: 6%; top: 4%; bottom: 14%; }
    .fw-cork { width: 100%; height: 100%; border: 10px solid #9A6B3F; border-radius: 10px; box-sizing: border-box;
      background: radial-gradient(circle, rgba(120,70,30,0.18) 1px, transparent 1.5px) 0 0 / 9px 9px, #D9A86C; }
    .fire { width: 12%; aspect-ratio: 0.8; margin: -7.5% 0 0 -6%; animation: none; transform: rotate(var(--tilt, 0deg)); }
    .fire .fp-card { position: absolute; inset: 0; border-radius: 6px; background: #FFFDF6; box-shadow: 0 3px 6px rgba(0,0,0,0.25);
      background-image: repeating-radial-gradient(ellipse 40% 50% at 50% 58%, transparent 0 3px, rgba(120,130,160,0.35) 3px 4.5px); }
    .fire .fp-card::before { content: ''; position: absolute; left: 50%; top: -6%; width: 22%; aspect-ratio: 1; margin-left: -11%; border-radius: 50%; background: #E4573D; box-shadow: 0 2px 0 rgba(0,0,0,0.3); }
    .fire b { top: 58%; color: #5C3A1E; font-size: 1rem; }
    .fire.flare { animation: shakeCard 0.5s ease; }
    @keyframes shakeCard { 25% { transform: rotate(-12deg); } 50% { transform: rotate(10deg); } 75% { transform: rotate(-6deg); } }
    .fire.out { opacity: 0; transform: scale(1.4) rotate(0deg); }
    .fw-water { background: linear-gradient(90deg, rgba(255,230,140,0.0), rgba(255,236,160,0.95)); height: 16px; margin-top: -8px; box-shadow: 0 0 10px rgba(255,210,90,0.8); }
    .fw-water.miss { background: linear-gradient(90deg, rgba(255,230,140,0.0), rgba(255,160,140,0.7)); }
    .fw-truck { width: 22%; aspect-ratio: 1; }
    .fw-truck:empty::before { font-size: 3.4rem; left: 10%; }
""" + t[k:]
out = R / 'src/detective'; out.mkdir(exist_ok=True)
(out / 'template.html').write_text(t, encoding='utf-8')
print('leftover:', [w for w in ['消防', '失火', '地方', 'fire at', 'Fire', 'firefighter', "'fi_", 'school', 'SCHOOL', 'place_'] if w in t])
