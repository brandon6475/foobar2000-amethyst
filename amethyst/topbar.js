'use strict';
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 brandon6475 (https://github.com/brandon6475)
// Project: https://github.com/brandon6475/foobar2000-amethyst
// Amethyst top bar: main menu, home, search pill, settings, window buttons.
// Empty space drags the window (via UI Wizard caption area); double-click toggles maximize.
// Load in a JSplitter panel with:
//   include(`${fb.ProfilePath}amethyst\\topbar.js`);
// Recommended height: about 64 px at 100% scale.

window.DefineScript('Amethyst Top Bar', { author: 'brandon6475', features: { drag_n_drop: false } });
include(`${fb.ProfilePath}amethyst\\common.js`);

const HAS_UIW = !!UIW;
const UIWizard = UIW;
// Frameless window (no border) + allow moving via caption area, like Georgia-ReBORN.
if (HAS_UIW) { try { UIWizard.FrameStyle = 3; UIWizard.MoveStyle = 3; UIWizard.DisableWindowSizing = false; } catch (e) { /* ignore */ } }
const IC_TOP = {
	more: '\uE712', home: '\uE80F', search: '\uE721', settings: '\uE713',
	min: '\uE921', max: '\uE922', restore: '\uE923', close: '\uE8BB'
};

let W = 0, H = 0;
let hot = '', down = '';
const R = {};
const inR = (r, x, y) => r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

function layout() {
	const b = S(36), cy = Math.floor((H - b) / 2);
	R.more = { x: S(12), y: cy, w: b, h: b };
	// window buttons (Windows-style, full height)
	const wb = S(46);
	R.close = { x: W - wb, y: 0, w: wb, h: H };
	R.max = { x: W - wb * 2, y: 0, w: wb, h: H };
	R.min = { x: W - wb * 3, y: 0, w: wb, h: H };
	R.settings = { x: R.min.x - S(12) - b, y: cy, w: b, h: b };
	// center: home + search pill
	const ph = S(44), py = Math.floor((H - ph) / 2);
	const pw = Math.max(S(160), Math.min(S(480), Math.floor(W * 0.32)));
	const total = ph + S(8) + pw;
	let x = Math.floor((W - total) / 2);
	R.home = { x, y: py, w: ph, h: ph };
	R.search = { x: x + ph + S(8), y: py, w: pw, h: ph };
}

function on_size() {
	W = window.Width; H = window.Height;
	if (W > 0 && H > 0) layout();
}

// Window dragging is done manually: UI Wizard's caption area does not reach
// through Columns UI panels, so we move the window ourselves with SetWindowPosition.
let drag = null; // { x, y } panel coords where the drag started
if (HAS_UIW) { try { UIWizard.SetCaptionAreaSize(0, 0, 0, 0); } catch (e) { /* ignore */ } }

function isMaximized() { try { return HAS_UIW && UIWizard.WindowState === 1; } catch (e) { return false; } }

function on_paint(gr) {
	if (!W || !H) return;
	gr.FillSolidRect(0, 0, W, H, C.black);
	gr.SetSmoothingMode(4);

	// more (main menu)
	const mc = hot === 'more' ? C.white : C.text2;
	gr.GdiDrawText(IC_TOP.more, F.icon, mc, R.more.x, R.more.y, R.more.w, R.more.h, DT_CENTER_1);

	// home circle
	const h = R.home;
	gr.FillEllipse(h.x, h.y, h.w, h.h, hot === 'home' ? C.hover : C.card);
	gr.GdiDrawText(IC_TOP.home, F.icon, hot === 'home' ? C.white : C.text2, h.x, h.y, h.w, h.h, DT_CENTER_1);

	// search pill
	const s = R.search;
	roundRect(gr, s.x, s.y, s.w, s.h, s.h / 2, hot === 'search' ? C.hover : C.card);
	if (hot === 'search') gr.DrawRoundRect(s.x, s.y, s.w - 1, s.h - 1, s.h / 2 - 1, s.h / 2 - 1, 1, C.muted);
	gr.GdiDrawText(IC_TOP.search, F.icon, hot === 'search' ? C.white : C.text2, s.x + S(10), s.y, S(32), s.h, DT_CENTER_1);
	gr.GdiDrawText('Search library', F.body, C.text2, s.x + S(48), s.y, s.w - S(60), s.h, DT_LEFT_1);

	// settings
	gr.GdiDrawText(IC_TOP.settings, F.icon, hot === 'settings' ? C.white : C.text2, R.settings.x, R.settings.y, R.settings.w, R.settings.h, DT_CENTER_1);

	// window buttons
	[['min', IC_TOP.min], ['max', isMaximized() ? IC_TOP.restore : IC_TOP.max], ['close', IC_TOP.close]].forEach(([id, g]) => {
		const r = R[id];
		if (hot === id) gr.FillSolidRect(r.x, r.y, r.w, r.h, id === 'close' ? 0xffc42b1c : C.hover);
		gr.GdiDrawText(g, F.iconSm, hot === id ? C.white : C.text2, r.x, r.y, r.w, r.h, DT_CENTER_1);
	});
}

function hitTest(x, y) {
	for (const id of ['more', 'home', 'search', 'settings', 'min', 'max', 'close']) if (inR(R[id], x, y)) return id;
	return '';
}

function on_mouse_move(x, y) {
	if (drag) {
		const dx = x - drag.x, dy = y - drag.y;
		if ((dx || dy) && HAS_UIW) {
			try { UIWizard.SetWindowPosition(UIWizard.WindowX + dx, UIWizard.WindowY + dy); } catch (e) { /* ignore */ }
		}
		return;
	}
	const h = hitTest(x, y);
	if (h !== hot) { hot = h; window.SetCursor(h ? 32649 : 32512); window.Repaint(); }
}

function on_mouse_leave() { if (hot) { hot = ''; window.Repaint(); } }
function on_mouse_lbtn_down(x, y) {
	down = hitTest(x, y);
	if (!down && HAS_UIW) {
		if (isMaximized()) {
			// Leave maximized state, keeping the cursor roughly over the bar.
			try { UIWizard.WindowRestore(); } catch (e) { /* ignore */ }
			return;
		}
		drag = { x, y };
	}
}

function on_mouse_lbtn_up(x, y) {
	if (drag) { drag = null; down = ''; return; }
	const id = hitTest(x, y);
	if (id && id === down) {
		switch (id) {
			case 'more': showMainMenu(R.more.x, R.more.y + R.more.h); break;
			case 'home': fb.RunMainMenuCommand('Activate playing') || fb.RunMainMenuCommand('Playback/Activate playing'); break;
			case 'search': fb.RunMainMenuCommand('Library/Search') || fb.RunMainMenuCommand('Search'); break;
			case 'settings': fb.ShowPreferences(); break;
			case 'min': if (HAS_UIW) UIWizard.WindowMinimize(); break;
			case 'max': if (HAS_UIW) UIWizard.ToggleMaximize(); break;
			case 'close': fb.Exit(); break;
		}
	}
	down = '';
	window.Repaint();
}

function on_mouse_lbtn_dblclk(x, y) { if (!hitTest(x, y) && HAS_UIW) UIWizard.ToggleMaximize(); }
function on_mouse_rbtn_up(x, y) { return scaleMenu(x, y); }

// Full foobar2000 main menu (File / Edit / View / Playback / Library / Help).
function showMainMenu(x, y) {
	const root = window.CreatePopupMenu();
	const names = ['File', 'Edit', 'View', 'Playback', 'Library', 'Help'];
	const mgrs = [];
	names.forEach((n, i) => {
		const sub = window.CreatePopupMenu();
		const mm = fb.CreateMainMenuManager();
		const base = (i + 1) * 1000;
		mm.Init(n);
		mm.BuildMenu(sub, base, 999);
		sub.AppendTo(root, 0, n);
		mgrs.push({ mm, base });
	});
	const id = root.TrackPopupMenu(x, y);
	if (id > 0) {
		const g = mgrs[Math.floor(id / 1000) - 1];
		if (g) g.mm.ExecuteByID(id - g.base);
	}
	window.Repaint();
}

on_size();
