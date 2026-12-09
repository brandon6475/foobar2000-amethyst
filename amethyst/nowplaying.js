'use strict';
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 brandon6475 (https://github.com/brandon6475)
// Project: https://github.com/brandon6475/foobar2000-amethyst
// Amethyst right-hand "Now playing" pane. Load in a JSplitter panel with:
//   include(`${fb.ProfilePath}amethyst\\nowplaying.js`);
// Recommended width: 300-420 px.

window.DefineScript('Amethyst Now Playing', { author: 'brandon6475', features: { drag_n_drop: false } });
include(`${fb.ProfilePath}amethyst\\common.js`);

let W = 0, H = 0;
let art = null, nextArt = null, nextHandle = null;
let scrollY = 0, contentH = 0;
let hotNext = false;
let nextRect = null;

function on_size() { W = window.Width; H = window.Height; clampScroll(); }
function clampScroll() { scrollY = Math.max(0, Math.min(scrollY, Math.max(0, contentH - H))); }

function getNextHandle() {
	try {
		const q = plman.GetPlaybackQueueHandles();
		if (q && q.Count > 0) return q[0];
	} catch (e) { /* ignore */ }
	try {
		const loc = plman.GetPlayingItemLocation();
		if (loc && loc.IsValid) {
			const items = plman.GetPlaylistItems(loc.PlaylistIndex);
			if (loc.PlaylistItemIndex + 1 < items.Count) return items[loc.PlaylistItemIndex + 1];
		}
	} catch (e) { /* ignore */ }
	return null;
}

function refresh() {
	loadNowPlayingArt((img) => { art = img; window.Repaint(); });
	nextHandle = getNextHandle();
	nextArt = null;
	if (nextHandle) {
		const h = nextHandle;
		utils.GetAlbumArtAsyncV2(window.ID, h, 0, false).then((r) => {
			if (nextHandle && nextHandle.Compare(h)) { nextArt = r && r.image ? r.image : null; window.Repaint(); }
		}).catch(() => {});
	}
	window.Repaint();
}

function card(gr, x, y, w, h) { roundRect(gr, x, y, w, h, S(8), C.card); }

function on_paint(gr) {
	if (!W || !H) return;
	gr.FillSolidRect(0, 0, W, H, C.panel);
	gr.SetSmoothingMode(4);
	const pad = S(16), iw = W - pad * 2;
	let y = S(16) - scrollY;
	const np = fb.GetNowPlaying();

	// Header: source playlist name (the context the track is playing from)
	let header = 'Now playing';
	try { const loc = plman.GetPlayingItemLocation(); if (loc && loc.IsValid) header = plman.GetPlaylistName(loc.PlaylistIndex); } catch (e) { /* ignore */ }
	gr.GdiDrawText(header, F.head, C.white, pad, y, iw, S(28), DT_LEFT_1);
	y += S(40);

	if (!np) {
		gr.GdiDrawText('Nothing playing', F.body, C.text2, pad, y, iw, S(24), DT_LEFT_1);
		contentH = y + scrollY + S(40);
		return;
	}

	// Artwork
	const aw = iw;
	if (art) drawCover(gr, art, pad, y, aw, aw); else drawNoArt(gr, pad, y, aw, aw);
	y += aw + S(18);

	// Title / artist
	gr.GdiDrawText(tf('%title%'), F.titleLg, C.white, pad, y, iw, S(34), DT_LEFT_1);
	y += S(34);
	gr.GdiDrawText(tf('[%artist%]'), F.body, C.text2, pad, y, iw, S(22), DT_LEFT_1);
	y += S(36);

	// About this track card
	const rows = [
		['Album', tf('[%album%]')],
		['Year', tf('[%date%]')],
		['Genre', tf('[%genre%]')],
		['Format', tf('[%codec%][ \u00B7 $if2(%bitrate%,) kbps][ \u00B7 $div(%samplerate%,1000) kHz]')],
		['Plays', tf('$if2(%play_count%,)')]
	].filter((r) => r[1] && r[1] !== '?');
	const rowH = S(40);
	const cardH = S(52) + rows.length * rowH + S(8);
	card(gr, pad, y, iw, cardH);
	const cx = pad + S(16), cw = iw - S(32);
	gr.GdiDrawText('About this track', F.cardH, C.white, cx, y + S(16), cw, S(22), DT_LEFT_1);
	let ry = y + S(52);
	rows.forEach(([k, v]) => {
		gr.GdiDrawText(v, F.body, C.white, cx, ry, cw, S(20), DT_LEFT_1);
		gr.GdiDrawText(k, F.small, C.text2, cx, ry + S(19), cw, S(18), DT_LEFT_1);
		ry += rowH;
	});
	y += cardH + S(16);

	// Next in queue card
	const qH = S(52) + S(56);
	card(gr, pad, y, iw, qH);
	gr.GdiDrawText('Next in queue', F.cardH, C.white, cx, y + S(16), cw, S(22), DT_LEFT_1);
	const ny = y + S(50);
	nextRect = { x: pad + S(8), y: ny - S(4), w: iw - S(16), h: S(56) };
	if (nextHandle) {
		if (hotNext) roundRect(gr, nextRect.x, nextRect.y, nextRect.w, nextRect.h, S(6), C.hover);
		const ts = S(48);
		if (nextArt) drawCover(gr, nextArt, cx, ny, ts, ts); else drawNoArt(gr, cx, ny, ts, ts);
		const tx = cx + ts + S(12), tw = cw - ts - S(12);
		gr.GdiDrawText(tf('%title%', nextHandle), F.body, C.white, tx, ny + S(2), tw, S(22), DT_LEFT_1);
		gr.GdiDrawText(tf('[%artist%]', nextHandle), F.small, C.text2, tx, ny + S(24), tw, S(20), DT_LEFT_1);
	} else {
		gr.GdiDrawText('End of playlist', F.small, C.text2, cx, ny, cw, S(48), DT_LEFT_1);
	}
	y += qH + S(16);

	contentH = y + scrollY;

	// Thin scrollbar when content overflows
	if (contentH > H) {
		const th = Math.max(S(30), Math.floor(H * H / contentH));
		const ty = Math.floor((H - th) * scrollY / (contentH - H));
		roundRect(gr, W - S(6), ty, S(4), th, S(2), C.track);
	}
}

function on_mouse_wheel(step) { scrollY -= step * S(60); clampScroll(); window.Repaint(); }

function on_mouse_move(x, y) {
	const h = !!(nextHandle && nextRect && x >= nextRect.x && x < nextRect.x + nextRect.w && y >= nextRect.y && y < nextRect.y + nextRect.h);
	if (h !== hotNext) { hotNext = h; window.SetCursor(h ? 32649 : 32512); window.Repaint(); }
}
function on_mouse_leave() { if (hotNext) { hotNext = false; window.Repaint(); } }
function on_mouse_lbtn_dblclk() { if (hotNext) fb.Next(); }
function on_mouse_rbtn_up(x, y) { return scaleMenu(x, y); }

function on_playback_new_track() { scrollY = 0; refresh(); }
function on_playback_stop(reason) { if (reason !== 2) { art = null; nextHandle = null; } window.Repaint(); }
function on_playback_queue_changed() { refresh(); }
function on_playlist_items_added() { refresh(); }
function on_playlist_items_removed() { refresh(); }
function on_playlist_items_reordered() { refresh(); }
function on_metadb_changed() { window.Repaint(); }
function on_playback_dynamic_info_track() { refresh(); }

refresh();
