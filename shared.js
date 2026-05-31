// ================================================================
// shared.js — Premium Ledger  |  সব HTML পেজে লিংক করো
// ================================================================

// 👇 Apps Script deploy করার পর এই URL বসাও
const GAS_URL ="https://script.google.com/macros/s/AKfycbwbQXERFOZoZnGervlZjiQxssvaOjAVP-2wwYxA3dqkXt013B3mubnufsHWI4bLb1IG_A/exec";

const getSession  = () => { try { return JSON.parse(sessionStorage.getItem("_pls")); } catch { return null; } };
const setSession  = s  => sessionStorage.setItem("_pls", JSON.stringify(s));
const clearSession= () => sessionStorage.removeItem("_pls");

function requireAuth() {
  const s = getSession();
  if (!s || !s.token) { window.location.href = "login.html"; return null; }
  return s;
}
function requireAdminPage() {
  const s = requireAuth();
  if (s && s.role !== "admin") { window.location.href = "index.html"; return null; }
  return s;
}

async function api(action, payload = {}) {
  const s = getSession();
  const res = await fetch(GAS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token: s?.token || null, ...payload }),
    mode: "cors"
  });
  return res.json();
}

function toast(msg, type = "info") {
  let t = document.getElementById("_toast");
  if (!t) {
    t = document.createElement("div"); t.id = "_toast";
    Object.assign(t.style, {
      position:"fixed", bottom:"80px", left:"50%",
      transform:"translateX(-50%) translateY(120px)",
      padding:"11px 22px", borderRadius:"50px", fontSize:"13px",
      zIndex:"9999", fontWeight:"600", fontFamily:"'DM Sans',sans-serif",
      boxShadow:"0 10px 40px rgba(0,0,0,.5)", whiteSpace:"nowrap",
      transition:"transform .4s cubic-bezier(.34,1.56,.64,1)", border:"1px solid",
      maxWidth:"90vw", textAlign:"center"
    });
    document.body.appendChild(t);
  }
  const map = {
    success:{ bg:"#0a2a1c", color:"#4ade80", border:"rgba(74,222,128,.3)" },
    error:  { bg:"#2a0a0a", color:"#f87171", border:"rgba(248,113,113,.3)" },
    info:   { bg:"#0e1829", color:"#93c5fd", border:"rgba(147,197,253,.25)" },
  };
  const st = map[type] || map.info;
  t.textContent = msg;
  t.style.background  = st.bg;
  t.style.color       = st.color;
  t.style.borderColor = st.border;
  t.style.transform   = "translateX(-50%) translateY(0)";
  clearTimeout(t._t);
  t._t = setTimeout(() => { t.style.transform = "translateX(-50%) translateY(120px)"; }, 3000);
}

const fmt = n  => Number(n || 0).toLocaleString("en-IN");
const esc = s  => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

function doLogout() {
  api("logout").catch(() => {});
  clearSession();
  window.location.href = "login.html";
}

