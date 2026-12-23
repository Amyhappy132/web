(function () {
  'use strict';

  const cfg = window.TENDON_SITE_CONFIG;
  const $ = (id) => document.getElementById(id);

  function setStatus(message, state) {
    $('releaseStatus').textContent = message;
    const dot = $('releaseDot');
    dot.classList.remove('ok', 'empty');
    if (state) dot.classList.add(state);
  }

  function formatBytes(bytes) {
    if (!bytes || bytes < 0) return '';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  }

  function pickAsset(assets, patterns, excludes) {
    for (const re of patterns) {
      const hit = assets.find((a) => re.test(a.name) && !(excludes || []).some((x) => x.test(a.name)));
      if (hit) return hit;
    }
    return null;
  }

  function assetHref(asset) {
    if (asset && asset.browser_download_url) return asset.browser_download_url;
    return cfg.releases + '/latest/download/' + encodeURIComponent(asset.name);
  }

  function renderRelease(release) {
    const assets = (release && release.assets) || [];
    const tag = release && release.tag_name ? release.tag_name : 'latest';

    const android = pickAsset(assets, cfg.android.assetPatterns, cfg.android.excludePatterns);
    const androidBtn = $('androidDownload');
    androidBtn.href = android ? assetHref(android) : cfg.releases;
    androidBtn.textContent = android ? '下载 Android 安装包（' + tag + '）' : '前往 Releases 下载 APK';
    $('androidAsset').textContent = android
      ? '附件：' + android.name + (android.size ? ' · ' + formatBytes(android.size) : '')
      : '当前 Release 未检测到 APK 附件，可前往 Releases 页面查看或自行构建。';

    const win = pickAsset(assets, cfg.windows.assetPatterns);
    const winBtn = $('windowsDownload');
    winBtn.href = win ? assetHref(win) : cfg.releases;
    winBtn.textContent = win ? '下载 Windows 套件（' + tag + '）' : '前往 Releases 下载 Windows 包';
    $('windowsAsset').textContent = win
      ? '附件：' + win.name + (win.size ? ' · ' + formatBytes(win.size) : '')
      : '当前 Release 未检测到 Windows 附件，可前往 Releases 页面查看或按 pc/README 打包。';

    const slots = cfg.windows.slots
      .map((slot) => ({ label: slot.label, asset: pickAsset(assets, slot.patterns) }))
      .filter((s) => s.asset);
    const slotBox = $('winSlots');
    if (slots.length) {
      slotBox.innerHTML = '';
      slots.forEach((s) => {
        const row = document.createElement('div');
        row.className = 'win-slot';
        const name = document.createElement('span');
        name.textContent = s.label;
        const link = document.createElement('a');
        link.href = assetHref(s.asset);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = '下载 ' + (s.asset.size ? formatBytes(s.asset.size) : '附件');
        row.appendChild(name);
        row.appendChild(link);
        slotBox.appendChild(row);
      });
      slotBox.hidden = false;
    } else {
      slotBox.hidden = true;
    }

    setStatus('最新正式版 ' + tag + ' · 发布于 ' + formatDate(release.published_at) + ' · 共 ' + assets.length + ' 个下载附件', 'ok');
  }

  async function loadLatestRelease() {
    const url = 'https://api.github.com/repos/' + cfg.repo + '/releases/latest';
    try {
      const res = await fetch(url, {
        headers: { 'Accept': 'application/vnd.github+json' },
        cache: 'no-cache'
      });
      if (res.status === 404) {
        setStatus('仓库尚未发布正式 Release，当前提供 Releases 入口与源码构建说明', 'empty');
        return;
      }
      if (!res.ok) throw new Error('GitHub API ' + res.status);
      const data = await res.json();
      if (data && data.assets && data.assets.length) renderRelease(data);
      else setStatus('最新版本 ' + (data.tag_name || 'latest') + ' 暂无附件，可前往 Releases 页面查看', 'empty');
    } catch (err) {
      setStatus('无法连接 GitHub 发布接口（可能离线或触发限流），已回退到 Releases 直接链接', 'empty');
    }
  }

  function initNav() {
    const toggle = $('navToggle');
    const menu = $('navMenu');
    toggle.addEventListener('click', () => {
      const open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  function initCopy() {
    const btn = $('copyCmd');
    const text = btn.dataset.copy || 'start.bat';
    btn.addEventListener('click', async () => {
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch (e) { ok = false; }
      if (!ok) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
      }
      btn.textContent = ok ? '已复制' : '请手动复制';
      setTimeout(() => { btn.textContent = '复制'; }, 1600);
    });
  }

  function initLinks() {
    $('navGithub').href = cfg.github;
    $('releaseAll').href = cfg.releases;
    $('docsLink').href = cfg.docs;
  }

  initLinks();
  initNav();
  initCopy();
  loadLatestRelease();
})();
