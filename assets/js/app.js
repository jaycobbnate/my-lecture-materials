// 공용 로직: manifest.json을 읽어 사이드바를 그리고, viewer.html에서는 md 파일을 fetch해서
// marked.js로 렌더링한다. index.html에서는 홈 목차 카드를 그린다.
// md 파일은 절대 미리 HTML로 굽지 않는다 — 매번 fetch로 그 시점의 최신 내용을 불러오므로,
// content/ 안의 .md 파일을 고치기만 하면 사이트에 바로 반영된다.

const MANIFEST_PATH = "manifest.json";

async function loadManifest() {
  const res = await fetch(MANIFEST_PATH);
  if (!res.ok) throw new Error("manifest.json을 불러오지 못했습니다.");
  return res.json();
}

function findPage(manifest, partId, file) {
  const part = manifest.parts.find((p) => p.id === partId);
  if (!part) return null;
  const idx = part.pages.findIndex((pg) => pg.file === file);
  if (idx === -1) return null;
  return { part, page: part.pages[idx], index: idx };
}

function flattenPages(manifest) {
  const flat = [];
  manifest.parts.forEach((part) => {
    part.pages.forEach((page) => {
      flat.push({ partId: part.id, partTitle: part.title, file: page.file, title: page.title });
    });
  });
  return flat;
}

function pageUrl(partId, file) {
  return `viewer.html?part=${encodeURIComponent(partId)}&file=${encodeURIComponent(file)}`;
}

function renderSidebar(manifest, activePartId, activeFile) {
  const nav = document.getElementById("sidebar-nav");
  if (!nav) return;
  nav.innerHTML = "";
  manifest.parts.forEach((part) => {
    const block = document.createElement("div");
    block.className = "part-block";

    const title = document.createElement("div");
    title.className = "part-title";
    title.textContent = part.title;
    block.appendChild(title);

    const ul = document.createElement("ul");
    ul.className = "page-list";
    part.pages.forEach((page) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = pageUrl(part.id, page.file);
      a.textContent = page.title.replace(/^\d+\.\s*/, "");
      if (part.id === activePartId && page.file === activeFile) {
        a.classList.add("active");
      }
      li.appendChild(a);
      ul.appendChild(li);
    });
    block.appendChild(ul);
    nav.appendChild(block);
  });
}

async function renderViewer() {
  const params = new URLSearchParams(window.location.search);
  const partId = params.get("part");
  const file = params.get("file");
  const contentEl = document.getElementById("content");
  const pageNavEl = document.getElementById("page-nav");

  if (!partId || !file) {
    contentEl.innerHTML = '<p class="state-msg">보여줄 페이지가 지정되지 않았습니다. <a href="index.html">홈으로 돌아가기</a></p>';
    return;
  }

  try {
    const manifest = await loadManifest();
    renderSidebar(manifest, partId, file);

    const found = findPage(manifest, partId, file);
    if (!found) {
      contentEl.innerHTML = '<p class="state-msg">해당 페이지를 찾을 수 없습니다.</p>';
      return;
    }

    const mdPath = `content/${partId}/${file}`;
    const res = await fetch(mdPath);
    if (!res.ok) throw new Error(`${mdPath} 를 불러오지 못했습니다 (${res.status})`);
    const mdText = await res.text();

    contentEl.innerHTML = marked.parse(mdText);
    document.title = `${found.page.title} · ${manifest.courseTitle}`;

    // 이전/다음 페이지 내비게이션
    const flat = flattenPages(manifest);
    const flatIdx = flat.findIndex((p) => p.partId === partId && p.file === file);
    const prev = flatIdx > 0 ? flat[flatIdx - 1] : null;
    const next = flatIdx < flat.length - 1 ? flat[flatIdx + 1] : null;

    pageNavEl.innerHTML = "";
    if (prev) {
      const a = document.createElement("a");
      a.href = pageUrl(prev.partId, prev.file);
      a.textContent = `← ${prev.title.replace(/^\d+\.\s*/, "")}`;
      pageNavEl.appendChild(a);
    } else {
      const a = document.createElement("a");
      a.href = "index.html";
      a.textContent = "← 목차로";
      pageNavEl.appendChild(a);
    }
    const spacer = document.createElement("div");
    spacer.className = "spacer";
    pageNavEl.appendChild(spacer);
    if (next) {
      const a = document.createElement("a");
      a.href = pageUrl(next.partId, next.file);
      a.textContent = `${next.title.replace(/^\d+\.\s*/, "")} →`;
      pageNavEl.appendChild(a);
    }
  } catch (err) {
    contentEl.innerHTML = `<p class="state-msg">불러오는 중 오류가 발생했습니다: ${err.message}</p>`;
    console.error(err);
  }
}

async function renderHome() {
  const grid = document.getElementById("home-grid");
  const sub = document.getElementById("course-subtitle");
  const titleEl = document.getElementById("course-title");
  try {
    const manifest = await loadManifest();
    if (titleEl) titleEl.textContent = manifest.courseTitle;
    if (sub) sub.textContent = manifest.courseSubtitle;
    renderSidebar(manifest, null, null);

    grid.innerHTML = "";
    manifest.parts.forEach((part) => {
      const card = document.createElement("div");
      card.className = "home-card";
      const h3 = document.createElement("h3");
      h3.textContent = part.title;
      card.appendChild(h3);
      const ol = document.createElement("ol");
      part.pages.forEach((page) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = pageUrl(part.id, page.file);
        a.textContent = page.title.replace(/^\d+\.\s*/, "");
        li.appendChild(a);
        ol.appendChild(li);
      });
      card.appendChild(ol);
      grid.appendChild(card);
    });
  } catch (err) {
    grid.innerHTML = `<p class="state-msg">목차를 불러오는 중 오류가 발생했습니다: ${err.message}</p>`;
    console.error(err);
  }
}
