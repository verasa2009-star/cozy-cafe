    /* =========================================================
       共用錢包＋存摺：咖啡廳、餐廳、火車站賺到的金幣都存在這裡，商店用來買衣服
       （存在這台手機/電腦的瀏覽器裡）
       ========================================================= */
    const Wallet = (() => {
      const KEY = 'happyTown.v1';
      const PLACES = {
        cafe: '☕ 咖啡廳', restaurant: '🍝 餐廳', station: '🚉 火車站', hotel: '🏨 飯店', shop: '🛍️ 商店'
      };
      const here = (location.pathname.match(/\/(cafe|restaurant|station|hotel|shop)\//) || [])[1];
      let mem = null;
      function data() {
        if (mem) return mem;
        let d = null;
        try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
        mem = Object.assign({ coins: 0, owned: [], wearing: null, name: '', gender: '', log: [], gift: false }, d || {});
        if (!Array.isArray(mem.log)) mem.log = [];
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
        const d = data();
        const before = d.coins;
        d.coins = Math.max(0, d.coins + n);
        const real = d.coins - before;
        if (real) {
          const note = (here ? PLACES[here] + ' ' : '') + (what || (real > 0 ? '薪水' : '支出'));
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
        return d.wearing ? `${g}_${d.wearing}` : g;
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

      const css = document.createElement('style');
      css.textContent = `
        img.me { object-fit: contain; object-position: 50% 100%; }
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
      return { data, save, add, render, setupBadges, openBook, avatar, askProfile, ensureProfile, get coins() { return data().coins; } };
    })();
