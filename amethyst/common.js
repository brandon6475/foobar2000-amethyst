'use strict';
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 brandon6475 (https://github.com/brandon6475)
// Project: https://github.com/brandon6475/foobar2000-amethyst
// Amethyst - a dark 3-column layout for foobar2000 (Columns UI + JSplitter): shared palette & helpers.
// All-black theme with light purple as the accent.

const C = {
	black:    0xff000000,
	panel:    0xff121212, // panel surface
	card:     0xff1f1f1f, // raised cards / buttons
	hover:    0xff2a2a2a,
	line:     0xff333333,
	track:    0xff4d4d4d, // progress / volume track
	muted:    0xff535353,
	white:    0xffffffff,
	text2:    0xffb3b3b3, // secondary text
	text3:    0xff7a7a7a, // tertiary text
	accent:   0xffb794f6, // light purple
	accentHi: 0xffc9adff, // accent hovered
	accentLo: 0xffa07de8  // accent pressed
};

// DPI scale: right-click a panel to change. Shared across panels via the same property name.
// UI Wizard (foo_ui_wizard) is exposed as an ActiveX object, not a global.
let UIW = null;
try { UIW = new ActiveXObject('UIWizard'); } catch (e) { UIW = null; }
const SC_DEFAULT = (UIW && UIW.DisplayDPI) ? Math.round(UIW.DisplayDPI / 96 * 100) / 100 : 1;
let SC = window.GetProperty('Amethyst - UI scale (1 = 100%)', SC_DEFAULT);
const S = (v) => Math.round(v * SC);

// Fonts: Segoe UI and Segoe MDL2 Assets ship with Windows 10/11.
let F = {};
function buildFonts() {
	const ff = (name, size, style) => {
		try { return gdi.Font(name, S(size), style || 0); } catch (e) { return gdi.Font('Segoe UI', S(size), style || 0); }
	};
	F = {
		title:   ff('Segoe UI Semibold', 14),
		titleLg: ff('Segoe UI', 24, 1),
		head:    ff('Segoe UI', 16, 1),
		body:    ff('Segoe UI', 13),
		small:   ff('Segoe UI', 12),
		cardH:   ff('Segoe UI', 14, 1),
		icon:    ff('Segoe MDL2 Assets', 16),
		iconSm:  ff('Segoe MDL2 Assets', 14),
		iconLg:  ff('Segoe MDL2 Assets', 14)
	};
}
buildFonts();

// Segoe MDL2 Assets glyphs
const IC = {
	play: '\uE768', pause: '\uE769', prev: '\uE892', next: '\uE893',
	shuffle: '\uE8B1', repeat: '\uE8EE', repeatOne: '\uE8ED',
	vol: '\uE767', vol1: '\uE993', vol2: '\uE994', mute: '\uE74F', queue: '\uE90B'
};

// GDI DrawText flags
const DT = { CENTER: 0x1, RIGHT: 0x2, VCENTER: 0x4, WORDBREAK: 0x10, SINGLE: 0x20, NOPREFIX: 0x800, ELLIPSIS: 0x8000 };
const DT_LEFT_1 = DT.VCENTER | DT.SINGLE | DT.NOPREFIX | DT.ELLIPSIS;
const DT_CENTER_1 = DT.CENTER | DT.VCENTER | DT.SINGLE | DT.NOPREFIX;
const DT_RIGHT_1 = DT.RIGHT | DT.VCENTER | DT.SINGLE | DT.NOPREFIX;

function tf(pattern, handle) {
	const t = fb.TitleFormat(pattern);
	return handle ? t.EvalWithMetadb(handle) : t.Eval();
}

function fmtTime(sec) {
	if (!isFinite(sec) || sec < 0) sec = 0;
	sec = Math.floor(sec);
	const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
	return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

// Safe rounded rect (GDI+ throws if arc is larger than the rect).
function roundRect(gr, x, y, w, h, r, col) {
	if (w <= 0 || h <= 0) return;
	const a = Math.max(0, Math.min(r * 2, w, h) - 1);
	if (a < 2) { gr.FillSolidRect(x, y, w, h, col); return; }
	gr.FillRoundRect(x, y, w, h, a / 2, a / 2, col);
}

// Draw image scaled to cover a square/rect area (center crop).
function drawCover(gr, img, x, y, w, h) {
	if (!img) return;
	const ir = img.Width / img.Height, r = w / h;
	let sx = 0, sy = 0, sw = img.Width, sh = img.Height;
	if (ir > r) { sw = img.Height * r; sx = (img.Width - sw) / 2; }
	else { sh = img.Width / r; sy = (img.Height - sh) / 2; }
	gr.DrawImage(img, x, y, w, h, sx, sy, sw, sh);
}

// Placeholder when there is no artwork.
function drawNoArt(gr, x, y, w, h) {
	gr.FillSolidRect(x, y, w, h, C.hover);
	gr.GdiDrawText('\u266B', gdi.Font('Segoe UI', Math.max(8, Math.round(h * 0.4))), C.muted, x, y, w, h, DT_CENTER_1);
}

// Async album art loader for the now-playing track.
function loadNowPlayingArt(cb) {
	const h = fb.GetNowPlaying();
	if (!h) { cb(null); return; }
	utils.GetAlbumArtAsyncV2(window.ID, h, 0, false).then((r) => cb(r && r.image ? r.image : null)).catch(() => cb(null));
}

// Volume dB <-> slider position (perceptual curve, like most players).
const vol2pos = (v) => (Math.pow(10, v / 50) - 0.01) / 0.99;
const pos2vol = (p) => 50 * Math.log(0.99 * p + 0.01) / Math.LN10;

const PROJECT_URL = 'https://github.com/brandon6475/foobar2000-amethyst';

// Shared right-click menu: UI scale, panel actions, credit.
function scaleMenu(x, y) {
	const m = window.CreatePopupMenu();
	const opts = [1, 1.25, 1.5, 1.75, 2];
	opts.forEach((v, i) => m.AppendMenuItem(v === SC ? 0x8 : 0, i + 1, `UI scale ${Math.round(v * 100)}%`));
	m.AppendMenuSeparator();
	m.AppendMenuItem(0, 101, 'Reload panel');
	m.AppendMenuItem(0, 100, 'Configure panel...');
	m.AppendMenuSeparator();
	m.AppendMenuItem(0, 102, 'Amethyst by @brandon6475 (GitHub)');
	const id = m.TrackPopupMenu(x, y);
	if (id >= 1 && id <= opts.length) {
		SC = opts[id - 1];
		window.SetProperty('Amethyst - UI scale (1 = 100%)', SC);
		buildFonts();
		if (typeof on_size === 'function') on_size();
		window.Repaint();
		window.NotifyOthers('amethyst_scale', SC);
	} else if (id === 101) {
		window.Reload();
	} else if (id === 100) {
		window.ShowConfigure();
	} else if (id === 102) {
		try { new ActiveXObject('WScript.Shell').Run(PROJECT_URL); } catch (e) { /* ignore */ }
	}
	return true;
}

function on_notify_data(name, info) {
	if (name === 'amethyst_scale') {
		SC = info;
		window.SetProperty('Amethyst - UI scale (1 = 100%)', SC);
		buildFonts();
		if (typeof on_size === 'function') on_size();
		window.Repaint();
	}
}
