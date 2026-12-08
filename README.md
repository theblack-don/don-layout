# Don Layout

A quiet, dark Herdr layout with a fixed left rail for spaces, folders, git facts, and agents; a slim tab bar; framed terminal cards; and a right-hand Files / Changes panel. Dark appearance uses the included `noctalia` theme; light appearance uses Herdr's `paper`.

![Don Layout](preview.png)

This repository is one build of the recipe in [RECIPE.md](RECIPE.md). Install the files into your Herdr home; nothing is compiled.

## Requirements

- Herdr with `herdr-app` and `hc`.
- `git` for the Changes panel and the spaces list's branch/diff facts.
- Optional: `opencode` for the side panel; `hx` for Shift-click "edit file" in Files.

Herdr reads its interface from `~/.config/herdr-app`. The commands below use that path.

## Install

Clone the repo somewhere you can keep it for updates:

```sh
mkdir -p ~/src
git clone https://github.com/theblack-don/don-layout.git ~/src/don-layout
```

Then copy the layout, its eight mods, and its theme into your Herdr home. This refuses to overwrite existing files with the same names, so your own layouts and mods stay intact:

```sh
set -e
SRC="$HOME/src/don-layout"
DST="$HOME/.config/herdr-app"

for m in my-spaces my-agents my-tabs my-files my-changes my-menu space-folders new-menu; do
  if [ -e "$DST/mods/$m" ]; then
    echo "Already exists: $DST/mods/$m — rename or remove it first." >&2
    exit 1
  fi
done

for f in "$DST/layouts/don-layout.json" "$DST/themes/noctalia.json"; do
  if [ -e "$f" ]; then
    echo "Already exists: $f — rename or remove it first." >&2
    exit 1
  fi
done

mkdir -p "$DST/layouts" "$DST/mods" "$DST/themes"
cp "$SRC/layouts/don-layout.json" "$DST/layouts/"
cp -R "$SRC/mods/." "$DST/mods/"
cp "$SRC/themes/noctalia.json" "$DST/themes/"
```

Herdr applies the files live. If the window was already open, switch to the layout:

```sh
herdr-app do layout.switch --name don-layout
```

You can also pick **Don Layout** from Settings → Layouts, or cycle layouts with `ctrl-shift-l`.

## Verify the install

Check each mod, then confirm the layout is shown:

```sh
for m in my-spaces my-agents my-tabs my-files my-changes my-menu space-folders new-menu; do
  herdr-app check "$HOME/.config/herdr-app/mods/$m" || exit 1
done

herdr-app status
```

`herdr-app status` should report `"layout": "don-layout"`. You should see the 268px left rail, the 42px tab bar, framed pane cards, the right panel, and the 28px status bar.

## Update

The clone is the source of truth. Pull and copy again:

```sh
set -e
SRC="$HOME/src/don-layout"
DST="$HOME/.config/herdr-app"

git -C "$SRC" pull --ff-only
cp "$SRC/layouts/don-layout.json" "$DST/layouts/"
cp -R "$SRC/mods/." "$DST/mods/"
cp "$SRC/themes/noctalia.json" "$DST/themes/"
```

This updates only the files this layout installed. Rename the layout or any mod if you want local changes to coexist with updates.

## Uninstall

Switch away first, then remove the installed files:

```sh
herdr-app do layout.switch --name main

rm -f "$HOME/.config/herdr-app/layouts/don-layout.json"
rm -rf "$HOME/.config/herdr-app/mods/my-spaces" \
       "$HOME/.config/herdr-app/mods/my-agents" \
       "$HOME/.config/herdr-app/mods/my-tabs" \
       "$HOME/.config/herdr-app/mods/my-files" \
       "$HOME/.config/herdr-app/mods/my-changes" \
       "$HOME/.config/herdr-app/mods/my-menu" \
       "$HOME/.config/herdr-app/mods/space-folders" \
       "$HOME/.config/herdr-app/mods/new-menu"
rm -f "$HOME/.config/herdr-app/themes/noctalia.json"
```

Only run the `rm` commands if you did not have same-named files before installing. The install script refuses to overwrite them for that reason. The clone at `~/src/don-layout` can be deleted too.

## Notes

- The layout hides the system title bar. On macOS the system traffic lights sit at the top-left; on Linux and Windows this layout draws no minimize/maximize/close buttons, so use your window manager's shortcuts.
- The side opencode panel starts `opencode` only in local spaces and only when you click its button. If it is not installed, the button reports an error.
- Agent rows require an agent to report status (OSC 7501). An empty Agents list on a fresh setup is normal.
- The author's `alt-hjkl` pane bindings are not included. Add your own keys in `~/.config/herdr-app/keys.json`.
- For what every region does, how the mods work, and what a from-scratch build must get right, read [RECIPE.md](RECIPE.md).
