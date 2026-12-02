// LinkNest — a nested folder organizer for links. Data lives in localStorage.
(() => {
  "use strict";

  const STORAGE_KEY = "linknest:v1";
  const LAST_FOLDER_KEY = "linknest:lastFolder";
  const ROOT = "root";

  // ---------- State ----------
  // folders: { [id]: { id, name, parentId, collapsed } }   (root has parentId null)
  // links:   { [id]: { id, url, title, note, folderId, createdAt } }
  let state = load();
  let currentFolder = ROOT;
  let query = "";

  function defaultState() {
    return { folders: { [ROOT]: { id: ROOT, name: "All folders", parentId: null } }, links: {} };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.folders && s.folders[ROOT] && s.links) return s;
      }
    } catch (_) { /* fall through */ }
    return defaultState();
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

  function addFolderTo(s, name, parentId) {
    const id = uid();
    s.folders[id] = { id, name, parentId, collapsed: false };
    return id;
  }
  function addLinkTo(s, { url, title, note = "", folderId }) {
    const id = uid();
    s.links[id] = { id, url, title, note, folderId, createdAt: Date.now() };
    return id;
  }

  // ---------- Helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const el = (tag, props = {}, ...children) => {
    const n = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "dataset") Object.assign(n.dataset, v);
      else n.setAttribute(k, v);
    });
    children.flat().forEach((c) => c != null && n.append(c));
    return n;
  };

  const childFolders = (id) =>
    Object.values(state.folders)
      .filter((f) => f.parentId === id)
      .sort((a, b) => a.name.localeCompare(b.name));
  const linksIn = (id) =>
    Object.values(state.links)
      .filter((l) => l.folderId === id)
      .sort((a, b) => a.title.localeCompare(b.title));
  const descendants = (id) => {
    const out = [];
    const walk = (fid) => childFolders(fid).forEach((c) => { out.push(c.id); walk(c.id); });
    walk(id);
    return out;
  };
  const deepCount = (id) =>
    [id, ...descendants(id)].reduce((n, fid) => n + linksIn(fid).length, 0);
  const pathOf = (id) => {
    const p = [];
    for (let f = state.folders[id]; f; f = state.folders[f.parentId]) p.unshift(f);
    return p;
  };

  function normalizeUrl(u) {
    u = u.trim();
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
    return u;
  }
  // Only allow web links, so a crafted link (e.g. javascript:) can never be saved and clicked.
  function isWebUrl(u) {
    try { return ["http:", "https:"].includes(new URL(u).protocol); } catch { return false; }
  }
  function hostOf(u) {
    try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; }
  }
  function colorFor(str) {
    let h = 0;
    for (const c of str) h = (h * 31 + c.charCodeAt(0)) % 360;
    return `hsl(${h} 55% 50%)`;
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), 2200);
  }

  // ---------- Rendering ----------
  function render() {
    if (!state.folders[currentFolder]) currentFolder = ROOT;
    renderTree();
    renderContent();
  }

  function renderTree() {
    const tree = $("#tree");
    tree.innerHTML = "";
    const build = (id, depth) => {
      const f = state.folders[id];
      const kids = childFolders(id);
      const isRoot = id === ROOT;
      const row = el(
        "div",
        { class: "node-row" + (id === currentFolder && !query ? " active" : ""), dataset: { folder: id } },
        el("span", {
          class: "caret",
          onclick: (e) => { e.stopPropagation(); if (kids.length) { f.collapsed = !f.collapsed; save(); renderTree(); } },
        }, kids.length ? (f.collapsed ? "▶" : "▼") : ""),
        el("span", { class: "node-name" }, isRoot ? "🏠 " : "📁 ", f.name),
        el("span", { class: "count" }, String(deepCount(id))),
        isRoot ? null : el("span", { class: "row-actions" },
          el("button", { title: "New subfolder", onclick: (e) => { e.stopPropagation(); openFolderDialog({ parentId: id }); } }, "＋"),
          el("button", { title: "Rename", onclick: (e) => { e.stopPropagation(); openFolderDialog({ folder: f }); } }, "✎"),
          el("button", { title: "Delete", onclick: (e) => { e.stopPropagation(); deleteFolder(id); } }, "🗑"),
        )
      );
      row.addEventListener("click", () => selectFolder(id));
      makeDropTarget(row, id);
      if (!isRoot) makeDraggable(row, "folder", id);

      const li = el("li", {}, row);
      if (kids.length && !f.collapsed) li.append(el("ul", {}, kids.map((k) => build(k.id, depth + 1))));
      return li;
    };
    tree.append(el("ul", {}, build(ROOT, 0)));
  }

  function renderContent() {
    const subWrap = $("#subfolders");
    const linkWrap = $("#links");
    const empty = $("#empty");
    subWrap.innerHTML = "";
    linkWrap.innerHTML = "";

    let links;
    if (query) {
      const q = query.toLowerCase();
      $("#breadcrumbs").textContent = "";
      $("#folder-title").textContent = `Search: “${query}”`;
      $("#btn-new-sub").hidden = true;
      links = Object.values(state.links).filter((l) =>
        [l.title, l.url, l.note, pathOf(l.folderId).map((f) => f.name).join(" ")]
          .join(" ").toLowerCase().includes(q)
      );
    } else {
      const path = pathOf(currentFolder);
      const bc = $("#breadcrumbs");
      bc.innerHTML = "";
      path.slice(0, -1).forEach((f) => {
        bc.append(el("a", { onclick: () => selectFolder(f.id) }, f.name), " / ");
      });
      $("#folder-title").textContent = state.folders[currentFolder].name;
      $("#btn-new-sub").hidden = false;

      childFolders(currentFolder).forEach((f) => {
        const chip = el("div", { class: "folder-chip", onclick: () => selectFolder(f.id) },
          "📁 ", f.name, el("span", { class: "count" }, String(deepCount(f.id))));
        makeDropTarget(chip, f.id);
        subWrap.append(chip);
      });
      links = linksIn(currentFolder);
    }

    links.forEach((l) => linkWrap.append(linkCard(l, !!query)));

    const nothing = !links.length && !subWrap.children.length;
    empty.hidden = !nothing;
    if (nothing) {
      empty.textContent = query
        ? "No links match your search."
        : "This folder is empty. Add a link or create a subfolder.";
    }
  }

  function linkCard(l, showPath) {
    const host = hostOf(l.url);
    const card = el("div", { class: "link-card" },
      el("div", { class: "favicon", style: `background:${colorFor(host)}` }, (host[0] || "?").toUpperCase()),
      el("div", { class: "link-body" },
        el("a", { class: "link-title", href: isWebUrl(l.url) ? l.url : "#", target: "_blank", rel: "noopener noreferrer" }, l.title),
        el("div", { class: "link-url" }, host),
        l.note ? el("div", { class: "link-note" }, l.note) : null,
        showPath ? el("div", { class: "link-path" }, pathOf(l.folderId).slice(1).map((f) => f.name).join(" / ") || "All folders") : null,
      ),
      el("div", { class: "card-actions" },
        el("button", { title: "Copy URL", onclick: () => navigator.clipboard.writeText(l.url).then(() => toast("URL copied")) }, "⧉"),
        el("button", { title: "Edit", onclick: () => openLinkDialog(l) }, "✎"),
        el("button", { class: "del", title: "Delete", onclick: () => deleteLink(l.id) }, "🗑"),
      )
    );
    makeDraggable(card, "link", l.id);
    return card;
  }

  // ---------- Drag & drop ----------
  function makeDraggable(node, kind, id) {
    node.draggable = true;
    node.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/linknest", JSON.stringify({ kind, id }));
      e.dataTransfer.effectAllowed = "move";
      node.classList.add("dragging");
    });
    node.addEventListener("dragend", () => node.classList.remove("dragging"));
  }
  function makeDropTarget(node, folderId) {
    node.addEventListener("dragover", (e) => {
      if (e.dataTransfer.types.includes("text/linknest")) { e.preventDefault(); node.classList.add("drop-target"); }
    });
    node.addEventListener("dragleave", () => node.classList.remove("drop-target"));
    node.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      node.classList.remove("drop-target");
      let data;
      try { data = JSON.parse(e.dataTransfer.getData("text/linknest")); } catch { return; }
      if (data.kind === "link") {
        state.links[data.id].folderId = folderId;
        toast(`Moved to “${state.folders[folderId].name}”`);
      } else if (data.kind === "folder") {
        if (data.id === folderId || descendants(data.id).includes(folderId)) return toast("Can't move a folder into itself");
        state.folders[data.id].parentId = folderId;
        toast("Folder moved");
      }
      save();
      render();
    });
  }

  // ---------- Actions ----------
  function selectFolder(id) {
    currentFolder = id;
    query = "";
    $("#search").value = "";
    // expand ancestors so the selection is visible in the tree
    pathOf(id).forEach((f) => (f.collapsed = false));
    save();
    render();
  }

  function deleteFolder(id) {
    const n = deepCount(id);
    const subs = descendants(id).length;
    const name = state.folders[id].name;
    const msg = n || subs
      ? `Delete “${name}” with ${subs} subfolder(s) and ${n} link(s)? This can't be undone.`
      : `Delete “${name}”?`;
    if (!confirm(msg)) return;
    const ids = [id, ...descendants(id)];
    Object.values(state.links).forEach((l) => { if (ids.includes(l.folderId)) delete state.links[l.id]; });
    ids.forEach((fid) => delete state.folders[fid]);
    if (ids.includes(currentFolder)) currentFolder = state.folders[id]?.parentId || ROOT;
    save();
    render();
  }

  function deleteLink(id) {
    const l = state.links[id];
    if (!confirm(`Delete “${l.title}”?`)) return;
    delete state.links[id];
    save();
    render();
  }

  // ---------- Dialogs ----------
  let editingLink = null;
  function folderOptions(select, selected) {
    select.innerHTML = "";
    const walk = (id, depth) => {
      const f = state.folders[id];
      select.append(el("option", { value: id }, "  ".repeat(depth) + (id === ROOT ? "All folders (top level)" : f.name)));
      childFolders(id).forEach((c) => walk(c.id, depth + 1));
    };
    walk(ROOT, 0);
    select.value = selected;
  }

  // prefill: { url, title } from Quick save (bookmarklet / extension)
  function openLinkDialog(link = null, prefill = null) {
    editingLink = link;
    const form = $("#link-form");
    form.reset();
    $("#link-dialog-title").textContent = link ? "Edit link" : prefill ? "Save this page" : "Add link";
    let folder = link ? link.folderId : currentFolder;
    if (prefill) {
      const last = localStorage.getItem(LAST_FOLDER_KEY);
      if (last && state.folders[last]) folder = last;
    }
    folderOptions(form.folder, folder);
    if (link) {
      form.url.value = link.url;
      form.title.value = link.title;
      form.note.value = link.note || "";
    } else if (prefill) {
      form.url.value = prefill.url;
      form.title.value = prefill.title || "";
    }
    $("#link-dialog").showModal();
    (prefill ? form.folder : form.url).focus();
  }

  $("#link-dialog").addEventListener("close", () => {
    const d = $("#link-dialog");
    if (d.returnValue !== "save") return;
    const form = $("#link-form");
    const url = normalizeUrl(form.url.value);
    if (!isWebUrl(url)) return toast("Only web links (http/https) can be saved");
    const title = form.title.value.trim() || hostOf(url);
    const note = form.note.value.trim();
    const folderId = form.folder.value;
    if (editingLink) {
      Object.assign(state.links[editingLink.id], { url, title, note, folderId });
      toast("Link updated");
    } else {
      addLinkTo(state, { url, title, note, folderId });
      localStorage.setItem(LAST_FOLDER_KEY, folderId);
      currentFolder = folderId;
      toast(`Saved to “${state.folders[folderId].name}”`);
    }
    save();
    render();
  });

  let folderCtx = null;
  function openFolderDialog(ctx) {
    folderCtx = ctx;
    const form = $("#folder-form");
    form.reset();
    $("#folder-dialog-title").textContent = ctx.folder ? "Rename folder" : "New folder";
    if (ctx.folder) form.name.value = ctx.folder.name;
    $("#folder-dialog").showModal();
    form.name.focus();
  }

  $("#folder-dialog").addEventListener("close", () => {
    if ($("#folder-dialog").returnValue !== "save") return;
    const name = $("#folder-form").name.value.trim();
    if (!name) return;
    if (folderCtx.folder) {
      state.folders[folderCtx.folder.id].name = name;
    } else {
      const id = addFolderTo(state, name, folderCtx.parentId);
      state.folders[folderCtx.parentId].collapsed = false;
      currentFolder = id;
    }
    save();
    render();
  });

  // ---------- Import / Export ----------
  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = el("a", { href: URL.createObjectURL(blob), download: `linknest-backup-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // Parses the standard "Netscape bookmark file" that Chrome, Firefox, Safari and Edge export.
  function importBookmarksHtml(html, parentId) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    let folders = 0, links = 0;
    const walkDl = (dl, fid) => {
      for (const dt of dl.children) {
        if (dt.tagName !== "DT") continue;
        const h3 = dt.querySelector(":scope > h3");
        const a = dt.querySelector(":scope > a");
        if (h3) {
          const nid = addFolderTo(state, h3.textContent.trim() || "Untitled", fid);
          folders++;
          const sub = dt.querySelector(":scope > dl");
          if (sub) walkDl(sub, nid);
        } else if (a && a.href && /^https?:/i.test(a.getAttribute("href"))) {
          addLinkTo(state, { url: a.getAttribute("href"), title: a.textContent.trim() || hostOf(a.href), folderId: fid });
          links++;
        }
      }
    };
    const top = doc.querySelector("dl");
    if (!top) throw new Error("No bookmarks found in this file");
    const importRoot = addFolderTo(state, "Imported bookmarks", parentId);
    walkDl(top, importRoot);
    return { folders, links, importRoot };
  }

  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    try {
      if (file.name.toLowerCase().endsWith(".json")) {
        const s = JSON.parse(text);
        if (!s.folders || !s.folders[ROOT] || !s.links) throw new Error("Not a LinkNest backup");
        if (!confirm("Replace all current folders and links with this backup?")) return;
        state = s;
        currentFolder = ROOT;
        toast("Backup restored");
      } else {
        const r = importBookmarksHtml(text, ROOT);
        currentFolder = r.importRoot;
        toast(`Imported ${r.links} links in ${r.folders} folders`);
      }
      save();
      render();
    } catch (err) {
      alert("Import failed: " + err.message);
    }
  });

  // ---------- Wiring ----------
  $("#btn-new-root").addEventListener("click", () => openFolderDialog({ parentId: ROOT }));
  $("#btn-new-sub").addEventListener("click", () => openFolderDialog({ parentId: currentFolder }));
  $("#btn-new-link").addEventListener("click", () => openLinkDialog());
  $("#btn-export").addEventListener("click", exportJson);
  $("#btn-import").addEventListener("click", () => $("#file-input").click());
  $("#search").addEventListener("input", (e) => { query = e.target.value.trim(); render(); });

  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing) { e.preventDefault(); $("#search").focus(); }
    if (e.key === "n" && !typing && !document.querySelector("dialog[open]")) { e.preventDefault(); openLinkDialog(); }
    if (e.key === "Escape" && document.activeElement === $("#search")) { $("#search").value = ""; query = ""; render(); }
  });

  // Paste a URL anywhere (when not typing) to quickly add it to the current folder.
  document.addEventListener("paste", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (typing || document.querySelector("dialog[open]")) return;
    const text = e.clipboardData.getData("text").trim();
    if (/^https?:\/\/\S+$/i.test(text)) {
      openLinkDialog();
      $("#link-form").url.value = text;
      $("#link-form").title.focus();
    }
  });

  // ---------- Quick save (bookmarklet / browser extension) ----------
  // Opening LinkNest as  ...?add=<url>&title=<title>  shows the "Save this page" dialog prefilled.
  const appUrl = location.origin + location.pathname;

  function bookmarkletCode() {
    const target = JSON.stringify(appUrl);
    return "javascript:(()=>{window.open(" + target +
      "+'?add='+encodeURIComponent(location.href)+'&title='+encodeURIComponent(document.title.slice(0,300)),'_blank')})()";
  }

  $("#btn-quick").addEventListener("click", () => {
    $("#bookmarklet").href = bookmarkletCode();
    $("#quick-dialog").showModal();
  });
  $("#bookmarklet").addEventListener("click", (e) => {
    e.preventDefault();
    toast("Drag this button to your bookmarks bar");
  });

  render();

  const params = new URLSearchParams(location.search);
  if (params.has("add")) {
    const prefill = { url: params.get("add"), title: params.get("title") || "" };
    // Clean the address bar so a reload doesn't open the dialog again.
    history.replaceState(null, "", appUrl);
    if (isWebUrl(prefill.url)) openLinkDialog(null, prefill);
    else toast("Only web links (http/https) can be saved");
  }
})();
