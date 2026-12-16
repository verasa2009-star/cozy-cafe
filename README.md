# Cozy Café 英語小店長

給小朋友玩的英語學習小遊戲，用手機或電腦的瀏覽器就能玩。

## 四個關卡
1. 🥤 認單字：聽飲料的英文，按嘴巴跟著念
2. 🛒 輸送帶：聽客人要什麼，對的往右滑、錯的往左滑
3. 👄 開口說：看客人在想什麼，說出 "Would you like some ...?"
4. 🔤 喜從天降：移動大咖啡杯，接住正確的字母拼出單字

## 檔案說明
- `index.html`：遊戲本體（圖片和配音都已經包在裡面），GitHub Pages 直接顯示這個檔案
- `src/template.html`：遊戲的原始程式碼，要修改遊戲請改這個檔案
- `src/build.py`：把 `images/` 和 `audio/clips/` 包進 `template.html`，產生 `index.html`
- `images/`：角色圖片
- `audio/clips/`：配音（中文：ElevenLabs Kate；英文：ElevenLabs Serena）
- `audio/split.py`：把一段錄音依停頓切成多個配音檔的小工具

## 修改後重新產生 index.html
```
python3 src/build.py
```

配音：ElevenLabs