// ── TOP BAR + BOTTOM NAV ─────────────────────────────────────
function renderNav(active) {
  const s = getSession(); if (!s) return;

  // Top bar
  const top = document.getElementById("topbar");
  if (top) {
    top.innerHTML = `
      <div class="tb-inner">
        <a href="index.html" class="brand">PL<span>.</span></a>
        <div class="tb-right">
          <div class="u-pill">
            <span class="u-name">${esc(s.username)}</span>
            <span class="u-badge ${s.role}">${s.role === "admin" ? "👑" : "👤"} ${s.role}</span>
          </div>
          <button class="logout-btn" onclick="doLogout()" aria-label="লগআউট">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>`;
  }

  // Bottom nav
  const bot = document.getElementById("bottomnav");
  if (!bot) return;

  const links = [
    { href:"index.html",     key:"index",     icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>', label:"হোম" },
    { href:"financial.html", key:"financial", icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>', label:"আয়/ব্যয়" },
    { href:"coin.html",      key:"coin",      icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01"/></svg>', label:"কয়েন" },
  ];
  if (s.role === "admin") {
    links.push({ href:"users.html", key:"users", icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>', label:"ইউজার" });
  }

  bot.innerHTML = links.map(l => `
    <a href="${l.href}" class="bn-item ${active === l.key ? "on" : ""}">
      <span class="bn-ico">${l.icon}</span>
      <span>${l.label}</span>
    </a>`).join("");
}

// ── SHARED CSS ────────────────────────────────────────────────
function injectCSS() {
  if (document.getElementById("_sc")) return;
  const s = document.createElement("style"); s.id = "_sc";
  s.textContent = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;700;800&display=swap');

:root{
  --bg:#070b14; --s1:#0d1526; --s2:#111d35; --s3:#162040;
  --bd:rgba(255,255,255,.07); --bd2:rgba(255,255,255,.12);
  --p:#6366f1; --p2:#818cf8; --p3:#c7d2fe;
  --green:#22d3a5; --red:#f87171; --gold:#fbbf24;
  --text:#f1f5f9; --muted:#94a3b8; --dim:#475569;
  --r:12px; --r2:18px; --r3:22px;
  --topbar-h:54px; --bottomnav-h:62px;
}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
html,body{height:100%;}
body{
  font-family:'DM Sans',sans-serif;
  background:var(--bg); color:var(--text);
  min-height:100vh;
  padding-top:var(--topbar-h);
  padding-bottom:var(--bottomnav-h);
}

/* ── TOP BAR ── */
#topbar{
  position:fixed; top:0; left:0; right:0; z-index:300;
  height:var(--topbar-h);
  background:rgba(7,11,20,.92);
  backdrop-filter:blur(20px);
  -webkit-backdrop-filter:blur(20px);
  border-bottom:1px solid var(--bd);
}
.tb-inner{
  height:100%; padding:0 14px;
  display:flex; align-items:center; justify-content:space-between; gap:10px;
}
.brand{
  font-family:'Space Grotesk',sans-serif;
  font-size:20px; font-weight:800; letter-spacing:-1px;
  color:var(--text); text-decoration:none; flex-shrink:0;
}
.brand span{color:var(--p2);}
.tb-right{display:flex; align-items:center; gap:8px; min-width:0;}
.u-pill{
  display:flex; align-items:center; gap:6px;
  background:var(--s1); border:1px solid var(--bd);
  padding:5px 10px; border-radius:50px;
  min-width:0; overflow:hidden;
}
.u-name{
  font-size:13px; font-weight:600;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  max-width:80px;
}
.u-badge{
  font-size:10px; font-weight:700; padding:2px 7px;
  border-radius:20px; white-space:nowrap; flex-shrink:0;
}
.u-badge.admin{background:rgba(99,102,241,.25);color:var(--p2);}
.u-badge.user {background:rgba(34,211,165,.15);color:var(--green);}
.logout-btn{
  flex-shrink:0;
  background:rgba(248,113,113,.1); border:1px solid rgba(248,113,113,.2);
  color:var(--red); width:36px; height:36px; border-radius:10px;
  cursor:pointer; display:flex; align-items:center; justify-content:center;
  transition:background .2s;
}
.logout-btn:hover{background:rgba(248,113,113,.2);}

/* ── BOTTOM NAV ── */
#bottomnav{
  position:fixed; bottom:0; left:0; right:0; z-index:300;
  height:var(--bottomnav-h);
  background:rgba(7,11,20,.97);
  backdrop-filter:blur(20px);
  -webkit-backdrop-filter:blur(20px);
  border-top:1px solid var(--bd);
  display:flex; align-items:stretch; padding:4px 8px 6px;
  gap:2px;
}
.bn-item{
  flex:1; display:flex; flex-direction:column; align-items:center;
  justify-content:center; gap:3px;
  font-size:10px; font-weight:600; color:var(--dim);
  text-decoration:none; border-radius:10px; padding:4px 2px;
  transition:all .2s; letter-spacing:.2px;
}
.bn-item:hover{color:var(--muted);}
.bn-item.on{color:var(--p3); background:rgba(99,102,241,.12);}
.bn-ico svg{width:20px; height:20px; display:block;}

/* ── PAGE WRAP ── */
.pw{max-width:700px; margin:0 auto; padding:18px 14px 20px;}
.ph{margin-bottom:20px;}
.ph h1{font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:800; letter-spacing:-1px;}
.ph p{color:var(--muted); font-size:13px; margin-top:3px;}

/* ── CARDS ── */
.card{background:var(--s1); border:1px solid var(--bd); border-radius:var(--r2); padding:18px;}
.card+.card,.card+.mt{margin-top:12px;}
.mt{margin-top:12px;}
.card-h{
  font-family:'Space Grotesk',sans-serif; font-size:10px; font-weight:700;
  color:var(--dim); letter-spacing:1.5px; text-transform:uppercase; margin-bottom:16px;
}

/* ── FORM ── */
.field{margin-bottom:12px;}
.field label{
  display:block; font-size:10px; color:var(--muted); margin-bottom:6px;
  font-weight:700; letter-spacing:.8px; text-transform:uppercase;
}
.field input,.field select,.field textarea{
  width:100%; background:rgba(255,255,255,.04); border:1px solid var(--bd);
  color:var(--text); padding:12px 14px; border-radius:var(--r); font-size:14px;
  font-family:inherit; outline:none; transition:all .2s;
  -webkit-appearance:none; appearance:none;
}
.field input:focus,.field select:focus{
  border-color:var(--p); background:rgba(99,102,241,.05);
  box-shadow:0 0 0 3px rgba(99,102,241,.1);
}
.field select option{background:#1e293b;}

/* ── BUTTONS ── */
.btn{
  border:none; padding:12px 18px; border-radius:var(--r);
  font-weight:700; font-size:14px; cursor:pointer;
  transition:all .2s; font-family:inherit;
  display:inline-flex; align-items:center; gap:7px; justify-content:center;
  letter-spacing:.2px; min-height:44px;
}
.btn:active{transform:scale(.97);}
.btn-w{width:100%;}
.btn-p{background:linear-gradient(135deg,var(--p),#7c3aed);color:#fff;box-shadow:0 6px 20px rgba(99,102,241,.3);}
.btn-g{background:var(--green);color:#022c22;box-shadow:0 5px 16px rgba(34,211,165,.25);}
.btn-r{background:var(--red);color:#fff;box-shadow:0 5px 16px rgba(248,113,113,.2);}
.btn-gold{background:var(--gold);color:#111;box-shadow:0 5px 16px rgba(251,191,36,.2);}
.btn-ghost{background:rgba(255,255,255,.06);color:var(--muted);border:1px solid var(--bd);}
.btn-sm{padding:7px 12px;font-size:12px;border-radius:8px;min-height:34px;}

/* ── LOG ITEMS ── */
.log-item{
  display:flex; align-items:flex-start; gap:10px;
  padding:12px 14px; border-radius:var(--r);
  background:rgba(255,255,255,.025); border:1px solid var(--bd);
  margin-bottom:8px;
}
.log-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;margin-top:5px;}
.log-dot.in,.log-dot.give_money{background:var(--green);box-shadow:0 0 6px var(--green);}
.log-dot.out,.log-dot.take_money,.log-dot.take_coin{background:var(--red);box-shadow:0 0 6px var(--red);}
.log-dot.coin,.log-dot.give_coin{background:var(--gold);box-shadow:0 0 6px var(--gold);}
.log-inf{flex:1;min-width:0;}
.log-inf strong{display:block;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.log-inf small{color:var(--muted);font-size:11px;}
.log-rt{text-align:right;flex-shrink:0;}
.log-amt{font-size:14px;font-weight:700;}
.log-amt.in,.log-amt.give_money,.log-amt.give_coin{color:var(--green);}
.log-amt.out,.log-amt.take_money,.log-amt.take_coin{color:var(--red);}
.log-amt.coin{color:var(--gold);}
.log-acts{display:flex;gap:5px;margin-top:5px;justify-content:flex-end;}

/* ── STATS ── */
.stat-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.stat-box{
  background:var(--s1); border:1px solid var(--bd); border-radius:var(--r2);
  padding:14px 16px; position:relative; overflow:hidden;
}
.stat-box::after{
  content:''; position:absolute; bottom:-12px; right:-12px;
  width:60px; height:60px; border-radius:50%; opacity:.08;
}
.stat-box.g::after{background:var(--green);}
.stat-box.r::after{background:var(--red);}
.stat-box.gold::after{background:var(--gold);}
.stat-box.p::after{background:var(--p);}
.stat-lbl{font-size:10px;color:var(--dim);letter-spacing:.8px;text-transform:uppercase;font-weight:700;}
.stat-val{
  font-family:'Space Grotesk',sans-serif; font-size:22px; font-weight:800;
  letter-spacing:-1px; margin-top:6px;
}
.stat-val.g{color:var(--green);}
.stat-val.r{color:var(--red);}
.stat-val.gold{color:var(--gold);}
.stat-val.p{color:var(--p2);}
.stat-sub{font-size:11px;color:var(--muted);margin-top:3px;}

/* ── FILTER TABS ── */
.ftabs{display:flex;gap:4px;background:var(--s1);border:1px solid var(--bd);border-radius:12px;padding:4px;margin-bottom:16px;overflow-x:auto;}
.ftab{
  flex:1; padding:8px 10px; border:none; background:transparent; color:var(--muted);
  font-size:12px; font-weight:700; cursor:pointer; border-radius:8px; transition:all .2s;
  font-family:inherit; white-space:nowrap; text-align:center; min-height:36px;
}
.ftab.on{background:var(--p);color:#fff;box-shadow:0 3px 12px rgba(99,102,241,.3);}

/* ── 2-COL GRID ── */
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;}
@media(max-width:500px){.two-col{grid-template-columns:1fr;}}

/* ── SECTION HEADER ── */
.sec-h{
  display:flex; align-items:center; justify-content:space-between;
  margin-bottom:12px;
}
.sec-h h3{font-family:'Space Grotesk',sans-serif;font-size:13px;font-weight:700;color:var(--muted);letter-spacing:.5px;text-transform:uppercase;}

/* ── MODAL ── */
.overlay{
  position:fixed; inset:0; background:rgba(0,0,0,.75);
  backdrop-filter:blur(8px); z-index:500;
  display:flex; align-items:flex-end; justify-content:center;
  opacity:0; pointer-events:none; transition:opacity .3s;
  padding-bottom:var(--bottomnav-h);
}
.overlay.open{opacity:1;pointer-events:all;}
.modal{
  background:var(--s1); border:1px solid var(--bd2);
  border-radius:var(--r3) var(--r3) 0 0;
  padding:24px 18px; width:100%; max-width:500px;
  transform:translateY(100%); transition:transform .35s cubic-bezier(.34,1.3,.64,1);
  max-height:90vh; overflow-y:auto;
}
.overlay.open .modal{transform:translateY(0);}
.modal-h{font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:800;margin-bottom:20px;}
.modal-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px;}
.modal-drag{width:36px;height:4px;background:var(--dim);border-radius:2px;margin:0 auto 18px;}

/* ── BADGE ── */
.badge{display:inline-block;padding:3px 9px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:.3px;}
.badge.admin{background:rgba(99,102,241,.2);color:var(--p2);}
.badge.user {background:rgba(34,211,165,.15);color:var(--green);}
.badge.blocked{background:rgba(248,113,113,.15);color:var(--red);}

/* ── SPINNER ── */
.spin{display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,.2);border-top-color:#fff;border-radius:50%;animation:sp .7s linear infinite;}
@keyframes sp{to{transform:rotate(360deg);}}
@keyframes fu{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.fu{animation:fu .45s ease both;}

/* ── EMPTY ── */
.empty{text-align:center;padding:40px 20px;color:var(--dim);font-size:13px;}
.empty .ico{font-size:32px;margin-bottom:12px;}
`;
  document.head.appendChild(s);
}

document.addEventListener("DOMContentLoaded", injectCSS);
