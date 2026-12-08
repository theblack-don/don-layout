import { View, div, svg, image } from "gpui-kit";
import { h_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, run, openOverlay, theme, window, shared, setShared, layout, settings, focused, terminals, hc, notify } from "herdr";

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

const live = a => Boolean(a) && terminals().some(t => t.address === a && t.state === "live");

export default class Tabs extends View {
  init(_props, cx) {
    this.pressed = null;
    this.scroll = ScrollHandle.new();
    this.panels = JSON.parse(localStorage.getItem("panels") ?? "{}");
    this.sessions = JSON.parse(localStorage.getItem("opencode.sessions") ?? "{}"); // space -> address
    this.spawning = new Map();
    this.restore = new Set();
    this.absent = new Map();
    this.addressed = null;
    this.addressedSpace = null;
    this.openNonce = null;
    this.focusAddress = null;
    this.focusUntil = 0;
    cx.timer.every(150, (cx) => { if (this.focusAddress) { this.tryFocus(); cx.notify(); } });
    cx.timer.every(60000, cx => this.collect(cx));
  }

  // The side panel is remembered per space: switching shows that space's choice
  // (closed if it never had one), and opening or closing it records it.
  syncPanel(space, panel, body, enabled) {
    if (!space || !panel) return;
    const now = panel.hidden ? null : body?.active ?? null;
    if (space.id !== this.space) {
      const first = this.space === undefined;
      this.space = space.id; this.pending = null;
      if (!(first && !(space.id in this.panels))) {
        const stored = this.panels[space.id] ?? null, want = enabled.includes(stored) ? stored : null;
        if (want !== now) {
          this.pending = { want, until: Date.now() + 1000 };
          if (want === "opencode") this.restore.add(space.id);
          if (want) { run("layout.select", { stack: "panel-body", child: want }); run("layout.show", { id: "panel" }); }
          else run("layout.hide", { id: "panel" });
          return;
        }
      }
    }
    // Until the restore lands (or something else won), the old state isn't a choice.
    if (this.pending) {
      if (this.pending.want !== now && Date.now() < this.pending.until) return;
      this.pending = null;
    }
    if (this.panels[space.id] === now) return;
    this.panels[space.id] = now;
    localStorage.setItem("panels", JSON.stringify(this.panels));
  }

  startOpencode(space, cx) {
    if (!space || space.machine) return;
    const started = this.spawning.get(space.id);
    if (started && Date.now() - started < 30000) return;
    if (live(this.sessions[space.id])) return;
    const f = focused(), pane = f?.pane ? panes().find(p => p.pane === f.pane) : null;
    const cwd = pane?.cwd || f?.cwd || space.folder;
    if (!cwd) return;
    const id = space.id;
    this.spawning.set(id, Date.now());
    cx.spawn(async cx => {
      let address;
      try {
        const r = await hc(["run", "--bg", "--keep", "--no-parent", "--json", "--cwd", cwd,
          "--label", "herdr.panel=opencode", "--label", `herdr.panel.space=${id}`, "--", "opencode"]);
        if (r.code !== 0) throw new Error((r.stderr || r.stdout || `hc run exited ${r.code}`).trim());
        address = JSON.parse(r.stdout).address;
        if (!address) throw new Error("hc run returned no address");
        this.sessions[id] = address;
        localStorage.setItem("opencode.sessions", JSON.stringify(this.sessions));
        this.addressed = null;
        if (spaces().find(s => s.active)?.id === id) {
          const tree = JSON.parse(JSON.stringify(layout()));
          const body = find(tree, "panel-body");
          if (body) {
            const block = find(tree, "opencode");
            if (block) block.content = { terminal: address };
            else (body.children ??= []).push({ id: "opencode", type: "block", content: { terminal: address } });
            body.active = "opencode";
            run("layout.set", { layout: tree });
            run("layout.show", { id: "panel" });
          }
        }
      } catch (e) {
        notify({ title: "opencode", body: String(e?.message ?? e), level: "error" });
      } finally {
        this.spawning.delete(id);
        if (address && !spaces().some(s => s.id === id)) {
          await hc(["kill", address]).catch(() => {});
          delete this.sessions[id];
          localStorage.setItem("opencode.sessions", JSON.stringify(this.sessions));
        }
        cx.notify();
      }
    });
  }

