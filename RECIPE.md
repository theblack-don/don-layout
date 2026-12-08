# Don Layout

A quiet, dark Herdr window with a fixed 268px rail on the left, a slim tab bar, framed terminal cards in the middle, and a Files panel on the right. The rail holds spaces, their folders, git facts, and the agents list; the footer holds Settings and Add machine. The window has no system title bar of its own: the rail's brand row and the tab bar are the top edge. In a light appearance the same layout uses Herdr's `paper` theme; in dark it uses the shipped `noctalia` theme with its lavender accent.

![Don Layout](preview.png)

## What you see

The window is one row: the sidebar, then the work area. The sidebar is exactly **268px** at zoom 1 (`min 44`, `max 480`), filled with the `chrome` color (**#141318** in noctalia), and is not drag-resizable. The work column is the rest.

**Sidebar, top to bottom**

- **Brand, 46px.** `workspace-chrome`: the Herdr mark (20px, rounded 5px), the word "Herdr" in 13.5px semibold `foreground` (**#e6e1e9**), a 26px search button, and a 26px sidebar-toggle button. The row is `window_drag`; dragging it moves the window. With the sidebar folded, the brand keeps only the sidebar-toggle; on macOS the traffic lights fill that row instead. On macOS the row adds 76px of left padding for the traffic lights.
- **Spaces, weight 1.451, min 90px.** A 31px header "Spaces" in 11.5px `dim` (**#cac4cf**), with a folder-plus button (New folder) and a plus button (New space). Below it, user folders and space rows. A space row is 30px high, 8px side padding, 8px radius, 9px gaps: an 18px letter avatar (10.5px bold, `muted`), the space name up to 150px, then only the unusual git facts in 11.5px `dim` — repo, branch, `↑ahead`, `↓behind` — and, when the tree is dirty, the name turns `accent` and a `+added −deleted` pair appears in 11px. A worktree row is 28px, indented 22px, with a branch icon. A folder header is 26px, 12px text, with a chevron, folder icon, name, and space count; a machine header is 26px, 11px text, with a monitor/server icon, machine name, connection state, plus, a 6px status dot, and a chevron. When a repo is dirty its name turns `accent` and shows `+added −deleted`, or `N changed` when the line counts are zero. The active row is `selected` (**#201f24**); hover is `hover` (**#1c1b20**).
- **Agents, weight 0.549, min 90px.** A 41px header "Agents" in 11.5px `dim` with a sort icon on the right. Group headers are 30px, 11px medium; agent rows are 30px, 8px radius, 9px gaps; sub-agent rows are 26px with 39px left padding and tree lines. A row carries a 16px program icon, the space name (priority view) or tab/detail (grouped view), an optional machine name in 10px, the duration in 11px, and the status. Hover replaces the duration with a pin button; clicking it pins the agent to the top.
- **Footer, 69px.** `workspace-chrome` with `{ "footer": true }`: a top border and two 28px rows — Settings (opens `app.settings`) and Add machine (opens the `machine-add` mod) — with 14px icons and 13px text.

**Tab bar, 42px.** `my-tabs` fills the row with `chrome` and a 1px bottom border. Tabs are 29px high, 10px side padding, 7px gaps, 7px radius, 12.8px text. The active tab is `raised` (**#1c1b20**) with a border and `foreground`; inactive tabs are `chrome` and `muted`. A tab shows its program icon at 14px, a name capped at 170px, ` Z` when zoomed, a 12px working spinner, a 6px blocked/done dot, and, when active, a 12px close button. The row scrolls horizontally. On the right sit 26px buttons: `+` (New tab), then **opencode**, **Files**, and **Changes**, each with a 14px icon. The active panel button is `selected` with `foreground`; the others are `chrome` with `muted`.

**Body, 8px padding and 8px gap.** The main pane and the right panel are separate cards on the `canvas` background.

- **Main pane card.** Pane frame: `radius 10`, `gap 8`, `background: background`, 1px `border` border, 1px `accent` focus border, and `lone: true` so even a one-pane tab is framed. Each pane has a **30px header, always visible, on top**: `background`, 1px bottom border, 10px side padding, 8px gap, 12px text. The header shows a 14px program icon, the program name (max 260px, medium, `foreground`), the folder in `dim`, and the status. Hovering the header reveals 14px buttons with 3px padding and 4px radius: split right, split down, zoom/unzoom, close.
- **Panel, 582px wide (`min 280`, `max 900`).** A column whose only child is the `panel-body` stack. Its children are `files` (`my-files`) and `changes` (`my-changes`), with `files` active in the published file. The opencode block appears here at runtime when started. Each panel draws its own card: 10px radius, 1px `border`, `background`, a 42px header, and 28px rows. Files shows "Files" on the left and the folder name on the right; Changes shows "Changes", a file-count pill, `+added`/`−deleted`, and Stage all. The panel's left edge is the `work-body` row divider and can be dragged between 280 and 900px.
- **Status bar, 28px.** `workspace-status`: 14px side padding, 16px gaps, an 11.8px `muted` row with a monitor icon and "This computer" (or the machine name), the space's branch, a 6px dot and "N agents" (plus "· N needs you" when any agent is blocked), and the palette hint on the right. The hint is computed from the reader's `app.palette` binding.

**Color and type.** The root sets `theme: { light: "paper", dark: "noctalia" }`, `terminal_padding: [14, 12]`, a 1px `border` divider, `background: canvas`, and `titlebar: none` with `traffic_lights: [12, 16]`. The layout sets no fonts: terminals use the reader's settings (Herdr defaults, JetBrains Mono 14 at zoom 1), and mods use Geist at their own px sizes. The noctalia theme's exact values are `chrome #141318`, `raised/hover #1c1b20`, `selected #201f24`, `foreground #e6e1e9`, `muted/dim #cac4cf`, `accent #cdbdff`, `accent_foreground #34275e`, background `#141318`, selection `#48454e`, and cursor `#e6e1e9`; the ANSI ramp runs from `#48454e` to `#e6e1e9` as in `themes/noctalia.json`.

## How it behaves

**Agent status.** The agent list, pane headers, tabs, and the compact space rail all read the same status.

- **working** — a 12px ring spinner turning once every 900ms, in `working`; in the Agents list, the tab, and the pane header. The sidebar space row itself shows no spinner.
- **blocked** — a compact 10.5px semibold pill reading **"Needs you"**, on `blocked` with hex alpha `26` (about 15% opaque); 18px high, 5px radius, 6px side padding. In the compact rail the pill becomes a 14px `!` badge. A 6px `blocked` dot marks the tab.
- **done** — a 7px `done` dot in the agent row and a 6px dot on the tab. It becomes idle once somebody looks at it.
- **idle** — a 7px ring with a 1.5px `idle` border in the agent row; no dot on the tab.
- Group headers fold and show the group's most urgent status when folded. A tab's status is the most urgent of its agents (blocked > done > working > idle). The full Spaces rows deliberately show no agent status; only the compact rail draws a space's `●` (blocked or done) or `·` (otherwise), colored by status.

**Clicks, hovers, and keys**

- **Tabs.** Click selects. Press and drag to another tab reorders (`tab.move`); double-click renames. Right-click opens the shipped `menu` with Rename, New tab, and Close. The scroll wheel over the bar goes to the previous/next tab. The close button on the active tab closes it.
- **Spaces.** Click selects. Press and drag reorders within the machine; an accent 2px line shows where it will land. Drag a space onto a folder header to put it in that folder. Drag a folder header to reorder folders. Click a folder header to fold or unfold it. Right-click a space or a folder header opens `my-menu`. The header's folder-plus opens `space-folders` for a new folder; the plus opens `space.new`.
- **Agents.** Click a row to focus its pane, or a side opencode panel to select that space and show the panel. Hover shows a pin; clicking pins or unpins via `terminal.pin`. Click a group header or a sub-agent fold chevron to fold. Click the sort icon to open a 200×140 popup with **Priority** (Pinned, Needs you, Done, Working, Idle) and **Grouped by space**; the choice is stored in shared `agents.sort`. A sub-agent row focuses its pane when it has one, otherwise peeks with `terminal.peek`.
- **Files.** Click a folder to expand or collapse it; contents load lazily. Click a file to preview it read-only with syntax highlighting. Alt-click copies the full path and pastes it into the focused terminal; Shift-click opens `hx <path>` in a right split; dragging a file row 6px or more copies and pastes its path. The back arrow leaves the preview. Git status marks are `A` (ansi2), `M` (blocked), `D`/`U` (ansi1). The tree refreshes every 10 seconds and on `watchFolder` changes; it is capped at 500 entries per folder and 5,000 total.
- **Changes.** Click a file to show or hide its diff. **Stage all** runs `git add .`; **Commit** runs `git add -A` then `git commit -m <message>`; **Push** runs `git push`. Commit is enabled only with a non-empty message; all three are disabled while a git command runs. Esc leaves the message field. The diff is a virtual list of 20px rows with line numbers, green/red add/remove backgrounds, hunk headers, and 1,500-line/4,000-character caps. There is no confirmation before commit or push.
- **Pane header.** Click focuses the pane. Hovering shows split right, split down, zoom/unzoom, and close for that pane; each acts on the pane the header belongs to, not the focused one.
- **Panel buttons.** Clicking Files or Changes shows that stack child and opens the panel; clicking the active one hides the panel. Clicking opencode starts it when needed, or toggles its panel. The last panel is remembered per space in localStorage and restored on space switch. Each space can have a different panel (or none).
- **Menus.** `my-menu` is the space and folder menu: 31px rows, 12.8px text, a 14px icon, an optional global-key hint on the right, separators before destructive groups, hover/`selected` highlight, and ↑/↓/Enter/Esc keys. Space items: Rename; New worktree/Open worktree when the space is a git repo; Remove worktree when it is a linked checkout; New folder with this space…; Remove from folder when assigned; Move to <folder> for each other folder; Close. Folder items: Rename folder…, Delete folder…. The mod also has tab, pane, and global sections (Rename/New tab/Close; Split right, Split down, Zoom, Send right-clicks to pane / Use Herdr right-click menu, Send back to <parent> for a kept sub-agent, Close pane; New space, Keybinds, themes graphite, ink, moss, atom-one-dark), but this layout does not open them. Tab right-clicks use Herdr's shipped `menu`; terminal right-clicks also use the shipped `menu` because the layout does **not** set `terminal_menu`. The `+` opens `new-menu`: Terminal, a "Start an agent" list of installed agents (1–9 start one), New space, New worktree…, and Open worktree….
- **What moves.** The sidebar is `resizable: false`; its width changes only through `layout.resize`, for example the brand's sidebar-toggle, which folds it to 44px (76px on macOS) and restores `shared("sidebar.width")` (268 by default). Below 160px both sidebar mods draw a compact rail: numbered spaces with status glyphs, machine headers without names, numbered agent rows, and a `»` button to unfold. The panel edge drags 280–900px. Split panes can be resized and dragged by the app's top-center grip; a center drop swaps, an edge drop places beside. The brand and tab bar are `window_drag`: dragging them moves the window, double-click maximizes, and their buttons stop the press so they do not drag.
- **Spaces, folders, machines, worktrees.** The spaces list groups worktree spaces under their main checkout (the mod issues `space.move` to nest them) and shows each space's branch, ahead/behind, and uncommitted diff. Local repos are watched with `watchFolder`; remote spaces are refreshed with `git` over that machine. With more than one machine known, each machine gets a foldable header with connection state, a plus for a new space there, and "New space there" when empty. A machine that was rebuilt offers Connect. Folder membership is shared state; a space can be moved into a folder from its menu or by drag. "New worktree", "Open worktree", and "Remove worktree" open the shipped `worktree` dialog.
- **opencode.** `my-tabs` starts one session per space, only for a local space: `hc run --bg --keep --no-parent --json --cwd <focused pane cwd> --label herdr.panel=opencode --label herdr.panel.space=<space-id> -- opencode`. It writes an `opencode` terminal block into `panel-body`, selects it, shows the panel, and focuses it. The live address is stored per space in localStorage and written back into the layout. Switching spaces restores that space's panel choice. When the session is no longer live, the block is removed; when a space stays closed for two 60-second ticks, its session is killed. If `opencode` is missing or `hc run` fails, the mod posts a notification with the error.
- **Files preview.** The panel follows the focused pane's live folder (or a focused layout terminal block's terminal), so it moves with `cd`. It reads with `readTextFile`, so a remote space reads on its machine. Binary or unreadable files show an error instead of text; a 400,000-character preview is truncated. There are no write controls.

## Built from

**Node tree** (exact ids and sizes; all px are at zoom 1):

```text
root (row; background canvas; theme {light paper, dark noctalia};
      terminal_padding [14,12]; divider 1px border;
      titlebar none; traffic_lights [12,16])
├─ sidebar (column; 268px; min 44; max 480; background chrome; resizable false)
│  ├─ brand (block; 46px; mod workspace-chrome; window_drag true)
│  ├─ sidebar-lists (column)
│  │  ├─ spaces (block; weight 1.4512240886688232; min 90; mod my-spaces)
│  │  └─ agents (block; weight 0.548774778842926; min 90; mod my-agents)
│  └─ sidebar-footer (block; 69px; mod workspace-chrome; props {footer:true})
└─ work (column; resizable false)
   ├─ tabs (block; 42px; mod my-tabs; window_drag true)
   ├─ work-body (row; padding 8; gap 8)
   │  ├─ main (block; content tab:"active"; pane frame)
   │  └─ panel (column; 582px; min 280; max 900)
   │     └─ panel-body (stack; active "files")
   │        ├─ files (block; mod my-files)
   │        └─ changes (block; mod my-changes)
   └─ status (block; 28px; mod workspace-status)
```

The pane frame on `main` is:

```json
{ "header": { "content": { "mod": "pane" }, "reveal": "always", "height": 30, "position": "top" },
  "background": "background",
  "border": { "width": 1, "color": "border" },
  "focus": { "width": 1, "color": "accent" },
  "radius": 10, "gap": 8, "lone": true }
```

The published `panel-body` deliberately has no `opencode` child and `active: "files"`. `my-tabs` adds the block at runtime with the live terminal address; the author's local layout had a machine-specific `opencode` block, which must not be copied.

**Mods and their props**

- `my-spaces` — clone of `spaces` 0.1.13; `mod.json` `{ "place": "none", "title": "Spaces", "cloned_from": { "name": "spaces", "version": "0.1.13" } }`. No props. Draws folders, machine groups, worktree nesting, git tails, the compact rail, and opens `my-menu` / `space-folders`.
- `my-agents` — clone of `agents` 0.1.15; place `none`, title "Agents". No props. Draws priority/grouped agent lists, sub-agent trees, pins, durations, the sort popup, and the compact rail. Calls `setAgentOrder` with its visible list.
- `my-tabs` — clone of `tabs` 0.1.15; place `none`, title "Tabs". No props. Draws tabs, the `+` (`new-menu`), panel buttons, and the opencode lifecycle.
- `my-files` — clone of `files` 0.1.13; place `none`. No props. Draws the Files card: tree, preview, git marks, path drag/paste, shift-click `hx`.
- `my-changes` — clone of `changes` 0.1.13; place `none`. No props. Draws the Changes card: stage, diff, commit, push.
- `my-menu` — clone of `menu` 0.1.13; place `none`. Props supplied by its callers: `{ tab: "space" | "tab" | "space-folder" | "pane" | "global", target: { ... } }` and `overlay`. Draws the context menus.
- `space-folders` — original custom mod; place `none`. Props `{ mode: "new" | "rename" | "delete", space?, id?, value?, name?, count? }`. Draws the 380×230 folder dialogs and writes shared `space.folders`.
- `new-menu` — original custom mod; place `none`. No props. Draws the 250×512 New tab popup, lists installed agents with `knownAgents`, and opens `worktree`.

**Shipped mods and assets used**

- `workspace-chrome` for the 46px brand and 69px footer. Its SVGs are used across the sidebar: `search`, `sidebar`, `settings`, `plus`, `folder`, `folder-plus`, `chevron-down`, `chevron-right`, `monitor`, `server`, `branch`, `spinner`, `clock`, `layers`, `check`, `pin`, `pin-off`, `square-pen`, `x`, `terminal`, `panel-right`, `square`, `minus`, `git-branch`.
- `workspace-status` for the 28px status bar.
- `pane` for every 30px pane header.
- `menu` for tab right-clicks; `worktree` for its dialog; `machine-add` from the footer.
- `files/file.svg`, `changes/changes.svg`, and `pane/close.svg` for tab-bar and header icons; `icons/opencode.svg` and `icons/shell.svg` from the app's icon set.
- `my-tabs` ships `win-close.svg`, `win-max.svg`, `win-min.svg`, and `win-restore.svg`, but the current code does not reference them.
- `my-files` ships `chevron-down.svg`, `chevron-right.svg`, `file.svg`, `folder.svg`; `my-changes` ships `changes.svg`.

**Herdr functions and commands**

- Data and helpers: `spaces()`, `agents()`, `terminals()`, `panes()`, `focused()`, `machines()`, `layout()`, `theme()`, `settings()`, `keys()`, `window()`, `props()`, `shared()` / `setShared()`, `localStorage`, `run()`, `openOverlay()` / `closeOverlay()`, `notify()`, `exec()`, `hc()`, `readTextFile()`, `watchFolder()`, `setAgentOrder()`, `knownAgents()`.
- Layout: `layout.select`, `layout.show`, `layout.hide`, `layout.set`, `layout.resize`.
- Spaces: `space.select`, `space.new`, `space.move`, `space.close`.
- Tabs: `tab.select`, `tab.move`, `tab.rename`, `tab.close`, `tab.new`.
- Panes: `pane.focus`, `pane.split`, `pane.zoom`, `pane.close`.
- Terminals: `terminal.pin`, `terminal.peek`, `terminal.right_click`, `terminal.park`, `terminal.paste`.
- App: `app.settings`, `app.palette`, `app.help`, `app.theme`; `mod.open` for `machine-add`.
- The worktree dialog's own commands are the shipped mod's; `my-menu` opens it with props `{space, folder?, action: "new" | "open" | "remove"}`.

**Programs run**

`git` for status, branch, ahead/behind, diff numbers, diffs, add, commit, and push; `sh` for directory listing; `hc` for `machine ls`, `run` (opencode), and `kill`; `opencode` for the side panel; `hx` for Shift-click in Files; `powershell` as the Windows directory-listing fallback. No network fetch is made by any mod.

## Watch out

- **External programs are required.** `opencode` and `hx` must be installed; `git`, `sh`, and `hc` must be on PATH. `my-tabs` starts opencode only for local spaces (`space.machine` must be null) and notifies an error when `hc run` fails. Shift-clicking a file in Files hardcodes `hx`; without it that action fails.
- **The mods run programs and read outside their folder.** They call `git`, `sh`, and `hc`, read pane folders with `readTextFile`, and watch them with `watchFolder`. They are trusted code, not sandboxed. The sidebar's `space.move` can reorder the reader's spaces to nest worktrees; Changes commits with `git add -A` and pushes without asking.
- **No title-bar buttons on Linux or Windows.** The root hides the system title bar (`titlebar: "none"`), and neither the brand nor the tab bar draws minimize/maximize/close. On macOS the system traffic lights sit at `[12, 16]`; the brand adds 76px of left padding there. The four `my-tabs` `win-*.svg` files are unused by the current code.
- **These IDs are load-bearing:** `sidebar` (both sidebar mods' narrow check and `layout.resize`), `panel`, `panel-body`, `opencode` (`my-tabs` reads and writes the stack), `files`, and `changes` (the stack children and the per-space panel memory). Renaming one breaks the panel logic.
- **Only the root look applies.** This Herdr version applies the root's theme, colors, fonts, terminal padding, and divider; a block-level look is not applied yet. Keep the look on the root.
- **Generated files are excluded.** Each mod folder will get its own `gpui-kit.d.ts` and `jsconfig.json` from the app. Do not ship them; the app regenerates them.
- **No keys are shipped.** There is no `keys.json`; the author's alt-hjkl bindings are intentionally not included. Menu and new-menu shortcut hints read the reader's `keys()` and can be blank if a command is unbound.
- **`terminal_menu` is not set.** Terminal right-clicks use Herdr's shipped `menu`, and tab right-clicks use the shipped `menu` too. `my-menu` is used for spaces and folders. Add `"terminal_menu": "my-menu"` to the root if you want its pane items on terminals too.
- **The published layout has no opencode block.** `panel-body` contains only `files` and `changes`, with `active: "files"`. `my-tabs` creates the opencode block at runtime and writes the live address into the layout. Do not reintroduce a fixed terminal address.
- **The root has no `preview` field.** Settings shows a plain frame for this layout; the repository's `preview.png` is the share image, not a live settings preview.
- **The sidebar cannot be dragged narrower.** It is `resizable: false`; use the brand's toggle (`layout.resize`) to fold to 44px or 76px on macOS and restore `shared("sidebar.width")` (268 by default). Below 160px the mods draw their compact rails.
- **The status bar counts every agent in the window,** not just the selected space (`workspace-status` reads `agents()` directly). The Agents list itself is grouped by space.
- **Empty agents list is normal on a fresh setup.** Agents only appear when a program reports OSC 7501 status; older versions and agents inside tmux may not. The empty text is exactly: "No agent status yet. Agents show up here when they report their status. Older versions and agents inside tmux may not."
- **The preview is a staged demo.** `preview.png` shows three sample spaces in `/tmp/opencode/don-layout-preview`; the shipped `my-spaces` lists every space. The screenshot was taken at zoom 1.1 (2520×1270 physical pixels) in the dark noctalia appearance.

## Done when

1. All eight mod folders pass:

   ```sh
   for d in my-spaces my-agents my-tabs my-files my-changes my-menu space-folders new-menu; do
     herdr-app check "mods/$d" || exit 1
   done
   ```

2. `herdr-app do layout.switch --name don-layout` prints `{"ok": true}`, and `herdr-app status` reports `"layout": "don-layout"` with no `layout.error`. (An unrelated unreachable-machine layout error may still appear; it is not this layout.)
3. The window shows, left to right: the 268px rail with brand, Spaces, Agents, and footer; the 42px tab bar; the framed pane card with its 30px header; the 582px Files panel; and the 28px status bar.
4. Opening Files on a git repo lists that repo (for the demo, `README.md`, `src/`, and `notes.md` with `M`/`A` marks). Clicking a file shows a read-only syntax-highlighted preview; the back arrow returns to the tree.
5. Right-clicking a space opens the `my-menu` popup with Rename, worktree items where the repo allows them, New folder with this space…, and Close; ↑/↓/Enter/Esc work. Right-clicking a tab opens the shipped tab menu.
6. A working agent shows the spinner in the Agents list and its pane header; a blocked one shows the "Needs you" pill; a done one shows the dot; an idle one shows the ring. Its tab shows the blocked or done dot; folding the sidebar shows the space's `●` in the compact rail.
7. The appearance is dark and the theme is noctalia: `chrome` is #141318, the accent is #cdbdff, and the pane's focus border is the accent. Switching to light shows the `paper` theme and keeps the same structure.
8. Clicking Files and Changes toggles the panel and remembers the choice per space; the opencode button starts a session only in a local space and shows the opencode block in the panel.
