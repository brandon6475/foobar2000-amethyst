'use strict';
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 brandon6475 (https://github.com/brandon6475)
// Project: https://github.com/brandon6475/foobar2000-amethyst
// Amethyst bottom player bar. Load in a JSplitter panel with:
//   include(`${fb.ProfilePath}amethyst\\playerbar.js`);
// Recommended panel height: about 90 px at 100% scale.

window.DefineScript('Amethyst Player Bar', { author: 'brandon6475', features: { drag_n_drop: false } });
include(`${fb.ProfilePath}amethyst\\common.js`);

let W = 0, H = 0;
let art = null;
let hot = '';          // hovered element id
let down = '';         // pressed element id
let seekDrag = false, seekPos = 0;
let volDrag = false;
const R = {};          // hit rects: id -> {x,y,w,h}

const inR = (r, x, y) => r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

function layout() {
	const pad = S(16);
	const btn = S(32), play = S(34), gap = S(18);
	const rowY = Math.round(H * 0.18);
	const cx = Math.floor(W / 2);
	// transport row
	const order = ['shuffle', 'prev', 'play', 'next', 'repeat'];
	const widths = order.map((id) => (id === 'play' ? play : btn));
	const total = widths.reduce((a, b) => a + b, 0) + gap * (order.length - 1);
	let x = cx - Math.floor(total / 2);
	order.forEach((id, i) => {
		const w = widths[i];
		R[id] = { x, y: rowY + Math.floor((play - w) / 2), w, h: w };
		x += w + gap;
	});
	// progress row
	const barW = Math.min(Math.max(S(200), Math.floor(W * 0.38)), S(720));
	const barY = rowY + play + S(12);
	R.seek = { x: cx - Math.floor(barW / 2), y: barY - S(6), w: barW, h: S(16) };
	R.timeL = { x: R.seek.x - S(56), y: barY - S(8), w: S(48), h: S(16) };
	R.timeR = { x: R.seek.x + barW + S(8), y: barY - S(8), w: S(48), h: S(16) };
	// left: now playing
	const artSz = Math.min(S(56), H - S(24));
	R.art = { x: pad, y: Math.floor((H - artSz) / 2), w: artSz, h: artSz };
	R.info = { x: pad + artSz + S(14), y: R.art.y, w: Math.max(0, R.timeL.x - (pad + artSz + S(14)) - S(40)), h: artSz };
	// right: volume
	const vW = Math.min(S(110), Math.floor(W * 0.09));
	R.vol = { x: W - pad - vW, y: Math.floor(H / 2) - S(8), w: vW, h: S(16) };
	R.mute = { x: R.vol.x - S(36), y: Math.floor(H / 2) - S(14), w: S(28), h: S(28) };
}

function on_size() {
	W = window.Width; H = window.Height;
	if (W > 0 && H > 0) layout();
}

function shuffleOn() { return [3, 4, 5, 6].includes(plman.PlaybackOrder); }
function repeatMode() { const o = plman.PlaybackOrder; return o === 1 ? 1 : o === 2 ? 2 : 0; }

function drawIconBtn(gr, id, glyph, active) {
	const r = R[id];
	const col = active ? (hot === id ? C.accentHi : C.accent) : (hot === id ? C.white : C.text2);
	gr.GdiDrawText(glyph, F.icon, col, r.x, r.y, r.w, r.h, DT_CENTER_1);
	if (active) { // "on" indicator dot
		const d = S(4);
		gr.FillEllipse(r.x + r.w / 2 - d / 2, r.y + r.h + S(1), d, d, C.accent);
	}
}

function drawBar(gr, r, frac, hovered) {
	const th = S(4), y = r.y + Math.floor((r.h - th) / 2);
	frac = Math.max(0, Math.min(1, frac || 0));
	roundRect(gr, r.x, y, r.w, th, th / 2, C.track);
	const fw = Math.round(r.w * frac);
	if (fw > 0) roundRect(gr, r.x, y, Math.max(fw, th), th, th / 2, hovered ? C.accent : C.white);
	if (hovered) {
		const k = S(12);
		gr.FillEllipse(r.x + fw - k / 2, y + th / 2 - k / 2, k, k, C.white);
	}
}

function on_paint(gr) {
	if (!W || !H) return;
	gr.FillSolidRect(0, 0, W, H, C.black);
	gr.SetSmoothingMode(4);

	const np = fb.GetNowPlaying();
	// --- now playing (left)
	if (np) {
		if (art) drawCover(gr, art, R.art.x, R.art.y, R.art.w, R.art.h); else drawNoArt(gr, R.art.x, R.art.y, R.art.w, R.art.h);
		const half = Math.floor(R.info.h / 2);
		gr.GdiDrawText(tf('%title%'), F.title, C.white, R.info.x, R.info.y + S(4), R.info.w, half - S(2), DT_LEFT_1);
		gr.GdiDrawText(tf('[%artist%]'), F.small, C.text2, R.info.x, R.info.y + half, R.info.w, half - S(4), DT_LEFT_1);
	}

	// --- transport (center)
	drawIconBtn(gr, 'shuffle', IC.shuffle, shuffleOn());
	drawIconBtn(gr, 'prev', IC.prev, false);
	drawIconBtn(gr, 'next', IC.next, false);
	const rm = repeatMode();
	drawIconBtn(gr, 'repeat', rm === 2 ? IC.repeatOne : IC.repeat, rm > 0);

	const p = R.play;
	const pc = down === 'play' ? C.accentLo : hot === 'play' ? C.accentHi : C.accent;
	const grow = hot === 'play' ? S(1) : 0;
	gr.FillEllipse(p.x - grow, p.y - grow, p.w + grow * 2, p.h + grow * 2, pc);
	const playing = fb.IsPlaying && !fb.IsPaused;
	gr.GdiDrawText(playing ? IC.pause : IC.play, F.iconLg, C.black, p.x + (playing ? 0 : S(1)), p.y, p.w, p.h, DT_CENTER_1);

	// --- progress
	const len = fb.PlaybackLength;
	const t = seekDrag ? seekPos * len : fb.PlaybackTime;
	gr.GdiDrawText(fmtTime(fb.IsPlaying ? t : 0), F.small, C.text2, R.timeL.x, R.timeL.y, R.timeL.w, R.timeL.h, DT_RIGHT_1);
	gr.GdiDrawText(fmtTime(fb.IsPlaying ? len : 0), F.small, C.text2, R.timeR.x, R.timeR.y, R.timeR.w, R.timeR.h, DT_LEFT_1);
	drawBar(gr, R.seek, len > 0 ? t / len : 0, (hot === 'seek' || seekDrag) && len > 0);

	// --- volume (right)
	const v = fb.Volume;
	const vg = v <= -100 ? IC.mute : v < -20 ? IC.vol1 : v < -6 ? IC.vol2 : IC.vol;
	gr.GdiDrawText(vg, F.iconSm, hot === 'mute' ? C.white : C.text2, R.mute.x, R.mute.y, R.mute.w, R.mute.h, DT_CENTER_1);
	drawBar(gr, R.vol, vol2pos(v), hot === 'vol' || volDrag);
}

// ---------- mouse
function hitTest(x, y) {
	for (const id of ['play', 'prev', 'next', 'shuffle', 'repeat', 'mute']) if (inR(R[id], x, y)) return id;
	if (inR(R.seek, x, y)) return 'seek';
	if (inR(R.vol, x, y)) return 'vol';
	if (inR(R.art, x, y) || inR(R.info, x, y)) return 'info';
	return '';
}

function setSeekFromX(x) { seekPos = Math.max(0, Math.min(1, (x - R.seek.x) / R.seek.w)); }
function setVolFromX(x) {
	const pos = Math.max(0, Math.min(1, (x - R.vol.x) / R.vol.w));
	fb.Volume = pos <= 0 ? -100 : pos2vol(pos);
}

function on_mouse_move(x, y) {
	if (seekDrag) { setSeekFromX(x); window.Repaint(); return; }
	if (volDrag) { setVolFromX(x); return; }
	const h = hitTest(x, y);
	if (h !== hot) { hot = h; window.SetCursor(h && h !== 'info' ? 32649 : 32512); window.Repaint(); }
}

function on_mouse_leave() { if (!seekDrag && !volDrag) { hot = ''; window.Repaint(); } }

function on_mouse_lbtn_down(x, y) {
	down = hitTest(x, y);
	if (down === 'seek' && fb.IsPlaying && fb.PlaybackLength > 0) { seekDrag = true; setSeekFromX(x); }
	if (down === 'vol') { volDrag = true; setVolFromX(x); }
	window.Repaint();
}

function on_mouse_lbtn_up(x, y) {
	const id = hitTest(x, y);
	if (seekDrag) { seekDrag = false; fb.PlaybackTime = seekPos * fb.PlaybackLength; }
	else if (volDrag) { volDrag = false; }
	else if (id && id === down) {
		switch (id) {
			case 'play': fb.IsPlaying ? fb.PlayOrPause() : fb.Play(); break;
			case 'prev': fb.Prev(); break;
			case 'next': fb.Next(); break;
			case 'shuffle': plman.PlaybackOrder = shuffleOn() ? 0 : 4; break;
			case 'repeat': { const rm = repeatMode(); plman.PlaybackOrder = rm === 0 ? 1 : rm === 1 ? 2 : 0; break; }
			case 'mute': fb.VolumeMute(); break;
		}
	}
	down = '';
	window.Repaint();
}

function on_mouse_lbtn_dblclk(x, y) { if (hitTest(x, y) === 'info') fb.RunMainMenuCommand('Activate playing'); }

function on_mouse_wheel(step) {
	if (hot === 'vol' || hot === 'mute') { step > 0 ? fb.VolumeUp() : fb.VolumeDown(); }
	else if (hot === 'seek' && fb.IsPlaying) { fb.PlaybackTime = Math.max(0, fb.PlaybackTime + step * 5); }
}

function on_mouse_rbtn_up(x, y) { return scaleMenu(x, y); }

// ---------- playback callbacks
function refreshArt() { loadNowPlayingArt((img) => { art = img; window.Repaint(); }); }
function on_playback_new_track() { refreshArt(); window.Repaint(); }
function on_playback_stop(reason) { if (reason !== 2) { art = null; } window.Repaint(); }
function on_playback_pause() { window.Repaint(); }
function on_playback_starting() { window.Repaint(); }
function on_playback_time() { if (!seekDrag) window.Repaint(); }
function on_playback_seek() { window.Repaint(); }
function on_playback_order_changed() { window.Repaint(); }
function on_playback_dynamic_info_track() { refreshArt(); window.Repaint(); }
function on_volume_change() { window.Repaint(); }

refreshArt();
