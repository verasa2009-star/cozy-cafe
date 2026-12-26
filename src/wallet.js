    /* =========================================================
       共用錢包＋存摺：咖啡廳、餐廳、火車站賺到的金幣都存在這裡，商店用來買衣服
       （存在這台手機/電腦的瀏覽器裡）
       ========================================================= */
    const Wallet = (() => {
      // 測試帳號：網址加 ?test=1 打開、?test=0 關掉。用另一份存檔，金幣無限、不用等四關都玩完
      const TEST = (() => { try {
        const q = new URLSearchParams(location.search).get('test');
        if (q === '1') localStorage.setItem('happyTown.test', '1');
        if (q === '0') localStorage.removeItem('happyTown.test');
        return localStorage.getItem('happyTown.test') === '1';
      } catch (e) { return false; } })();
      const TEST_COINS = 99999;
      const KEY = TEST ? 'happyTown.test.v1' : 'happyTown.v1';
      if (TEST) document.addEventListener('DOMContentLoaded', () => {
        const t = document.createElement('button');
        t.textContent = '🧪 測試帳號';
        t.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:9999;font:700 12px sans-serif;background:#7C4DFF;color:#fff;border:0;border-radius:999px;padding:5px 10px;opacity:.85;box-shadow:0 2px 6px rgba(0,0,0,.25)';
        t.onclick = () => { if (confirm('要離開測試帳號，回到原本的帳號嗎？')) { const u = new URL(location.href); u.searchParams.set('test', '0'); location.href = u.href; } };
        document.body.appendChild(t);
      });
      const PLACES = {
        cafe: '☕ 咖啡廳', restaurant: '🍝 餐廳', station: '🚉 火車站', hotel: '🏨 飯店', shop: '🛍️ 商店',
        cinema: '🎬 電影院', zoo: '🦁 動物園', icecream: '🍦 冰淇淋店', hospital: '🏥 醫院', bakery: '🥐 麵包店', town: '🗺️ 小鎮',
        airport: '✈️ 機場', market: '🥕 市場', flower: '💐 花店', home: '🏠 我的家', toys: '🧸 玩具店', police: '🚓 警察局', detective: '🔍 偵訊室', policehall: '🚓 警察局', fire: '🚒 消防局', library: '📚 圖書館', school: '🏫 學校', bank: '🏦 銀行', thief: '🦝 抓小偷'
      };
      const here = (location.pathname.match(/\/([a-z]+)\/(?:index\.html)?$/) || [])[1];   // 在哪個遊戲資料夾裡（首頁是 undefined）
      // 離線快取（sw.js）：圖片和配音存在手機裡，第二次打開就很快
      try { if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register((here ? '../' : '') + 'sw.js').catch(() => {}); } catch (e) {}
      let mem = null;
      function data() {
        if (mem) return mem;
        let d = null;
        try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        mem = Object.assign({ coins: 0, owned: [], wearing: null, name: '', gender: '', log: [], gift: false }, d || {});
        if (!Array.isArray(mem.log)) mem.log = [];
        if (TEST && !(mem.coins >= TEST_COINS / 2)) mem.coins = TEST_COINS;
        if (typeof mem.wearing !== 'string') mem.wearing = null;   // 舊版的格式
        return mem;
      }
      function save() {
        try { localStorage.setItem(KEY, JSON.stringify(data())); } catch (e) {}
      }

      /* ---------- 皮夾 ---------- */
      const WALLET_SVG = `<svg class="wl-icon" viewBox="0 0 64 56" aria-hidden="true">
        <path d="M10 14 L40 4 Q46 2 48 8 L50 14 Z" fill="#E9A23B" stroke="#5A3418" stroke-width="3" stroke-linejoin="round"/>
        <rect x="4" y="13" width="54" height="38" rx="9" fill="#B5652B" stroke="#5A3418" stroke-width="3"/>
        <path d="M4 22 Q31 27 58 22" fill="none" stroke="#8E4A1C" stroke-width="2.5"/>
        <rect x="38" y="27" width="22" height="14" rx="6" fill="#8E4A1C" stroke="#5A3418" stroke-width="3"/>
        <circle cx="47" cy="34" r="3.5" fill="#FFD166" stroke="#5A3418" stroke-width="2"/>
        <path d="M10 44 L30 44" stroke="#D98A4E" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 4"/>
      </svg>`;
      const COIN_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#FFD166" stroke="#B7791F" stroke-width="3"/>
        <circle cx="20" cy="20" r="11.5" fill="none" stroke="#F4B400" stroke-width="2.5"/>
        <path d="M17 13 L23 13 M20 13 L20 27 M16 27 L24 27" stroke="#B7791F" stroke-width="3" stroke-linecap="round"/>
        <path d="M9 14 Q12 8 18 7" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/></svg>`;
      let shown = null;   // 畫面上顯示的金額（金幣一枚一枚掉進去時慢慢增加）
      function render() {
        if (shown === null) shown = data().coins;
        document.querySelectorAll('[data-coins]').forEach(el => { el.textContent = shown; });
      }
      function setupBadges() {
        document.querySelectorAll('.wallet-badge').forEach(b => {
          if (b.dataset.ready) return;
          b.dataset.ready = '1';
          b.innerHTML = WALLET_SVG + '<span class="wl-num" data-coins>0</span>';
          b.removeAttribute('href');
          b.setAttribute('role', 'button');
          b.setAttribute('aria-label', '我的皮夾（打開存摺）');
          b.onclick = e => { e.preventDefault(); openBook(); };
        });
        render();
        if (!setupBadges.done) { setupBadges.done = true; tiredBlock(); }
      }
      // 找一個看得到的皮夾；捲到下面看不到的話，右上角暫時浮出一個小皮夾
      function visibleBadge() {
        const list = [...document.querySelectorAll('.wallet-badge:not(.wl-float)')];
        for (const b of list) {
          const r = b.getBoundingClientRect();
          if (r.width && r.bottom > 0 && r.top < innerHeight) return b;
        }
        let f = document.querySelector('.wl-float');
        if (!f) {
          f = document.createElement('div');
          f.className = 'coins-badge wallet-badge wl-float';
          document.body.appendChild(f);
          setupBadges();
        }
        f.classList.add('on');
        clearTimeout(f._t);
        f._t = setTimeout(() => f.classList.remove('on'), 2600);
        return f;
      }
      function bump(b, cls) {
        b.classList.remove('wl-bump', 'wl-sad');
        void b.offsetWidth;
        b.classList.add(cls);
      }
      // 賺錢：金幣從上面掉進皮夾；扣錢：金幣從皮夾飛出去
      function animate(n) {
        const b = visibleBadge();
        const icon = b.querySelector('.wl-icon') || b;
        const r = icon.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const drops = Math.min(Math.abs(n), 6);
        const each = n / drops;
        for (let i = 0; i < drops; i++) {
          setTimeout(() => {
            const c = document.createElement('div');
            c.className = 'wl-coin ' + (n > 0 ? 'in' : 'out');
            c.innerHTML = COIN_SVG;
            c.style.left = (cx + (n > 0 ? (i % 2 ? 8 : -8) : 0)) + 'px';
            c.style.top = cy + 'px';
            document.body.appendChild(c);
            setTimeout(() => {
              shown = Math.round(Math.max(0, shown + each));
              if (i === drops - 1) shown = data().coins;
              render();
              bump(b, n > 0 ? 'wl-bump' : 'wl-sad');
            }, n > 0 ? 520 : 60);
            setTimeout(() => c.remove(), 1000);
          }, i * 170);
        }
        const tag = document.createElement('div');
        tag.className = 'coin-float ' + (n > 0 ? 'plus' : 'minus');
        tag.textContent = (n > 0 ? '+' : '−') + Math.abs(n);
        tag.style.left = (r.right + 6) + 'px';
        tag.style.top = (r.bottom - 4) + 'px';
        document.body.appendChild(tag);
        setTimeout(() => tag.remove(), 1500);
      }
      // 存錢或花錢，同時記在存摺上（同一天、同一件事會合併成一行）
      function add(n, what) {
        if (n > 0) { const st = curStage(); if (st && SG.hearts[st] !== undefined) SG.earned[st] = (SG.earned[st] || 0) + n; }
        // 打工中：薪水先放進薪水袋，聽說讀寫四關都完成才存進皮夾
        if (inJob() && !JOB.paid) {
          if (jobDone()) payJob();
          else if (n > 0) { JOB.pot += n * JOB_RATE; drawJob(true); return n; }
          else if (n < 0 && JOB.pot > 0) { const take = Math.min(JOB.pot, -n * JOB_RATE); JOB.pot -= take; n = Math.min(0, n + Math.round(take / JOB_RATE)); drawJob(true); if (!n) return -take; }
        }
        const d = data();
        const before = d.coins;
        d.coins = Math.max(0, d.coins + n);
        if (TEST && d.coins < TEST_COINS / 2) d.coins = TEST_COINS;   // 測試帳號花不完
        const real = d.coins - before;
        if (real) {
          const note = (here && PLACES[here] ? PLACES[here] + ' ' : '') + (what || (real > 0 ? '薪水' : '支出'));
          const day = new Date().toISOString().slice(0, 10);
          const last = d.log[d.log.length - 1];
          if (last && last.note === note && last.day === day && Math.sign(last.amt) === Math.sign(real)) {
            last.amt += real;
            last.bal = d.coins;
          } else {
            d.log.push({ day, note, amt: real, bal: d.coins });
            if (d.log.length > 300) d.log.splice(0, d.log.length - 300);
          }
          save();
          if (shown === null) shown = before;
          animate(real);
        }
        return real;
      }

      /* ---------- 存摺 ---------- */
      function openBook() {
        const d = data();
        let box = document.querySelector('.bk-wrap');
        if (box) box.remove();
        box = document.createElement('div');
        box.className = 'bk-wrap';
        const rows = d.log.map(e => {
          const [, m, dd] = e.day.split('-');
          return `<tr><td>${Number(m)}/${Number(dd)}</td><td class="bk-note">${e.note}</td>` +
            `<td class="bk-in">${e.amt > 0 ? e.amt : ''}</td><td class="bk-out">${e.amt < 0 ? -e.amt : ''}</td><td>${e.bal}</td></tr>`;
        }).join('') || '<tr><td colspan="5" class="bk-empty">還沒有存錢紀錄，快去打工吧！ 💪</td></tr>';
        const inShop = here === 'shop';
        box.innerHTML = `<div class="bk">
          <div class="bk-cover"><span>🏦 快樂銀行</span><b>存 摺</b></div>
          <div class="bk-owner">戶名：<b>${d.name ? esc(d.name) : '小店長'}</b></div>
          <div class="bk-total">${WALLET_SVG}<span>存款</span><b>${d.coins}</b><span>🪙</span></div>
          <div class="bk-table"><table><thead><tr><th>日期</th><th>摘要</th><th>存入</th><th>支出</th><th>餘額</th></tr></thead><tbody>${rows}</tbody></table></div>
          <div class="bk-btns">${inShop ? '' : `<a class="bk-btn shop" href="${here ? '../' : ''}shop/">🛍️ 去商店</a>`}<button class="bk-btn close">關閉</button></div>
        </div>`;
        document.body.appendChild(box);
        const tbl = box.querySelector('.bk-table');
        tbl.scrollTop = tbl.scrollHeight;
        box.onclick = e => { if (e.target === box || e.target.classList.contains('close')) box.remove(); };
        const clip = (typeof AUDIO !== 'undefined' && AUDIO.zh_book) || null;
        try { new Audio(clip || (here ? '../' : '') + 'audio/shop/zh_book.mp3').play().catch(() => {}); } catch (e) {}
      }
      function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }

      // 目前小店長的樣子：girl / boy，換上買的衣服時是 girl_pink 這種
      function avatar() {
        const d = data();
        const g = d.gender || 'girl';
        return kidKey(d.wearing ? `${g}_${d.wearing}` : g);
      }
      // 戴太陽眼鏡時，有畫好「戴著眼鏡」的圖就直接換那張（不再另外疊眼鏡上去）
      const SUN_BAKED = new Set(['boy', 'boy_pilot', 'girl_pilotg']);
      function kidKey(key, over) {
        const a = Object.assign({}, data().acc || {}, over || {});
        return Object.values(a).includes('acc_sunglasses') && SUN_BAKED.has(key) ? key + '_sun' : key;
      }

      /* ---------- 第一次玩：寫名字、選男生或女生 ---------- */
      function askProfile(imgs, onDone) {
        const d = data();
        let box = document.querySelector('.pf-wrap');
        if (box) box.remove();
        box = document.createElement('div');
        box.className = 'pf-wrap';
        let gender = d.gender;
        box.innerHTML = `<div class="pf">
          <div class="pf-title">🌟 歡迎來當英語小店長！</div>
          <label class="pf-label">✏️ 寫下你的名字</label>
          <input class="pf-name" maxlength="8" placeholder="你的名字" value="${esc(d.name || '')}">
          <div class="pf-label">👇 你是…</div>
          <div class="pf-pick">
            <button class="pf-kid" data-g="girl"><img src="${imgs.girl}" alt=""><span>女生</span></button>
            <button class="pf-kid" data-g="boy"><img src="${imgs.boy}" alt=""><span>男生</span></button>
          </div>
          <button class="pf-go" disabled>開始打工 ▶</button>
        </div>`;
        document.body.appendChild(box);
        const input = box.querySelector('.pf-name'), go = box.querySelector('.pf-go');
        const refresh = () => {
          box.querySelectorAll('.pf-kid').forEach(k => k.classList.toggle('on', k.dataset.g === gender));
          go.disabled = !(input.value.trim() && gender);
        };
        box.querySelectorAll('.pf-kid').forEach(k => { k.onclick = () => { gender = k.dataset.g; refresh(); }; });
        input.oninput = refresh;
        refresh();
        let voiced = false;
        const voice = () => {
          if (voiced) return;
          voiced = true;
          const clip = (typeof AUDIO !== 'undefined' && AUDIO.zh_hello) || (here ? '../' : '') + 'audio/shop/zh_hello.mp3';
          try { new Audio(clip).play().catch(() => { voiced = false; }); } catch (e) {}
        };
        voice();
        box.addEventListener('pointerdown', voice);
        go.onclick = () => {
          const name = input.value.trim();
          if (!name || !gender) return;
          if (d.gender && d.gender !== gender) { d.wearing = null; d.bag = null; }   // 換了男生/女生，衣服也換回制服
          d.name = name;
          d.gender = gender;
          save();
          box.remove();
          if (onDone) onDone();
        };
      }
      function ensureProfile(imgs, onDone) {
        const d = data();
        if (d.name && d.gender) return false;
        askProfile(imgs, onDone);
        return true;
      }


      /* =========================================================
         「說」關卡的愛心：小朋友故意說奇怪的話（不是這一關句子裡的字）就扣一顆愛心，
         五顆都沒了，這一關要重玩，並扣掉這一關賺的金幣。
         遊戲要定義 SPEAK_VOCAB = { 關卡: ['這一關可以說的句子或字', …] }
         ========================================================= */
      /* =========================================================
         打工規矩：進來打工，聽、說、讀、寫四關都要玩過，才能領這次的薪水
         賺到的金幣先放在「薪水袋」，四關都完成才一次存進皮夾；半途出去，薪水袋就沒了
         ========================================================= */
      const JOB = { pot: 0, paid: false, el: null, timer: null };
      // 打工的薪水：每顆星 2.5 枚金幣 → 一關 6 顆星大約 15 枚，四關玩完大約 60 枚
      const JOB_RATE = 2.5;
      const potNow = () => Math.round(JOB.pot);
      const JOB_ICONS = { 1: '👂', 2: '👄', 3: '📖', 4: '✍️' };
      function inJob() {
        try { return !TEST && here && here !== 'shop' && typeof goStage === 'function' && typeof stageDone !== 'undefined' && !!document.getElementById('stage-4'); } catch (e) { return false; }
      }
      function jobDone() { try { return [1, 2, 3, 4].every(n => stageDone.has(n)); } catch (e) { return false; } }
      function drawJob(bump) {
        if (!inJob()) return;
        if (!JOB.el) {
          JOB.el = document.createElement('div'); JOB.el.className = 'job-pot';
          JOB.el.onclick = () => { try { ttsZhJob(JOB.paid ? '這次的薪水已經存進皮夾了！' : `薪水袋裡有 ${potNow()} 枚金幣。聽、說、讀、寫四關都玩完，才能把薪水存進皮夾喔！`); } catch (e) {} };
          document.body.appendChild(JOB.el);
        }
        let done = []; try { done = [1, 2, 3, 4].map(n => stageDone.has(n)); } catch (e) { done = [0, 0, 0, 0]; }
        JOB.el.classList.toggle('paid', JOB.paid);
        JOB.el.innerHTML = JOB.paid ? '💼 薪水已存進皮夾 ✔'
          : `<b>💼 ${potNow()}</b><span>${[1, 2, 3, 4].map((n, i) => `<i class="${done[i] ? 'ok' : ''}">${JOB_ICONS[n]}</i>`).join('')}</span>`;
        if (bump) { JOB.el.classList.remove('bump'); void JOB.el.offsetWidth; JOB.el.classList.add('bump'); }
      }
      function ttsZhJob(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; speechSynthesis.speak(u); } catch (e) {} }
      function payJob() {
        if (JOB.paid) return;
        JOB.paid = true;
        gameDone();
        const p = potNow(); JOB.pot = 0;
        drawJob();
        if (p > 0) {
          add(p, '薪水（聽說讀寫都完成）');
          const box = document.createElement('div'); box.className = 'job-done';
          const z = tired();
          box.innerHTML = `<div class="sg-card"><div class="sg-big">🎉</div><div>聽、說、讀、寫<br>四關都完成了！<br>薪水 🪙 ${p} 存進皮夾囉</div>` +
            (z ? `<div style="margin-top:8px">😴 好累喔，該回家休息了！</div><button type="button" onclick="location.href='../home/'">🏠 回家休息</button>` : `<button type="button">👍 好棒</button>`) + `</div>`;
          if (!z) box.querySelector('button').onclick = () => box.remove();
          document.body.appendChild(box);
          ttsZhJob(`四關都完成了！薪水 ${p} 枚金幣存進皮夾囉！` + (z ? '好累喔，該回家休息了！' : ''));
        }
      }
      /* ---------- 突發事件：今天玩完幾個遊戲、抓小偷 ---------- */
      const todayStr = () => { const t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); };
      function gameDone() {
        const d = data(), t = todayStr();
        if (d.playDay !== t) { d.playDay = t; d.gamesToday = 0; }
        d.gamesToday = (d.gamesToday || 0) + 1;
        d.sinceRest = (d.sinceRest || 0) + 1;
        save();
      }
      /* ---------- 體力：打工 3 次（聽說讀寫都完成）就累了，要回家找家具休息 ---------- */
      const REST_AFTER = 3;
      function energy() { return Math.max(0, REST_AFTER - (data().sinceRest || 0)); }
      function tired() { return energy() <= 0; }
      function rest() { data().sinceRest = 0; save(); }
      function tiredBlock() {
        if (!inJob() || !tired() || here === 'thief') return;
        const box = document.createElement('div'); box.className = 'job-done tired-block';
        box.innerHTML = `<div class="sg-card"><div class="sg-big">😴</div><div>好累喔！<br>已經打工 ${REST_AFTER} 次了<br>先回家休息一下吧！</div>` +
          `<div style="font-size:0.95rem;margin-top:6px;opacity:0.8">在家「🔎 找找看」找到 6 個家具<br>就休息好了，還有金幣喔</div>` +
          `<button type="button" onclick="location.href='../home/'">🏠 回家休息</button></div>`;
        document.body.appendChild(box);
        ttsZhJob('好累喔！先回家休息一下吧！');
      }
      function gamesToday() { const d = data(); return d.playDay === todayStr() ? (d.gamesToday || 0) : 0; }
      // 抓小偷：今天玩完 2 個遊戲後回到小鎮就會發生，一天最多一次
      function thiefDue() { return gamesToday() >= 2 && data().thiefDay !== todayStr(); }
      function thiefSeen() { data().thiefDay = todayStr(); save(); }
      function jobTick() {
        if (!inJob()) return;
        if (!JOB.paid && jobDone()) payJob();
        drawJob();
      }
      setTimeout(() => { if (inJob()) { drawJob(); JOB.timer = setInterval(jobTick, 700); } }, 0);
      // 薪水袋裡有錢、四關還沒玩完就要出去：先提醒
      document.addEventListener('click', e => {
        const a = e.target.closest && e.target.closest('a[href]');
        if (!a || !inJob() || JOB.paid || potNow() <= 0) return;
        if (!confirm(`現在出去的話，薪水袋裡的 🪙 ${potNow()} 就沒有了喔！\n聽、說、讀、寫四關都玩完才能領薪水。\n\n確定要出去嗎？`)) { e.preventDefault(); e.stopPropagation(); }
      }, true);

      const SG = { hearts: {}, earned: {}, el: {} };
      const FILLER = ("a an the and or so um umm uh uhh er ah oh ooh okay ok yes yeah yep no nope please thank thanks you your "
        + "hi hello hey sir madam mam maam miss mister excuse me i im i'm my it its is are was to of for some sorry wait what "
        + "well hmm mm let lets let's see think").split(' ');
      function curStage() { try { return typeof currentStage === 'number' ? currentStage : null; } catch (e) { return null; } }
      function vocabOf(stage) {
        try { return (typeof SPEAK_VOCAB !== 'undefined' && SPEAK_VOCAB[stage]) || null; } catch (e) { return null; }
      }
      function lev(a, b) {
        const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
        for (let j = 1; j <= n; j++) d[0][j] = j;
        for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
          d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        return d[m][n];
      }
      // 回傳最像正常回答的那一個辨識結果裡，「不該出現的字」
      function oddWords(texts, vocab) {
        const allowed = new Set(FILLER);
        vocab.join(' ').toLowerCase().split(/[^a-z']+/).forEach(w => { if (w) allowed.add(w); });
        const list = [...allowed].filter(w => w.length >= 3);
        const ok = w => w.length <= 2 || allowed.has(w) || list.some(a => {
          if (w.length >= 4 && a.length >= 4 && (a.startsWith(w) || w.startsWith(a))) return true;
          return 1 - lev(w, a) / Math.max(w.length, a.length) >= 0.7;   // 發音不準、聽錯一點點不算
        });
        let best = null;
        texts.forEach(t => {
          const odd = String(t).toLowerCase().split(/[^a-z']+/).filter(w => w && !ok(w));
          if (best === null || odd.length < best.length) best = odd;
        });
        return best || [];
      }
      function heartsEl(stage) {
        if (SG.el[stage] && document.body.contains(SG.el[stage])) return SG.el[stage];
        const sec = document.getElementById('stage-' + stage);
        if (!sec) return null;
        const el = document.createElement('div');
        el.className = 'sg-hearts';
        el.setAttribute('aria-label', '愛心');
        sec.insertBefore(el, sec.firstChild);
        SG.el[stage] = el;
        return el;
      }
      function drawHearts(stage, breakIdx) {
        const el = heartsEl(stage); if (!el) return;
        const h = SG.hearts[stage];
        el.innerHTML = '<small>說英文愛心</small>' + [0, 1, 2, 3, 4].map(i =>
          `<span class="${i >= h ? 'lost' : ''}${i === breakIdx ? ' breaking' : ''}">${i >= h ? '🤍' : '❤️'}</span>`).join('');
      }
      // 遊戲的 goStage() 每次進一關都會呼叫
      function speakReset(stage) {
        document.querySelector('.sg-over')?.remove();
        if (!vocabOf(stage)) return;
        SG.hearts[stage] = 5; SG.earned[stage] = 0;
        drawHearts(stage);
      }
      function buzz() {
        try {
          const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
          const ac = buzz.ac || (buzz.ac = new C()), o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(220, ac.currentTime); o.frequency.linearRampToValueAtTime(140, ac.currentTime + 0.35);
          g.gain.setValueAtTime(0.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.4);
          o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.4);
        } catch (e) {}
      }
      // 在 listenOnce 聽到話以後先檢查；說了奇怪的話回傳 true（遊戲就不用再判斷對錯）
      function speakGuard(stage, texts, fbEl) {
        const vocab = vocabOf(stage);
        if (!vocab || !texts.length) return false;
        if (SG.hearts[stage] === undefined) speakReset(stage);
        const odd = oddWords(texts, vocab);
        if (!odd.length) return false;
        SG.hearts[stage] = Math.max(0, SG.hearts[stage] - 1);
        const left = SG.hearts[stage];
        drawHearts(stage, left);
        buzz();
        if (fbEl) fbEl.textContent = `🙉 我聽到奇怪的話「${odd.slice(0, 3).join(' ')}」！要好好說英文喔 💔` + (left ? ` 還有 ${left} 顆愛心` : '');
        try { const b = document.querySelector('#stage-' + stage + ' .mic-btn, #micBtn' + stage); b && b.classList.add('nudge'); } catch (e) {}
        if (left <= 0) setTimeout(() => speakOver(stage), 900);
        return true;
      }
      function speakOver(stage) {
        const lose = SG.earned[stage] || 0;
        SG.earned[stage] = 0;
        if (lose > 0) { try { if (typeof addStars === 'function') addStars(-lose); else add(-lose, '愛心用完了'); } catch (e) { add(-lose, '愛心用完了'); } }
        const box = document.createElement('div');
        box.className = 'sg-over';
        box.innerHTML = `<div class="sg-card"><div class="sg-big">💔</div><div>愛心用完了！<br>說英文的時候不可以亂說話喔<br>這一關要重玩${lose > 0 ? `<br>扣掉這一關賺的 🪙 ${lose}` : ''}</div>
          <button type="button">🔄 重玩這一關</button></div>`;
        box.querySelector('button').onclick = () => { box.remove(); try { goStage(stage); } catch (e) { location.reload(); } };
        document.body.appendChild(box);
      }
      const css = document.createElement('style');
      css.textContent = `
        img.me { object-fit: contain; object-position: 50% 100%; }
        .job-pot { position: fixed; right: 8px; bottom: 12px; z-index: 8998; display: flex; align-items: center; gap: 5px;
          background: #FFF8E1; border: 3px solid #F4B400; border-radius: 99px; padding: 3px 10px; box-shadow: 0 3px 8px rgba(0,0,0,0.2);
          font-weight: 900; color: #7A4B00; cursor: pointer; font-size: 0.95rem; line-height: 1.2; opacity: 0.95; }
        .job-pot span { display: flex; gap: 1px; font-size: 0.95rem; }
        .job-pot i { font-style: normal; filter: grayscale(1); opacity: 0.35; }
        .job-pot i.ok { filter: none; opacity: 1; }
        .job-pot small { font-size: 0.66rem; color: #A0761F; }
        .job-pot.paid { background: #E3F6EC; border-color: #2D9F6F; color: #1F6E4D; font-size: 0.85rem; }
        .job-pot.bump { animation: jobBump 0.45s ease; }
        @keyframes jobBump { 40% { transform: scale(1.15); } }
        .job-done { position: fixed; inset: 0; z-index: 400; background: rgba(40,30,10,0.5); display: flex; align-items: center; justify-content: center; padding: 20px; }
        .job-done .sg-card button { background: #2D9F6F; }
        .sg-hearts { display: flex; justify-content: flex-end; align-items: center; gap: 1px; font-size: 1.15rem; margin: 0 0 4px; }
        .sg-hearts small { font-size: 0.7rem; color: #9A7B6A; font-weight: 800; margin-right: 4px; }
        .sg-hearts span { display: inline-block; transition: all 0.3s; }
        .sg-hearts span.lost { filter: grayscale(1); opacity: 0.35; }
        .sg-hearts span.breaking { animation: sgBreak 0.9s ease; }
        @keyframes sgBreak { 30% { transform: scale(1.6) rotate(-15deg); } 60% { transform: scale(0.7) rotate(10deg); } }
        .sg-over { position: fixed; inset: 0; z-index: 400; background: rgba(40,20,30,0.55); display: flex; align-items: center; justify-content: center; padding: 20px; }
        .sg-card { background: #FFF; border-radius: 24px; padding: 22px 20px; text-align: center; font-weight: 800; font-size: 1.1rem; color: #4A3428;
          line-height: 1.6; max-width: 320px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); }
        .sg-big { font-size: 3rem; }
        .sg-card button { margin-top: 12px; border: none; border-radius: 99px; background: #E63946; color: #FFF; font-weight: 900; font-size: 1.1rem;
          padding: 10px 22px; font-family: inherit; box-shadow: 0 4px 0 rgba(0,0,0,0.25); cursor: pointer; }
        .wallet-badge { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; text-decoration: none; color: inherit;
          padding-left: 6px !important; user-select: none; }
        .wallet-badge .wl-icon { width: 30px; height: 26px; flex-shrink: 0; filter: drop-shadow(0 2px 0 rgba(0,0,0,0.2)); }
        .wallet-badge .wl-num { font-weight: 900; min-width: 1.2em; text-align: left; }
        .wallet-badge.wl-bump .wl-icon { animation: wlBump 0.35s ease; }
        .wallet-badge.wl-sad { animation: wlSad 0.5s ease; }
        @keyframes wlBump { 40% { transform: scale(1.25, 0.85); } 70% { transform: scale(0.95, 1.1); } }
        @keyframes wlSad { 20%, 60% { transform: translateX(-5px); } 40%, 80% { transform: translateX(5px); } }
        .wl-float { position: fixed; top: 10px; right: 10px; z-index: 300; background: #3D2A5C !important; color: #FFF;
          padding: 5px 12px; border-radius: 99px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          transform: translateY(-80px); transition: transform 0.3s ease; }
        .wl-float.on { transform: none; }
        .wl-coin { position: fixed; width: 26px; height: 26px; margin: -13px 0 0 -13px; z-index: 310; pointer-events: none; }
        .wl-coin svg { width: 100%; height: 100%; display: block; }
        .wl-coin.in { animation: wlDrop 0.55s cubic-bezier(0.5, 0, 0.9, 0.6) forwards; }
        .wl-coin.out { animation: wlFly 0.9s ease-out forwards; }
        @keyframes wlDrop { 0% { transform: translateY(-120px) rotateY(0deg) scale(1.1); opacity: 0; }
          15% { opacity: 1; } 90% { transform: translateY(-2px) rotateY(540deg) scale(0.9); opacity: 1; }
          100% { transform: translateY(4px) rotateY(720deg) scale(0.4); opacity: 0; } }
        @keyframes wlFly { 0% { transform: none; opacity: 1; filter: none; }
          100% { transform: translate(34px, 70px) rotate(200deg) scale(0.7); opacity: 0; filter: grayscale(1); } }
        .coin-float { position: fixed; z-index: 320; pointer-events: none; font-weight: 900; font-size: 1rem;
          padding: 1px 8px; border-radius: 99px; color: #FFF; white-space: nowrap; animation: coinFloat 1.5s ease-out forwards; }
        .coin-float.plus { background: #2D9F6F; }
        .coin-float.minus { background: #E63946; }
        @keyframes coinFloat { 0% { opacity: 0; } 15% { opacity: 1; } 70% { opacity: 1; } 100% { opacity: 0; margin-top: 18px; } }
        .bk-wrap { position: fixed; inset: 0; z-index: 400; background: rgba(30, 20, 50, 0.55); display: flex;
          align-items: center; justify-content: center; padding: 16px; font-family: inherit; }
        .bk { width: 100%; max-width: 420px; max-height: 88vh; display: flex; flex-direction: column; background: #FFFDF6;
          border-radius: 10px 20px 20px 10px; border-left: 14px solid #1F6E5A; box-shadow: 0 12px 30px rgba(0,0,0,0.35);
          overflow: hidden; color: #3A2A1A; animation: bkIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        @keyframes bkIn { from { transform: scale(0.7) rotate(-3deg); opacity: 0; } to { transform: none; opacity: 1; } }
        .bk-cover { display: flex; justify-content: space-between; align-items: center; background: #2D8A6F; color: #FFF;
          padding: 10px 16px; font-weight: 800; }
        .bk-cover b { font-size: 1.3rem; letter-spacing: 0.4em; }
        .bk-owner { padding: 8px 16px 0; font-weight: 700; color: #6B5A48; }
        .bk-owner b { color: #3A2A1A; font-size: 1.15rem; border-bottom: 2px dotted #B9A78F; padding: 0 6px; }
        .bk-total { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 8px 16px; padding: 6px;
          background: #FFF3CD; border-radius: 14px; font-weight: 800; color: #6B5A48; }
        .bk-total .wl-icon { width: 40px; height: 34px; }
        .bk-total b { font-size: 1.9rem; color: #B7791F; }
        .bk-table { overflow-y: auto; margin: 0 10px; border: 2px solid #E5DCCB; border-radius: 10px; flex: 1; min-height: 120px;
          background: repeating-linear-gradient(180deg, #FFFDF6 0 33px, #F2ECDD 33px 34px); }
        .bk table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
        .bk th { position: sticky; top: 0; background: #E8F3EE; color: #1F6E5A; padding: 6px 2px; font-weight: 800; white-space: nowrap; font-size: 0.78rem; }
        .bk td { padding: 0 3px; height: 34px; text-align: center; white-space: nowrap; }
        .bk td.bk-note { text-align: left; white-space: normal; line-height: 1.2; }
        .bk td.bk-in { color: #2D9F6F; font-weight: 800; }
        .bk td.bk-out { color: #E63946; font-weight: 800; }
        .bk td.bk-empty { color: #8C7362; font-weight: 700; padding: 20px; }
        .bk-btns { display: flex; gap: 8px; padding: 12px; }
        .bk-btn { flex: 1; border: none; cursor: pointer; border-radius: 14px; padding: 10px; font-weight: 900; font-size: 1rem;
          text-align: center; text-decoration: none; font-family: inherit; }
        .bk-btn.shop { background: #7B4FC9; color: #FFF; }
        .bk-btn.close { background: #EEE7DA; color: #3A2A1A; }
        .pf-wrap { position: fixed; inset: 0; z-index: 500; display: flex; align-items: center; justify-content: center; padding: 16px;
          background: radial-gradient(circle at 30% 20%, rgba(255, 209, 102, 0.5), transparent 60%), rgba(60, 35, 20, 0.6); }
        .pf { width: 100%; max-width: 380px; background: #FFF8EE; border: 5px solid #F4A261; border-radius: 28px; padding: 18px 18px 20px;
          text-align: center; color: #4A3525; animation: bkIn 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275); font-family: inherit; }
        .pf-title { font-size: 1.35rem; font-weight: 900; color: #6D4C3D; margin-bottom: 10px; }
        .pf-label { display: block; font-weight: 800; color: #8C7362; margin: 8px 0 6px; }
        .pf-name { width: 100%; font-size: 1.4rem; font-weight: 800; text-align: center; padding: 10px; border-radius: 16px;
          border: 3px solid #E8D5C0; background: #FFF; color: #4A3525; font-family: inherit; outline: none; }
        .pf-name:focus { border-color: #F4A261; }
        .pf-pick { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .pf-kid { border: 4px solid #EADFD2; background: #FFF; border-radius: 20px; padding: 8px 6px 6px; cursor: pointer;
          font-family: inherit; color: #4A3525; transition: transform 0.15s; }
        .pf-kid img { width: 100%; height: 150px; object-fit: contain; display: block; }
        .pf-kid span { display: block; font-weight: 900; font-size: 1.15rem; margin-top: 4px; }
        .pf-kid.on { border-color: #52B788; background: #EAF7EF; transform: scale(1.04); }
        .pf-kid.on span::before { content: '✔ '; color: #2D9F6F; }
        .pf-go { margin-top: 14px; width: 100%; border: none; border-radius: 18px; padding: 12px; font-size: 1.25rem; font-weight: 900;
          background: #52B788; color: #FFF; box-shadow: 0 5px 0 #2D7A57; cursor: pointer; font-family: inherit; }
        .pf-go:disabled { background: #CFC6BC; box-shadow: 0 5px 0 #A99F95; }`;
      document.head.appendChild(css);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupBadges);
      else setupBadges();
      /* ---------- 配件：疊在小店長圖上（位置是小店長圖片寬高的百分比，x 是中心點） ---------- */
      const ACC = {
        acc_hat:        { slot: 'head',  x: 50, y: -10, w: 66, z: 1 },
        acc_headband:   { slot: 'head',  x: 50, y: -2,  w: 64, z: 1 },
        acc_sunglasses: { slot: 'eyes',  x: 50, y: 24.5, w: 48, z: 1, noBack: true },
        acc_scarf:      { slot: 'neck',  x: 50, y: 41,  w: 48, z: 1 },
        acc_shoes:      { slot: 'feet',  x: 50, y: 85,  w: 64, z: 1 },
        acc_backpack:   { slot: 'back',  x: 76, y: 34,  w: 44, z: 0, back: { x: 50, y: 34, w: 50, z: 1 } },
        acc_wings:      { slot: 'back',  x: 50, y: 14,  w: 150, z: 0, back: { x: 50, y: 14, w: 150, z: 1 } },
        acc_umbrella:   { slot: 'hand',  x: 70, y: -40, w: 80, z: 1, rot: 12 },
        acc_nurse_cap:  { slot: 'head',  x: 50, y: -4,  w: 52, z: 1 },
        acc_stethoscope:{ slot: 'neck',  x: 56, y: 44,  w: 34, z: 1, rot: -8 },
        acc_pilot_cap:  { slot: 'head',  x: 50, y: -7,  w: 58, z: 1 },
        acc_neck_pillow:{ slot: 'neck',  x: 50, y: 42.5, w: 46, z: 1 },
        acc_flower_crown:{ slot: 'head', x: 50, y: 4, w: 64, z: 1 },
        acc_straw_hat:  { slot: 'head',  x: 50, y: -3, w: 72, z: 1 },
        acc_propeller_cap:{ slot: 'head', x: 50, y: -6, w: 66, z: 1 },
        acc_police_cap: { slot: 'head',  x: 50, y: -6, w: 62, z: 1 },
        acc_fire_helmet: { slot: 'head',  x: 50, y: -4, w: 74, z: 1 },
        acc_book_beret: { slot: 'head',  x: 50, y: -2, w: 70, z: 1 },
        acc_school_cap: { slot: 'head',  x: 50, y: -8, w: 72, z: 1 },
        acc_piggy_ears: { slot: 'head',  x: 50, y: -3, w: 70, z: 1 },
        acc_detective_hat: { slot: 'head',  x: 50, y: -6, w: 70, z: 1 },
      };
      // 每張小店長圖的頭在哪裡（圖片高度的 %）：top 頭頂、eye 眼睛、neck 脖子；hx 臉的中心（寬度 %）
      // 上面 ACC 的位置是照 girl（top 3, eye 30, neck 43, hx 48）調的，別的圖照這個表移過去
      const ANCHOR = {
        girl: [3, 30, 43, 48], girl_pink: [3, 30, 43, 48], girl_mint: [3, 30, 43, 48], girl_strawberry: [3, 35, 47, 48],
        boy: [3, 34, 46, 51], boy_blueberry: [2, 34, 45, 54], boy_caramel: [2, 32, 42, 50], boy_matcha: [2, 31, 41, 45],
        girl_back: [3, 30, 46, 50], girl_pink_back: [3, 30, 44, 48], girl_mint_back: [2, 30, 44, 50], girl_strawberry_back: [3, 30, 47, 52],
        boy_back: [2, 30, 47, 50], boy_blueberry_back: [2, 30, 47, 46], boy_caramel_back: [2, 30, 40, 46], boy_matcha_back: [2, 30, 44, 50],
        girl_front_right: [3, 31, 45, 52], girl_pink_front_right: [3, 31, 45, 52], girl_mint_front_right: [3, 33, 46, 52], girl_strawberry_front_right: [3, 35, 50, 55],
        boy_front_right: [2, 37, 50, 55], boy_blueberry_front_right: [3, 38, 50, 55], boy_caramel_front_right: [2, 32, 45, 55], boy_matcha_front_right: [2, 35, 48, 55],
        girl_back_right: [2, 30, 47, 50], girl_pink_back_right: [2, 30, 46, 50], girl_mint_back_right: [2, 30, 46, 50], girl_strawberry_back_right: [2, 30, 47, 50],
        boy_back_right: [2, 30, 45, 50], boy_blueberry_back_right: [2, 30, 47, 48], boy_caramel_back_right: [2, 30, 40, 48], boy_matcha_back_right: [2, 30, 44, 52],
      };
      const REF = [3, 30, 43, 48];
      // 眼鏡：每張圖兩眼中間的位置（寬 %、高 %），量過每一張，眼鏡直接對準這裡
      const EYES = {
        girl: [39.2, 30.5], girl_pink: [39.2, 30.5], girl_mint: [39.2, 30.5], girl_strawberry: [39.2, 33.5],
        boy: [51.8, 33], boy_blueberry: [51.8, 35], boy_caramel: [43.7, 29.5], boy_matcha: [51.8, 31.5],
        girl_front_right: [35.5, 30.5], girl_pink_front_right: [38.8, 30], girl_mint_front_right: [38, 30.5], girl_strawberry_front_right: [65.3, 33],
        boy_front_right: [42.6, 33], boy_blueberry_front_right: [46, 34.3], boy_caramel_front_right: [57.5, 29.5], boy_matcha_front_right: [61.8, 29.4],
      };
      // 回傳 { behind, front } 兩層 HTML：behind 放在小店長圖後面，front 放在前面
      // key = 現在顯示的是哪一張小店長圖（例如 boy_matcha_back），沒給就用自己的正面／背面
      function accLayers(IMG, back, over, key) {
        const a = Object.assign({}, data().acc || {}, over || {});
        const out = { behind: '', front: '' };
        if (!key) key = avatar().replace(/_sun$/, '') + (back ? '_back' : '');
        const baked = /_sun$/.test(key); key = key.replace(/_sun$/, '');
        const A = ANCHOR[key] || ANCHOR[key.replace(/^(girl|boy)_(pink|mint|strawberry|blueberry|caramel|matcha)/, '$1')] || REF;
        Object.values(a).forEach(id => {
          const L = ACC[id]; if (!L || !IMG[id]) return;
          if (back && L.noBack) return;
          if (baked && id === 'acc_sunglasses') return;   // 圖上已經畫好眼鏡了
          const P = back && L.back ? L.back : L;
          // 頭上的東西跟著頭頂、眼鏡跟著眼睛、圍巾跟著脖子移動
          const dy = L.slot === 'head' || L.slot === 'hand' ? A[0] - REF[0] : L.slot === 'eyes' ? A[1] - REF[1] : L.slot === 'neck' || L.slot === 'back' ? A[2] - REF[2] : 0;
          const dx = L.slot === 'head' || L.slot === 'eyes' || L.slot === 'neck' ? A[3] - REF[3] : 0;
          const E = L.slot === 'eyes' && EYES[key];
          if (E) { out.front += `<img class="acc-l" src="${IMG[id]}" alt="" style="position:absolute;left:${E[0]}%;top:${E[1]}%;width:${P.w}%;height:auto;max-width:none;transform:translate(-50%,-50%);pointer-events:none">`; return; }
          out[P.z ? 'front' : 'behind'] += `<img class="acc-l" src="${IMG[id]}" alt="" style="position:absolute;left:${P.x + dx}%;top:${P.y + dy}%;width:${P.w}%;height:auto;max-width:none;transform:translateX(-50%)${L.rot ? ` rotate(${L.rot}deg)` : ''};pointer-events:none">`;
        });
        return out;
      }
      /* ---------- 怎麼玩：每一關開始時，畫面下面出現說明卡（跟語音說的一樣），關掉後留一個 ❓ 可以再打開 ---------- */
      let howEl = null, howQ = null, howReplay = null;
      // replay：再聽一次要做什麼；'tts' = 用手機的語音唸中文。key：只有第一次來才自動打開，之後只留 ❓
      function ttsZh(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; u.rate = 1; speechSynthesis.speak(u); } catch (e) {} }
      function howTo(text, replay, key) {
        if (replay === 'tts') replay = () => ttsZh(text);
        if (!howEl) {
          const st = document.createElement('style');
          st.textContent = `.howto { position: fixed; left: 50%; bottom: 12px; transform: translateX(-50%); width: min(94vw, 520px); z-index: 9000;
              background: #FFFDF5; border: 4px solid #F4B400; border-radius: 22px; padding: 12px 14px 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.25);
              font-family: inherit; color: #4A3428; animation: howIn 0.35s ease-out; }
            .howto h4 { margin: 0 0 4px; font-size: 1.05rem; color: #C77B00; }
            .howto p { margin: 0; font-size: 1.02rem; font-weight: 700; line-height: 1.5; }
            .howto .hb { display: flex; gap: 8px; margin-top: 10px; }
            .howto button { flex: 1; border: none; border-radius: 99px; padding: 9px 6px; font-size: 1.02rem; font-weight: 900; cursor: pointer; font-family: inherit; }
            .howto .h-say { background: #E8F4FF; color: #2B6CB0; } .howto .h-ok { background: #52B788; color: #FFF; box-shadow: 0 4px 0 #2D7A57; }
            .howq { position: fixed; left: 12px; bottom: 86px; z-index: 8999; width: 48px; height: 48px; border-radius: 50%; border: 3px solid #F4B400;
              background: #FFFDF5; font-size: 1.5rem; box-shadow: 0 4px 10px rgba(0,0,0,0.2); cursor: pointer; }
            @keyframes howIn { from { transform: translate(-50%, 40px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }`;
          document.head.appendChild(st);
          howEl = document.createElement('div'); howEl.className = 'howto'; howEl.style.display = 'none';
          howQ = document.createElement('button'); howQ.className = 'howq'; howQ.textContent = '❓'; howQ.title = '怎麼玩'; howQ.style.display = 'none';
          howQ.onclick = () => { howEl.style.display = ''; howQ.style.display = 'none'; if (howReplay) howReplay(); };
          document.body.appendChild(howEl); document.body.appendChild(howQ);
        }
        howReplay = replay || null;
        howEl.innerHTML = `<h4>💡 怎麼玩</h4><p></p><div class="hb">${replay ? '<button class="h-say">🔊 再聽一次</button>' : ''}<button class="h-ok">👌 知道了</button></div>`;
        howEl.querySelector('p').textContent = text;
        if (replay) howEl.querySelector('.h-say').onclick = () => replay();
        howEl.querySelector('.h-ok').onclick = () => { howEl.style.display = 'none'; howQ.style.display = ''; };
        let seen = false;
        if (key) { try { seen = !!localStorage.getItem('happyTown.how.' + key); localStorage.setItem('happyTown.how.' + key, '1'); } catch (e) {} }
        howEl.style.display = seen ? 'none' : ''; howQ.style.display = seen ? '' : 'none';
        // 說明卡打開時就唸出來；手機不准還沒點過畫面就出聲音，所以第一次點畫面時再唸
        // （遊戲關卡的說明是遊戲自己在唸的，不要再唸一次，不然會「唸→開卡→唸」一直循環）
        if (!seen && replay && key) {
          let spoke = false;
          const go = e => {
            document.removeEventListener('pointerdown', go, true);
            if (spoke || howEl.style.display === 'none' || (e && e.target.closest && e.target.closest('.howto button'))) return;
            spoke = true; replay();
          };
          try { if (navigator.userActivation && navigator.userActivation.hasBeenActive) { spoke = true; replay(); } } catch (e) {}
          if (!spoke) document.addEventListener('pointerdown', go, true);
        }
      }
      return { data, save, add, render, TEST, gamesToday, thiefDue, energy, tired, rest, REST_AFTER, thiefSeen, setupBadges, openBook, avatar, kidKey, askProfile, ensureProfile, speakGuard, speakReset, oddWords, ACC, accLayers, howTo, get coins() { return data().coins; } };
    })();
