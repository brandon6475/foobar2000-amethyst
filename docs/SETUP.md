# Setting up Amethyst

Before you start:
- The components from the [README](../README.md#requirements) are installed.
- Columns UI is the active user interface.
- The `amethyst` folder is in your profile folder.

Your current layout is not changed. Amethyst is created as a new Columns UI layout
preset, so you can switch back at any time.

## 1. Create the layout preset

Go to File > Preferences > Display > Columns UI > **Layout** tab.

1. Next to "Preset", click **New** and name it `Amethyst`.
2. Right-click the root item > **Change base > Vertical splitter**.
3. Build this tree. To add each panel, right-click an item > **Insert panel**:

```
Vertical splitter                         (root)
├── Horizontal splitter
│   ├── Vertical splitter                 (left column)
│   │   └── Playlist switcher
│   ├── Playlist view                     (middle)
│   └── JSplitter                         (right column)
└── JSplitter                             (bottom player bar)
```

4. Select the **bottom JSplitter**. Set Locked = on and Size = 90, and turn off
   "Show caption".
5. Select the **right JSplitter**. Set Locked = on and Size = 360, and turn off
   "Show caption".
6. Select the **left Vertical splitter**. Set Locked = on and Size = 280.
7. Click **Apply**. The three main areas are now in place.

## 2. Load the scripts into the JSplitter panels

Right-click inside each empty JSplitter panel > **Configure**. Replace the script text
with the line below for that panel, then click OK/Apply.

Bottom panel:
```js
include(`${fb.ProfilePath}amethyst\\playerbar.js`);
```

Right panel:
```js
include(`${fb.ProfilePath}amethyst\\nowplaying.js`);
```

If the text looks too small or too large, right-click either panel and choose
**UI scale** (use 125% or 150% on high-DPI displays). Both panels update together.

## 3. Colours (dark mode and purple selection)

Go to Preferences > Display > Columns UI:

- **Main** tab: set Mode / Dark mode = **Dark**.
- **Colours and fonts** tab > Colours. Set Element to **Global** and Mode to **Custom**:

| Setting                              | Hex     |
|--------------------------------------|---------|
| Item foreground                      | FFFFFF  |
| Item background                      | 121212  |
| Selected item foreground             | B794F6  |
| Selected item background             | 2A2A2A  |
| Inactive selected item foreground    | B794F6  |
| Inactive selected item background    | 1F1F1F  |
| Active item frame                    | B794F6  |

- Fonts (optional): Global, set Items = **Segoe UI 10pt** and Labels = **Segoe UI Semibold 10pt**.

## 4. Playlist view (middle column)

Go to Preferences > Display > Columns UI > **Playlist view**.

**Grouping** tab: turn on grouping and add a group with this script:
```
$if2(%album artist%,%artist%) · %album%
```
On the Artwork tab, turn on **Show artwork in groups**.

**Columns** tab: replace the existing columns with these:

| Name  | Display script                                                       | Align  | Width |
|-------|----------------------------------------------------------------------|--------|-------|
| #     | `$if(%isplaying%,$if(%ispaused%,❚❚,▶),$num(%tracknumber%,1))`         | Center | 40    |
| Title | `%title%`                                                            | Left   | 300   |
| Artist| `%artist%`                                                           | Left   | 200   |
| Album | `%album%`                                                            | Left   | 200   |
| Time  | `%length%`                                                           | Right  | 60    |

**Style** tab (global style script). This script adds row striping and colours the
now-playing row purple:
```
$if($odd(%list_index%),
  $set_style(back,$rgb(18,18,18),$rgb(42,42,42),$rgb(31,31,31)),
  $set_style(back,$rgb(26,26,26),$rgb(42,42,42),$rgb(31,31,31)))
$if(%isplaying%,$set_style(text,$rgb(183,148,246),$rgb(183,148,246),$rgb(183,148,246)))
```

## 5. Clean up the window

- Go to View > Layout and uncheck **Show toolbars** and **Show status bar**. The player
  bar replaces both.
- To switch between Amethyst and your previous layout, go to Preferences > Columns UI >
  Layout, choose a preset from the dropdown and click Apply.

## 6. Optional: top bar and borderless window

This step needs [UI Wizard](https://www.foobar2000.org/components/view/foo_ui_wizard).
The top bar hides the Windows title bar. It adds a main menu, a Home button (jump to
the playing track), Search and Settings, plus its own minimize/maximize/close buttons.
You can drag the bar to move the window, and double-click it to maximize.

1. In the Layout tab, add a **JSplitter** as the *first* child of the root Vertical
   splitter, above the Horizontal splitter. Set Locked = on and Size = 64, and turn
   off "Show caption".
2. Load this script into it:
   ```js
   include(`${fb.ProfilePath}amethyst\\topbar.js`);
   ```

## Mouse controls

- **Seek bar:** click or drag. The scroll wheel jumps ±5 s.
- **Volume:** click or drag, or use the scroll wheel. Click the speaker icon to mute.
- **Shuffle/repeat:** a purple icon with a dot means the mode is on. Click repeat to
  cycle off → all → one.
- **Now-playing title:** double-click it in the player bar to jump to the track in the
  playlist.
- **Right-click** any panel for UI scale and configure options.
- **Next in queue:** double-click it in the right pane to skip to that track.
