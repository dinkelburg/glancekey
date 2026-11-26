// Builds the pieces in ui.css as HTML strings, so screenshots.html can lay out still boards and preview.html can draw
// every frame of the video from its time alone.
(() => {
  const icon = {
    laptop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="4.5" y="5" width="15" height="10.5" rx="1.6"/><path d="M2 18.5h20" stroke-linecap="round"/></svg>`,
    desktop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12.5" rx="1.8"/><path d="M12 16.5V20M8 20h8" stroke-linecap="round"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4.5v15M4.5 12h15"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    chevron: `<svg class="chev" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1.5 1.5 6 6-6 6"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="11"/><path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="#fff"><rect x="5" y="10.5" width="14" height="10.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#fff" stroke-width="2.2"/></svg>`,
    faceidSmall: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8V5.5A2.5 2.5 0 0 1 5.5 3H8M16 3h2.5A2.5 2.5 0 0 1 21 5.5V8M21 16v2.5a2.5 2.5 0 0 1-2.5 2.5H16M8 21H5.5A2.5 2.5 0 0 1 3 18.5V16M8.5 8.5v1.5M15.5 8.5v1.5M12 8.5v4.5a1 1 0 0 1-1 1h-.5M9 16.2q3 2.2 6 0"/></svg>`,
    touchidSmall: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5.2 8.2a8 8 0 0 1 13.6 0M4.6 14.5a7.6 7.6 0 0 1-.2-2.3 7.6 7.6 0 0 1 15.2 0c0 1.6-.2 3-.6 4.3M7.6 19.2a12 12 0 0 1-.8-4.4V12a5.2 5.2 0 0 1 10.4 0v2a14 14 0 0 1-1.2 5.6M10.3 20.6a14 14 0 0 1-1-5V12a2.7 2.7 0 0 1 5.4 0v2.5M12 12v3.4a12 12 0 0 0 1.2 5.4"/></svg>`,
    flashlight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 3h8v4l-2 3v11h-4V10L8 7z"/><path d="M12 13v2" stroke-linecap="round"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 8.5A2 2 0 0 1 5 6.5h2.5L9 4.5h6l1.5 2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.6"/></svg>`,
    keyhole: `<svg viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="9" r="4.2"/><path d="M10.2 11.5h3.6l1.2 7.5H9z"/></svg>`,
    status: `<svg width="19" height="12" viewBox="0 0 19 12" fill="#fff"><rect y="8" width="3.2" height="4" rx="1"/><rect x="5" y="5.5" width="3.2" height="6.5" rx="1"/><rect x="10" y="3" width="3.2" height="9" rx="1"/><rect x="15" y="0" width="3.2" height="12" rx="1"/></svg>
      <svg width="17" height="12" viewBox="0 0 17 12" fill="#fff"><path d="M8.5 2.3c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8.5.5 10.6 10.6 0 0 0 1 3.5l1.2 1.3a9 9 0 0 1 6.3-2.5zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3A7.2 7.2 0 0 0 8.5 4a7.2 7.2 0 0 0-4.9 2l1.2 1.3c1-.9 2.3-1.4 3.7-1.4zm0 3.5c-.6 0-1.2.2-1.6.6L8.5 11.6l1.6-1.6c-.4-.4-1-.6-1.6-.6z"/></svg>
      <svg width="28" height="13" viewBox="0 0 28 13"><rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="#fff" stroke-opacity=".4"/><rect x="2.2" y="2.2" width="18" height="8.6" rx="2.2" fill="#fff"/><path d="M26 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="#fff" fill-opacity=".45"/></svg>`,
  };

  // The Face ID glyph: the face for p < .5, then a green tick drawn in.
  function faceid(p = 0) {
    const check = Math.max(0, Math.min(1, (p - 0.5) / 0.35));
    const face = p < 0.5 ? 1 : Math.max(0, 1 - (p - 0.5) / 0.12);
    const scan = p < 0.5 ? 1 + 0.06 * Math.sin(p * Math.PI * 4) : 1;
    return `<svg class="faceid" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="opacity:1">
      <g style="opacity:${face};transform:scale(${scan});transform-origin:30px 30px">
        <path d="M4 18v-7a7 7 0 0 1 7-7h7M42 4h7a7 7 0 0 1 7 7v7M56 42v7a7 7 0 0 1-7 7h-7M18 56h-7a7 7 0 0 1-7-7v-7"/>
        <path d="M21 21v5M39 21v5M30 21v12a2.5 2.5 0 0 1-2.5 2.5H27M22 42.5q8 6 16 0"/>
      </g>
      <path pathLength="100" d="M30 4a26 26 0 1 1 0 52a26 26 0 1 1 0-52" stroke="#30d158" style="opacity:${check > 0 ? 1 : 0}" stroke-dasharray="100" stroke-dashoffset="${100 - 100 * Math.min(1, check * 1.4)}"/>
      <path pathLength="100" d="m19 31 7.5 7.5L41 23" stroke="#30d158" stroke-dasharray="100" stroke-dashoffset="${100 - 100 * Math.max(0, check * 1.6 - 0.6)}" style="opacity:${check > 0 ? 1 : 0}"/>
    </svg>`;
  }

  // The Touch ID glyph, for iPhone Duo: the fingerprint for p < .5, then the same green tick as faceid.
  function touchid(p = 0) {
    const check = Math.max(0, Math.min(1, (p - 0.5) / 0.35));
    const print = p < 0.5 ? 1 : Math.max(0, 1 - (p - 0.5) / 0.12);
    return `<svg class="faceid" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="opacity:1">
      <g style="opacity:${print}">
        <path d="M13 20.5a20 20 0 0 1 34 0M11.5 36.2a19 19 0 0 1-.5-5.7 19 19 0 0 1 38 0c0 4-.5 7.5-1.5 10.8M19 48a30 30 0 0 1-2-11v-7a13 13 0 0 1 26 0v5a35 35 0 0 1-3 14M25.8 51.5a35 35 0 0 1-2.5-12.5V30a6.7 6.7 0 0 1 13.4 0v6.2M30 30v8.5a30 30 0 0 0 3 13.5"/>
      </g>
      <path pathLength="100" d="M30 4a26 26 0 1 1 0 52a26 26 0 1 1 0-52" stroke="#30d158" stroke-width="3.4" style="opacity:${check > 0 ? 1 : 0}" stroke-dasharray="100" stroke-dashoffset="${100 - 100 * Math.min(1, check * 1.4)}"/>
      <path pathLength="100" d="m19 31 7.5 7.5L41 23" stroke="#30d158" stroke-width="3.4" stroke-dasharray="100" stroke-dashoffset="${100 - 100 * Math.max(0, check * 1.6 - 0.6)}" style="opacity:${check > 0 ? 1 : 0}"/>
    </svg>`;
  }

  // open: 0 is the plain island, 1 the Face ID square. p: the glyph's progress.
  function island(open = 0, p = 0) {
    const w = 124 + (128 - 124) * open, h = 36 + (128 - 36) * open, r = 20 + 22 * open;
    return `<div class="island" style="width:${w}px;height:${h}px;margin-left:${-w / 2}px;border-radius:${r}px">
      ${open > 0.6 ? `<div style="width:62px;height:62px;opacity:${(open - 0.6) / 0.4}">${faceid(p)}</div>` : ""}
    </div>`;
  }

  const statusBar = (time = "9:41", hideTime = false) =>
    `<div class="status-bar"><span class="time" style="opacity:${hideTime ? 0 : 1}">${time}</span><span class="icons">${icon.status}</span></div>`;

  // A tap ring: t from 0 (finger down) to 1 (gone).
  const tap = (t) => (t == null || t <= 0 || t >= 1 ? "" : `<span class="tap" style="opacity:${t < 0.3 ? t / 0.3 : 1 - (t - 0.3) / 0.7};transform:scale(${0.6 + 0.6 * t})"></span>`);

  // duo: iPhone Duo open and upright, its inner display (669 × 951 points) with the fold across the middle.
  function phone({ x = 0, y = 0, s = 0.62, screen = "", islandOpen = 0, faceP = 0, style = "", duo = false }) {
    return `<div class="phone${duo ? " duo" : ""}" style="left:${x}px;top:${y}px;--s:${s};${style}">
      <div class="screen">${screen}${duo ? `<div class="fold"></div>` : island(islandOpen, faceP)}<div class="home-bar"></div></div>
    </div>`;
  }

  function approvalCard(a) {
    const kindIcon = a.kind === "mac" ? icon.laptop : icon.desktop;
    let state = "";
    if (a.state === "approving") state = `<div class="approval-state"><span class="spinner" style="transform:rotate(${(a.spin || 0) * 360}deg)"></span>Approving…</div>`;
    if (a.state === "approved") state = `<div class="approval-state ok">${icon.check}Approved</div>`;
    const busy = a.state === "approving" || a.state === "approved";
    return `<div class="section approval" style="${a.style || ""}">
      <div class="approval-head">${kindIcon}<span>${a.computer}</span>${a.left ? `<span class="left">${a.left}</span>` : ""}</div>
      <p class="approval-title">${a.title}</p>
      <p class="approval-detail">${a.detail}</p>
      <div class="approval-buttons">
        <span class="btn prominent ${busy ? "dim" : ""}">Approve${tap(a.tap)}</span>
        <span class="btn bordered ${busy ? "dim" : ""}">Deny</span>
      </div>
      ${state}
    </div>`;
  }

  function machineRow(m) {
    let status = `<span>${m.status || (m.state === "locked" ? "Locked" : m.state === "unlocked" ? "Unlocked" : "Can't be reached")}</span>`;
    if (m.working) status = `<span class="spinner" style="width:11px;height:11px;transform:rotate(${(m.spin || 0) * 360}deg)"></span><span>${m.working}</span>`;
    const action = m.state === "unlocked" ? "Lock" : "Unlock";
    const button = m.state === "offline" ? "" : `<span class="pill ${action === "Unlock" ? "prominent" : ""}" style="${m.working ? "opacity:.4" : ""}">${action}${tap(m.tap)}</span>`;
    return `<div class="row"><span class="dot ${m.state}"></span>
      <span class="row-text"><span class="row-name">${m.name}</span><span class="row-state">${status}</span></span>
      ${button}${icon.chevron}</div>`;
  }

  // The list: requests waiting for you, then a row per computer (and Unlock all with two or more locked).
  // touch: an iPhone with Touch ID (iPhone Duo), which shows its symbol on Unlock all.
  function app({ approvals = [], machines = [], unlockAll = 0, listY = 136, extra = "", touch = false } = {}) {
    return `<div class="layer app">${statusBar()}
      <p class="nav-title">Computers</p>
      <div class="glass">${icon.plus}${icon.gear}</div>
      <div class="app-list" style="top:${listY}px">
        ${approvals.map(approvalCard).join("")}
        <div class="section">${machines.map(machineRow).join("")}
          ${unlockAll > 1 ? `<div class="row-button">${touch ? icon.touchidSmall : icon.faceidSmall}Unlock all ${unlockAll}</div>` : ""}
        </div>
        ${extra}
      </div>
    </div>`;
  }

  function liveCard({ summary = "", requests = [], computers = [], top = 610, style = "" }) {
    return `<div class="live-card" style="top:${top}px;${style}">
      <div class="lc-head"><b>GlanceKey</b><span>${summary}</span></div>
      ${requests.map((r) => `<div class="lc-request"><span class="text"><span class="cmd">${r.cmd}</span><span class="sub">${r.computer}${r.left ? ` · ${r.left}` : ""}</span></span>
        ${r.busy ? `<span class="capsule" style="display:flex;gap:6px;align-items:center"><span class="spinner" style="width:11px;height:11px;border-top-color:#2e7df5"></span>Approving…</span>` : `<span class="capsule prominent">Approve${tap(r.tap)}</span>`}</div>`).join("")}
      ${computers.map((c) => `<div class="lc-computer"><span class="dot ${c.state}"></span><span class="name">${c.name}</span><span class="state">${c.state === "locked" ? "Locked" : "Unlocked"}</span>
        <span class="capsule ${c.state === "locked" ? "prominent" : ""}">${c.state === "locked" ? "Unlock" : "Lock"}${tap(c.tap)}</span></div>`).join("")}
    </div>`;
  }

  function lockScreen({ date = "Tuesday 10 November", time = "9:41", card = null, cardStyle = "" } = {}) {
    return `<div class="layer lock">${statusBar("", true)}
      <p class="lock-date">${date}</p>
      <p class="lock-time">${time}</p>
      ${card ? liveCard({ ...card, style: cardStyle }) : ""}
      <div class="lock-buttons"><span>${icon.flashlight}</span><span>${icon.camera}</span></div>
    </div>`;
  }

  function macDialog({ dots = 0, style = "" } = {}) {
    return `<div class="dialog" style="${style}">
      <div class="icon">${icon.lock}</div>
      <p class="h">System Settings wants to make changes.</p>
      <p class="b">Enter your password to allow this.</p>
      <div class="f">alex</div>
      <div class="f ${dots ? "" : "focus"}">${dots ? `<span class="dots">${"•".repeat(dots)}</span>` : "Password"}</div>
      <div class="bs"><span>Cancel</span><span class="p">Modify Settings</span></div>
    </div>`;
  }

  // screen: "lock" or "desktop"; lockOpacity fades the lock screen over the desktop.
  function mac({ x = 0, y = 0, w = 300, lockOpacity = 1, lockShift = 0, dots = 0, dialog = null, label = "MacBook Pro", style = "" } = {}) {
    return `<div class="mac" style="left:${x}px;top:${y}px;width:${w}px;${style}">
      <div class="lid"><div class="display">
        <div class="mac-desktop"><span class="menubar"></span><span class="win w1"></span><span class="win w2"></span><span class="dock"></span>${dialog ? macDialog(dialog) : ""}</div>
        <div class="mac-lock" style="opacity:${lockOpacity};transform:translateY(${lockShift}%)">
          <span class="d">Tuesday 10 November</span><span class="t">9:41</span>
          <span class="avatar"></span>
          <span class="field">${dots ? `<span class="dots">${"•".repeat(dots)}</span>` : "Enter Password"}</span>
        </div>
      </div></div>
      <div class="base"></div>
      ${label ? `<p class="label">${label}</p>` : ""}
    </div>`;
  }

  function linux({ x = 0, y = 0, w = 300, lines = [], label = "workstation (Linux)", style = "" } = {}) {
    return `<div class="linux" style="left:${x}px;top:${y}px;width:${w}px;${style}">
      <div class="monitor"><div class="lscreen">
        <div class="waybar"><span class="ws"><b>1</b><span>2</span><span>3</span></span><span>9:41</span></div>
        <div class="terminal">${lines.join("")}</div>
      </div></div>
      <div class="stand"></div><div class="foot"></div>
      ${label ? `<p class="label">${label}</p>` : ""}
    </div>`;
  }

  // Face ID beside the phone, for still boards, where the Dynamic Island's would cover the title. touch: Touch ID.
  const faceBadge = ({ x, y, p = 1, size = 96, touch = false }) =>
    `<div class="face-badge" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px"><div style="width:${size * 0.56}px;height:${size * 0.56}px">${touch ? touchid(p) : faceid(p)}</div></div>`;

  window.UI = { faceBadge, icon, faceid, touchid, island, statusBar, tap, phone, approvalCard, machineRow, app, liveCard, lockScreen, mac, macDialog, linux };
})();
