# 英語小店長

給小朋友玩的英語學習小遊戲，用手機或電腦的瀏覽器就能玩。
網址：https://verasa2009-star.github.io/cozy-cafe/

## 遊戲
### ☕ Cozy Café（`cafe/`）
1. 🥤 認單字：聽飲料的英文，按嘴巴跟著念
2. 🛒 輸送帶：聽客人要什麼，對的往右滑、錯的往左滑
3. 👄 開口說：看客人在想什麼，說出 "Would you like some ...?"
4. 🔤 喜從天降：移動大咖啡杯，接住正確的字母拼出單字

### 🍝 快樂小餐廳（`restaurant/`）
菜色：steak、pasta、pizza、salad；句型：Would you like ...?
1. 👂 聽：點黑板菜單聽英文，再聽客人點餐，把對的菜拖到桌上 ✅
2. 👄 說：客人說 I'm hungry!，看托盤上的菜問 Would you like some ___?，客人想吃才說 Yes, please!
3. 📖 讀：看英文點餐單，把對的菜送上桌
4. ✏️ 寫：把畫著字母的餅乾依序送給客人，拼對了客人給小費

### 🚉 快樂火車站（`station/`）— 製作中
幫迷路的旅客指路：turn left、turn right、go straight、go upstairs、go downstairs；目的地是月台 1～7
1. 👂 聽：點路標聽五個用語，再聽站務員指路，按方向按鈕帶旅客走到月台 ✅
2. 👄 說：看地圖上亮起來的路線，開口說出怎麼走（例如 Go upstairs and turn left.） ✅
3. 📖 讀：讀旅客的英文紙條，在地圖上點出會走到哪個月台 ✅
4. ✏️ 寫：製作中

## 檔案說明
- `index.html`：首頁選單（由 `src/hub.html` 複製過來）
- `cafe/index.html`、`restaurant/index.html`、`station/index.html`：遊戲本體（圖片和配音都包在裡面）
- `src/<遊戲>/template.html`：遊戲的原始程式碼，要修改遊戲請改這裡
- `src/build.py`：產生上面所有的 html 檔
- `images/`：角色圖片
- `audio/cafe/`、`audio/restaurant/`、`audio/station/`、`audio/shop/`、`audio/hotel/`、`audio/cinema/`：配音（中文：ElevenLabs Kate；英文：ElevenLabs Clara）
- `audio/split.py`：把一段錄音依停頓切成多個配音檔的小工具

## 修改後重新產生網頁
```
python3 src/build.py
```

配音：ElevenLabs

## 🛍️ 快樂小商店 / 💼 皮夾 / 🏦 存摺
- 第一次進入會請玩家輸入名字、選擇男生或女生；玩家就是每個遊戲裡的小店長（動物們當客人）。
- 每顆 ⭐ = 1 🪙 薪水；餐廳小費 +1；火車站指錯路 −1（旅客爆哭）。金幣會掉進右上角皮夾。
- 點皮夾或「📒 存摺」可看每筆存入／支出／餘額。
- 商店：衣服 30／40／50 🪙、包包 20／25／30 🪙。買了之後再選「換上」或「背上」，小店長才會換裝、背包包。
- 錢存在這台裝置的瀏覽器裡（localStorage `happyTown.v1`）。
- 火車站第 4 關（寫）：看路線，用字母卡拼出紙條上缺的字，拼對得到車站紀念章，集滿 6 個完成。
- 快樂大飯店（大廳服務員）：skiing、hiking、fishing、snorkeling。第 1 關（聽）、第 2 關（說：看客人的想像泡泡，問 Do you want to go …?）、第 3 關（讀：讀客人的英文卡片，前 3 題寫活動名稱、後 3 題給線索，點對的門）、第 4 關（寫：拉弓射箭，依序射中字母拼出 4 個單字，最後領薪水）都已完成。
- 快樂電影院（小銷售員）：Action 動作片、Adventure 冒險片、Comedy 喜劇片、Drama 劇情片、Sci-fi（Science fiction）科幻片、Fantasy 奇幻片。第 1 關（聽：點海報聽英文，再聽客人想看什麼、點對的海報賣票）、第 2 關（說：看客人頭上的泡泡，問 Do you want to watch …?）、第 3 關（讀：讀客人的英文卡片，前 3 題寫電影種類、後 3 題給線索）、第 4 關（寫：爆米花機隨機跳出字母，照順序點對的字母拼出 6 個單字；每個字客人等 15 秒，剩 5 秒會不耐煩，時間到客人生氣走掉少 1 顆愛心，5 顆愛心用完這一關重玩並扣掉這一關賺的錢；全部拼完領薪水）。海報用的是使用者畫的電影院圖（`images/cinema/hall.webp`，海報切成 `mv_<種類>.webp`）；還沒錄的配音（`audio/cinema/` 的 c_w_、c_q_、c_ask_、zh_c_intro）先用瀏覽器語音。
- 共用程式：`src/wallet.js`（build 時注入各遊戲）。
