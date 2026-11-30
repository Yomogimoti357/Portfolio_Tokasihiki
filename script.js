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

  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;
  const track = document.getElementById('works-track');
  const slides = [...track.querySelectorAll('.work-slide')];
  const dots = [...carousel.querySelectorAll('[data-slide]')];
  const playback = carousel.querySelector('.slide-playback');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const delay = 5000;
  // 両端にも同じ並びを置き、周回中も左右に隣のバナーを見せる。
  function duplicateSlides() {
    return slides.map(slide => {
      const copy = slide.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      return copy;
    });
  }
  track.prepend(...duplicateSlides());
  track.append(...duplicateSlides());
  let slot = slides.length;
  function positionTrack() {
    track.style.transform = `translateX(${-slot * 100}%)`;
  }
  function settleLoop() {
    const middleSlot = slides.length + index;
    if (slot === middleSlot) return;
    track.classList.remove('is-sliding');
    slot = middleSlot;
    positionTrack();
    // 複製と元のバナーが重なる位置でアニメーションの起点を更新する。
    track.getBoundingClientRect();
    track.classList.add('is-sliding');
  }
  track.addEventListener('transitionend', event => {
    if (event.target === track && event.propertyName === 'transform') settleLoop();
  });
  let index = 0;
  let timer = null;
  let paused = motion.matches;
  let hovered = false;
  let focused = false;
  let visible = true;

  function schedule() {
    clearTimeout(timer);
    timer = null;
    if (paused || hovered || focused || !visible || document.hidden || slides.length < 2) return;
    timer = setTimeout(() => showSlide(index + 1), delay);
  }
  function showSlide(next, announce = false) {
    const target = (next + slides.length) % slides.length;
    let distance = next - index;
    if (distance > slides.length / 2) distance -= slides.length;
    if (distance < -slides.length / 2) distance += slides.length;
    // 連打でも前後のバナーを表示できる範囲に収める。
    const nextSlot = slot + distance;
    if (nextSlot < 1 || nextSlot >= track.children.length - 1) settleLoop();
    slot += distance;
    index = target;
    positionTrack();
    if (motion.matches) settleLoop();
    slides.forEach((slide, position) => slide.setAttribute('aria-hidden', String(position !== index)));
    dots.forEach((dot, position) => {
      if (position === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (announce) document.getElementById('works-status').textContent = `${slides.length}件中${index + 1}件目の制作物`;
    schedule();
  }
  function updatePlayback() {
    playback.setAttribute('aria-pressed', String(paused));
    playback.setAttribute('aria-label', paused ? '自動スライドを再開' : '自動スライドを停止');
    schedule();
  }
  carousel.querySelector('.slide-prev').addEventListener('click', () => showSlide(index - 1, true));
  carousel.querySelector('.slide-next').addEventListener('click', () => showSlide(index + 1, true));
  dots.forEach(dot => dot.addEventListener('click', () => showSlide(Number(dot.dataset.slide), true)));
  playback.addEventListener('click', () => { paused = !paused; updatePlayback(); });
  carousel.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', () => { focused = true; schedule(); });
  carousel.addEventListener('focusout', event => {
    if (!carousel.contains(event.relatedTarget)) { focused = false; schedule(); }
  });
  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showSlide(index + (event.key === 'ArrowLeft' ? -1 : 1), true);
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => { paused = event.matches; updatePlayback(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }, { threshold: .1 });
    observer.observe(carousel);
  }
  carousel.classList.add('is-ready');
  showSlide(0);
  track.getBoundingClientRect();
  track.classList.add('is-sliding');
  updatePlayback();
})();