  // Herdr drops a terminal block when its terminal ends; keep one only while the stored session is live.
  ensureBlock(root, space) {
    if (!space) return;
    const address = this.sessions[space.id], block = find(root, "opencode"), alive = live(address);
    const body = find(root, "panel-body");
    if (!body) return;
    if (alive && block && block.content?.terminal === address) return;
    if (!alive && !block && body.active !== "opencode") return;
    const tree = JSON.parse(JSON.stringify(root));
    const b = find(tree, "panel-body"), target = find(tree, "opencode");
    if (alive) {
      if (target) target.content = { terminal: address };
      else (b.children ??= []).push({ id: "opencode", type: "block", content: { terminal: address } });
    } else {
      if (target && Array.isArray(b.children)) b.children = b.children.filter(c => c.id !== "opencode");
      if (b.active === "opencode") {
        const next = (b.children ?? []).find(c => c.id === "files") ?? (b.children ?? [])[0];
        if (next) b.active = next.id;
        else if (!target) return;
      }
    }
    run("layout.set", { layout: tree });
  }

  // The shown block is a live terminal address, so it is written back to the layout.
  syncAddress(space, root, panel, body) {
    if (!space) return;
    const address = this.sessions[space.id], block = find(root, "opencode");
    if (!address || !block || panel?.hidden || body?.active !== "opencode" || !live(address)) return;
    if (block.content?.terminal === address) { this.addressed = null; return; }
    if (this.addressedSpace !== space.id) { this.addressedSpace = space.id; this.addressed = null; }
    const key = `${space.id}:${address}`;
    if (this.addressed === key) return;
    this.addressed = key;
    const tree = JSON.parse(JSON.stringify(root));
    const target = find(tree, "opencode");
    if (!target) return;
    target.content = { terminal: address };
    run("layout.set", { layout: tree });
  }

  // Waits for the opencode block to be the shown panel, then puts the keyboard in it.
  tryFocus() {
    if (!this.focusAddress) return;
    if (Date.now() > this.focusUntil) { this.focusAddress = null; return; }
    const root = layout(), block = find(root, "opencode"), panel = find(root, "panel"), body = find(root, "panel-body");
    if (!block || block.content?.terminal !== this.focusAddress || !panel || panel.hidden || body?.active !== "opencode") return;
    const address = this.focusAddress;
    this.focusAddress = null;
    run("pane.focus", { terminal: address });
  }

  // A closed space's session is killed once it has stayed gone over two ticks.
  collect(cx) {
    const ids = new Set(spaces().map(s => s.id));
    let changed = false;
    for (const [id, address] of Object.entries(this.sessions)) {
      if (ids.has(id)) { this.absent.delete(id); continue; }
      const n = (this.absent.get(id) ?? 0) + 1;
      if (n < 2) { this.absent.set(id, n); continue; }
      this.absent.delete(id); delete this.sessions[id]; changed = true;
      cx.spawn(async () => { await hc(["kill", address]).catch(() => {}); });
    }
    if (changed) localStorage.setItem("opencode.sessions", JSON.stringify(this.sessions));
  }

