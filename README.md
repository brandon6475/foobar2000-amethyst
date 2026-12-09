# Amethyst for foobar2000

Made by **[@brandon6475](https://github.com/brandon6475)**

A dark, three-column layout for foobar2000: black panels, light purple accents, a
custom player bar and a "Now playing" side pane. The design is inspired by modern
streaming apps.

![Amethyst screenshot](screenshots/main.png)

```
┌────────────────┬──────────────────────────────┬──────────────────┐
│ Playlist       │ Playlist view                │ Now playing      │
│ switcher       │ (tracks, grouped by album)   │ art · title ·    │
│                │                              │ about · next     │
├────────────────┴──────────────────────────────┴──────────────────┤
│ Player bar   art/title   ⤨ ⏮ (▶) ⏭ ↻   ━━━━●───   🔊 ━━━━          │
└──────────────────────────────────────────────────────────────────┘
```

## Features

- **Player bar:** shuffle, previous, play/pause, next and repeat buttons, a seek bar, and a
  volume slider with a perceptual curve. The scroll wheel seeks or changes the volume.
- **Now playing pane:** large album art, an "About this track" card (album, year, genre,
  format, play count) and the next track in the queue.
- **Optional top bar:** main menu, search, settings, and its own minimize/maximize/close
  buttons for a borderless window (needs UI Wizard).
- **UI scale:** 100% to 200% from the right-click menu, for high-DPI screens.
- **Palette:** black `#000000` · panels `#121212` · cards `#1F1F1F` · accent `#B794F6`

## Requirements

| What | Tested version | Link |
|------|----------------|------|
| foobar2000 (64-bit) | 2.26 | <https://www.foobar2000.org/download> |
| Columns UI | 3.4.1 | <https://www.foobar2000.org/components/view/foo_ui_columns> |
| JSplitter | 3.8.12 | <https://www.foobar2000.org/components/view/foo_uie_jsplitter> |
| UI Wizard *(optional, for the top bar only)* | 0.2.8 | <https://www.foobar2000.org/components/view/foo_ui_wizard> |

Windows 10 or 11 is required, because the layout uses the built-in Segoe UI and Segoe MDL2 Assets fonts.

## Install

1. Install the components listed above (Preferences > Components > Install...), then
   switch the user interface to Columns UI.
2. Copy the `amethyst` folder into your foobar2000 profile folder:
   - Standard install: `%APPDATA%\foobar2000-v2\amethyst`
   - Portable install: `<foobar2000 folder>\profile\amethyst`

   Or run `install.ps1` (right-click > Run with PowerShell), which copies it for you.
3. Follow [docs/SETUP.md](docs/SETUP.md) to build the layout and load the scripts into
   the panels. It takes about five minutes.

## Credits

- Created and maintained by [@brandon6475](https://github.com/brandon6475).
- Built on [Columns UI](https://github.com/reupen/columns_ui) by reupen and
  [JSplitter](https://www.foobar2000.org/components/view/foo_uie_jsplitter) by
  Hyperblast.
- [foobar2000](https://www.foobar2000.org) by Peter Pawłowski.

This repository contains only original scripts and documentation. It does not include or
redistribute foobar2000, its components, or any fonts.

## License

[MIT](LICENSE) © 2026 [brandon6475](https://github.com/brandon6475)

## Disclaimer

This is an independent fan project. It is not affiliated with, endorsed by, or sponsored
by Spotify AB or any other streaming service. All trademarks belong to their respective
owners.
