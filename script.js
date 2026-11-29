(() => {
  'use strict';
  document.querySelectorAll('[data-content]').forEach(element => {
    const value = window.portfolioContent?.[element.dataset.content];
    if (typeof value === 'string') element.textContent = value;
  });
  document.querySelectorAll('[data-link]').forEach(element => {
    const value = window.portfolioContent?.links?.[element.dataset.link];
    if (typeof value !== 'string') return;
    try {
      const url = new URL(value);
      if (!['https:', 'http:'].includes(url.protocol)) return;
      element.href = url.href;
      element.textContent = value;
    } catch { /* URLの編集中は初期の仮リンクを使用 */ }
  });

  // 参考ページと同じく、R/G/BのON・OFFの組み合わせで8色に変化。
  const colors = [
    ['#9e9e9e', '#616161', 'グレー'],
    ['#90caf9', '#64b5f6', 'ブルー'],
    ['#79c6b6', '#009688', 'グリーン'],
    ['#80deea', '#00bcd4', 'シアン'],
    ['#ed929f', '#e57373', 'レッド'],
    ['#ce93d8', '#ba68c8', 'パープル'],
    ['#ffc35d', '#ff9800', 'イエロー'],
    ['#eeeeee', '#bdbdbd', 'ホワイト']
  ];
  const channels = { red: 4, green: 2, blue: 1 };
  const buttons = [...document.querySelectorAll('[data-channel]')];
  buttons.forEach(button => button.addEventListener('click', () => {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    const value = buttons.reduce((sum, item) => sum + (item.getAttribute('aria-pressed') === 'true' ? channels[item.dataset.channel] : 0), 0);
    const [light, dark, label] = colors[value];
    document.documentElement.style.setProperty('--theme', light);
    document.documentElement.style.setProperty('--theme-dark', dark);
    document.querySelector('meta[name="theme-color"]').content = light;
    document.getElementById('theme-status').textContent = `背景色を${label}に変更しました。`;
  }));

  const toggle = document.querySelector('.menu-toggle');
  const links = document.getElementById('navigation-links');
  function closeMenu() {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'メニューを開く');
  }
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    links.classList.toggle('open', open);
  });
  links.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
  matchMedia('(min-width: 993px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
})();