  render(cx) {
    const t = theme();
    const space = spaces().find(p => p.active);
    const shown = space?.tabs ?? [];
    const active = shown.findIndex(tab => tab.active);
    const selected = shown[active]?.id;
    if (selected !== this.selected || active !== this.selectedIndex) {
      this.selected = selected;
      this.selectedIndex = active;
      if (active >= 0) this.scroll.scroll_to_item(active);
    }
    const stop = (_e, cx) => cx.stop_propagation();
    const button = (id, label, action) => div().id(id).size(26).flex_none().flex().items_center().justify_center().rounded(6).text_color(t.dim).hover(s => s.bg(t.hover).text_color(t.foreground))
      .on_mouse_down("left", stop).on_click(action).child(label);
    const item = (c, i) => {
      const program = panes().find(p => p.tab === c.id && p.program?.agent)?.program ?? panes().find(p => p.tab === c.id)?.program;
      const name = /^tb\d+$/.test(c.name) ? program?.name ?? "Terminal" : c.name;
      return h_flex().id(`tab-${c.id}`).h(29).px(10).gap(7).rounded(7).items_center().flex_none().text_size(12.8)
        // A rename or status dot on this or an earlier tab can push the active one out.
        .when(i <= active, el => el.on_size_change((_size, cx) => { this.scroll.scroll_to_item(active); cx.notify(); }))
        .border(1).border_color(c.active ? t.border : t.chrome).bg(c.active ? t.raised : t.chrome).text_color(c.active ? t.foreground : t.muted)
        .hover(s => s.bg(t.hover))
        .on_mouse_down("left", (e, cx) => { cx.stop_propagation(); this.pressed = i; if (e.click_count === 2) run("tab.rename", { id: c.id }); })
        .on_mouse_up("left", () => {
          const from = this.pressed; this.pressed = null;
          if (from !== null && from !== i) run("tab.move", { id: shown[from].id, index: space.tabs.findIndex(x => x.id === c.id) + 1 });
          else run("tab.select", { id: c.id });
        })
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: space.id } } }); })
        .when(Boolean(program?.icon), el => el.child(program.tint ? svg(program.icon).size(14).text_color(t.muted) : image(program.icon).size(14)))
        .child(div().max_w(170).truncate().child(c.zoomed ? `${name} Z` : name))
        .when(c.status === "working", el => el.child(svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(t.working).spin(900)))
        .when(c.status === "blocked" || c.status === "done", el => el.child(div().size(6).rounded(3).bg(t[c.status])))
        .when(c.active, el => el.child(div().id(`close-${c.id}`).text_color(t.dim).on_mouse_down("left", stop).on_click((_e, cx) => { cx.stop_propagation(); run("tab.close", { id: c.id }); }).child(svg("mods/pane/close.svg").size(12))));
    };
    const root = layout(), sidebar = find(root, "sidebar"), w = window();
    // Old saved rails and a dragged-narrow sidebar can be smaller than the window buttons.
    const lightsPadding = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen && root?.traffic_lights
      ? Math.max(10, (root.traffic_lights[0] + 64) / settings().zoom - (sidebar?.hidden ? 0 : sidebar?.size?.px ?? 0))
      : 10;
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const canOpen = Boolean(space && !space.machine && body);
    const enabled = [...(shared("workspace.panels") ?? ["files", "changes"]), ...(canOpen ? ["opencode"] : [])];
    const req = shared("opencode.open");
    if (req?.nonce && req.nonce !== this.openNonce) {
      this.openNonce = req.nonce;
      if (req.space && req.address) {
        this.sessions[req.space] = req.address;
        localStorage.setItem("opencode.sessions", JSON.stringify(this.sessions));
        this.panels[req.space] = "opencode";
        localStorage.setItem("panels", JSON.stringify(this.panels));
        this.focusAddress = req.address;
        this.focusUntil = Date.now() + 3000;
        if (req.space !== space?.id) run("space.select", { id: req.space });
        // Already in that space: syncPanel would record the old panel as the choice.
        else if (panel && (panel.hidden || body?.active !== "opencode")) {
          this.pending = { want: "opencode", until: Date.now() + 1000 };
          this.restore.add(req.space);
          run("layout.select", { stack: "panel-body", child: "opencode" });
          run("layout.show", { id: "panel" });
        }
      }
      setShared("opencode.open", null);
    }
    this.syncPanel(space, panel, body, enabled);
    if (space && this.restore.has(space.id)) { this.restore.delete(space.id); this.startOpencode(space, cx); }
    this.ensureBlock(root, space);
    this.syncAddress(space, root, panel, body);
    this.tryFocus();
    const panelButton = (id, label, icon) => {
      const on = panel && !panel.hidden && body?.active === id;
      return h_flex().id(`panel-${id}`).h(26).px(8).gap(5).flex_none().items_center().rounded(6)
        .text_size(12).bg(on ? t.selected : t.chrome).text_color(on ? t.foreground : t.muted)
        .hover(s => s.bg(t.hover)).on_mouse_down("left", stop)
        .on_click((_e, cx) => {
          if (id === "opencode" && !live(this.sessions[space?.id])) {
            run("layout.show", { id: "panel" });
            this.startOpencode(space, cx);
          } else if (on) run("layout.hide", { id: "panel" });
          else {
            run("layout.select", { stack: "panel-body", child: id });
            run("layout.show", { id: "panel" });
          }
        }).child(svg(icon).size(14)).child(label);
    };
    return h_flex().size_full().min_w(0).px(10).pl(lightsPadding).gap(3).items_center().bg(t.chrome).border_b(1).border_color(t.border)
      .on_mouse_up("left", () => { this.pressed = null; })
      .on_scroll_wheel(e => { if (Math.abs(e.delta.y) >= 1) run(e.delta.y > 0 ? "tab.prev" : "tab.next"); })
      .child(h_flex().id("tab-scroll").flex_1().min_w(0).h_full().items_center().gap(3).overflow_x_scrollbar().track_scroll(this.scroll)
        .on_size_change((_size, cx) => { if (active >= 0) { this.scroll.scroll_to_item(active); cx.notify(); } })
        .children(shown.map(item)))
      .child(button("tab-new", "+", () => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })))
      .when(enabled.includes("opencode"), el => el.child(panelButton("opencode", "opencode", "icons/opencode.svg")))
      .when(enabled.includes("files"), el => el.child(panelButton("files", "Files", "mods/files/file.svg")))
      .when(enabled.includes("changes"), el => el.child(panelButton("changes", "Changes", "mods/changes/changes.svg")));
  }
}
