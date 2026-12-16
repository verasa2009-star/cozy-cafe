# 英語小店長

給小朋友玩的英語學習小遊戲，用手機或電腦的瀏覽器就能玩。
網址：https://verasa2009-star.github.io/cozy-cafe/

## 遊戲
### ☕ Cozy Café（`cafe/`）
1. 🥤 認單字：聽飲料的英文，按嘴巴跟著念
2. 🛒 輸送帶：聽客人要什麼，對的往右滑、錯的往左滑
3. 👄 開口說：看客人在想什麼，說出 "Would you like some ...?"
4. 🔤 喜從天降：移動大咖啡杯，接住正確的字母拼出單字

### 🍝 快樂小餐廳（`restaurant/`）— 製作中
菜色：steak、pasta、pizza、salad；句型：Would you like ...?
1. 👂 聽：點黑板菜單聽英文，再聽客人點餐，把對的菜拖到桌上 ✅
2. 👄 說：製作中
3. 📖 讀：製作中
4. ✏️ 寫：製作中

## 檔案說明
- `index.html`：首頁選單（由 `src/hub.html` 複製過來）
- `cafe/index.html`、`restaurant/index.html`：遊戲本體（圖片和配音都包在裡面）
- `src/<遊戲>/template.html`：遊戲的原始程式碼，要修改遊戲請改這裡
- `src/build.py`：產生上面所有的 html 檔
- `images/`：角色圖片
- `audio/cafe/`、`audio/restaurant/`：配音（中文：ElevenLabs Kate；英文：ElevenLabs Serena）
- `audio/split.py`：把一段錄音依停頓切成多個配音檔的小工具

## 修改後重新產生網頁
```
python3 src/build.py
```

配音：ElevenLabs
