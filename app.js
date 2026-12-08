(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const slides = [...document.querySelectorAll('.slide')];
  const links = [...document.querySelectorAll('#chapters a')];
  let current = 0;
  const captions = ['小红书选题策划', '账号现状与选题方向', '参考案例与我的选题', '猜价王', '其他首发栏目'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = window.gsap;
  function enter(target, x = 0) {
    if (!target || !motion || reducedMotion.matches) return;
    motion.fromTo(target, {autoAlpha:0, x, y:x ? 0 : 5}, {autoAlpha:1, x:0, y:0, duration:.2, ease:'power1.out', overwrite:true, clearProps:'opacity,visibility,transform'});
  }
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches || !motion) return;
    const targets = [...slides, ...document.querySelectorAll('.case-files article,.reference-stage,.mechanism-stage,.innovation-panel,.innovation-content,.innovation-connector,.board-frame,.board-guess-card,.board-price-value,.derive-rule,.derive-line,.derive-arrowhead,.derive-conclusion')];
    motion.killTweensOf(targets);
    motion.set(targets, {clearProps:'opacity,visibility,transform,clipPath'});
  });
  function resize() {
    document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1600, innerHeight / 900));
  }
  function closeChapters() {
    $('chapters').hidden = true;
    $('chapters-toggle').setAttribute('aria-expanded', 'false');
  }
  function show(index, updateHash = true, animate = true) {
    const oldSlide = slides[current];
    const hadSlideFocus = oldSlide.contains(document.activeElement);
    const previous = current;
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => {
      if (motion) { motion.killTweensOf(slide); motion.set(slide, {clearProps:'opacity,visibility,transform'}); }
      slide.hidden = i !== current;
      slide.classList.toggle('active', i === current);
    });
    links.forEach((link, i) => i === current ? link.setAttribute('aria-current', 'page') : link.removeAttribute('aria-current'));
    $('page-count').textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    $('footer-caption').textContent = captions[current];
    $('prev').disabled = current === 0;
    $('next').disabled = current === slides.length - 1;
    if (updateHash) history.replaceState(null, '', `#${slides[current].id}`);
    $('page-progress').setAttribute('aria-valuenow', current + 1);
    const progress = $('page-progress').firstElementChild;
    if (motion && animate && !reducedMotion.matches) motion.to(progress, {scaleX:(current+1)/slides.length,duration:.2,ease:'power1.out',overwrite:true});
    else progress.style.transform = `scaleX(${(current+1)/slides.length})`;
    if (animate && previous !== current) enter(slides[current], current > previous ? 8 : -8);
    if (hadSlideFocus) $('slides').focus({preventScroll:true});
    closeChapters();
  }
  let initialized = false;
  function fromHash() {
    const index = slides.findIndex(slide => `#${slide.id}` === location.hash);
    show(index < 0 ? 0 : index, false, initialized);
    initialized = true;
  }
  $('prev').addEventListener('click', () => show(current - 1));
  $('next').addEventListener('click', () => show(current + 1));
  $('chapters-toggle').addEventListener('click', () => {
    const open = $('chapters').hidden;
    $('chapters').hidden = !open;
    $('chapters-toggle').setAttribute('aria-expanded', String(open));
    if (open) { enter($('chapters')); links[current].focus(); }
  });
  $('chapters-close').addEventListener('click', () => { closeChapters(); $('chapters-toggle').focus(); });
  links.forEach((link, i) => link.addEventListener('click', e => { e.preventDefault(); show(i); $('slides').focus(); }));
  document.addEventListener('click', e => {
    if (!$('chapters').contains(e.target) && !$('chapters-toggle').contains(e.target)) closeChapters();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$('chapters').hidden) { closeChapters(); $('chapters-toggle').focus(); }
      return;
    }
    if (e.target.closest('input,textarea,select,[contenteditable="true"]') || e.ctrlKey || e.altKey || e.metaKey || !$('chapters').hidden) return;
    if (e.key.toLowerCase() === 'f') { e.preventDefault(); if (!e.repeat) toggleFullscreen(); return; }
    if (e.target.closest('.case-tab,.case-switcher') && ['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
      e.preventDefault();
      selectCase(e.key === 'Home' ? 0 : e.key === 'End' ? caseTabs.length-1 : activeCase + (e.key === 'ArrowRight' ? 1 : -1), true);
      return;
    }
    const action = {ArrowRight:current + 1, ArrowDown:current + 1, PageDown:current + 1, ArrowLeft:current - 1, ArrowUp:current - 1, PageUp:current - 1, Home:0, End:slides.length - 1}[e.key];
    if (action !== undefined) { e.preventDefault(); show(action); }
  });
  addEventListener('resize', resize);
  addEventListener('hashchange', fromHash);
  resize(); fromHash();

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else throw new Error('Fullscreen unavailable');
    } catch {
      $('fullscreen').title = '当前环境未允许全屏，可使用浏览器全屏功能';
    }
  }
  $('fullscreen').addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    const active = !!document.fullscreenElement;
    $('fullscreen').setAttribute('aria-pressed', String(active));
    $('fullscreen').setAttribute('aria-label', active ? '退出全屏（F）' : '进入全屏（F）');
    resize();
  });

  const caseArticles = [...document.querySelectorAll('.case-files article')];
  const caseTabs = [...document.querySelectorAll('.case-tab')];
  let activeCase = 0;
  function resetInnovation(article) {
    const targets = article.querySelectorAll('.reference-stage,.mechanism-stage,.innovation-panel,.innovation-content,.innovation-connector');
    if (motion) { motion.killTweensOf(targets); motion.set(targets, {clearProps:'opacity,visibility,transform,clipPath'}); }
    article.classList.remove('is-revealed');
    article.querySelector('.innovation-panel').classList.remove('is-expanded');
    article.querySelector('.innovation-content').hidden = true;
    article.querySelector('.innovation-teaser').hidden = false;
    const button = article.querySelector('.innovation-trigger');
    button.setAttribute('aria-expanded','false');
    button.innerHTML = '我的改法 <span>↗</span>';
  }
  function selectCase(index, focus = false, animate = true) {
    activeCase = (index + caseArticles.length) % caseArticles.length;
    caseArticles.forEach((article, i) => {
      if (motion) { motion.killTweensOf(article); motion.set(article, {clearProps:'opacity,visibility,transform'}); }
      resetInnovation(article);
      article.hidden = i !== activeCase;
      article.classList.toggle('case-active', i === activeCase);
    });
    caseTabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === activeCase));
      tab.tabIndex = i === activeCase ? 0 : -1;
    });
    $('case-count').textContent = `${String(activeCase + 1).padStart(2,'0')} / 03`;
    if (animate && motion && !reducedMotion.matches) {
      motion.fromTo(caseArticles[activeCase].querySelectorAll('.reference-stage,.mechanism-stage,.innovation-panel'),
        {autoAlpha:0,y:4}, {autoAlpha:1,y:0,duration:.18,stagger:.03,ease:'power1.out',overwrite:true,clearProps:'opacity,visibility,transform'});
    }
    if (focus) caseTabs[activeCase].focus();
  }
  caseTabs.forEach((tab,i) => tab.addEventListener('click', () => selectCase(i)));
  $('case-prev').addEventListener('click', () => selectCase(activeCase - 1));
  $('case-next').addEventListener('click', () => selectCase(activeCase + 1));
  caseArticles.forEach(article => {
    const button = article.querySelector('.innovation-trigger');
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-expanded') === 'true') {
        resetInnovation(article);
        return;
      }
      article.classList.add('is-revealed');
      const panel = article.querySelector('.innovation-panel');
      const content = article.querySelector('.innovation-content');
      article.querySelector('.innovation-teaser').hidden = true;
      content.hidden = false;
      panel.classList.add('is-expanded');
      button.setAttribute('aria-expanded','true');
      button.innerHTML = '收起方案 <span>↺</span>';
      if (motion && !reducedMotion.matches) {
        const reference = article.querySelector('.reference-stage');
        motion.killTweensOf([panel, reference]);
        motion.set([panel, reference], {clearProps:'opacity,visibility,transform,clipPath'});
        motion.fromTo(article.querySelector('.innovation-connector'), {scaleX:0}, {scaleX:1,duration:.18,ease:'power1.out',overwrite:true,clearProps:'transform'});
        motion.fromTo(panel, {clipPath:'inset(0 0 56% 0)'}, {clipPath:'inset(0 0 0% 0)',duration:.2,ease:'power1.out',overwrite:true,clearProps:'clipPath'});
        motion.fromTo(content, {autoAlpha:0,y:5}, {autoAlpha:1,y:0,duration:.18,delay:.04,ease:'power1.out',overwrite:true,clearProps:'opacity,visibility,transform'});
        motion.fromTo(reference, {opacity:1}, {opacity:.72,duration:.2,ease:'power1.out',overwrite:true,clearProps:'opacity'});
      }
    });
  });
  selectCase(0, false, false);
  // P04 board: replayable storyboard sequence. Emphasis only — all text stays visible.
  const boardPlay = $('board-play');
  const boardFrames = [...document.querySelectorAll('.board-frame')];
  const boardCardValues = [...document.querySelectorAll('.board-guess-card i')];
  const boardPrice = document.querySelector('.board-price-value');
  const boardGuesses = ['¥ 96,000', '¥ 240,000'];
  let boardTimeline = null;
  function resetBoard() {
    if (motion) {
      motion.killTweensOf([...boardFrames, ...document.querySelectorAll('.board-guess-card'), boardPrice]);
      motion.set(boardFrames, {clearProps:'boxShadow'});
      motion.set(document.querySelectorAll('.board-guess-card'), {clearProps:'transform'});
      motion.set(boardPrice, {clearProps:'opacity,visibility,transform'});
    }
    boardCardValues.forEach(value => { value.textContent = '写价中'; });
  }
  function playBoard() {
    if (!boardPlay) return;
    if (!motion || reducedMotion.matches) {
      boardCardValues.forEach((value, i) => { value.textContent = boardGuesses[i]; });
      boardPlay.setAttribute('aria-pressed', 'false');
      return;
    }
    if (boardTimeline) boardTimeline.kill();
    resetBoard();
    boardPlay.setAttribute('aria-pressed', 'true');
    const cards = [...document.querySelectorAll('.board-guess-card')];
    const tl = motion.timeline({onComplete: () => { boardPlay.setAttribute('aria-pressed', 'false'); boardTimeline = null; }});
    boardTimeline = tl;
    boardFrames.forEach((frame, i) => {
      tl.fromTo(frame, {boxShadow:'0 0 0 0 rgba(52,67,57,0)'}, {boxShadow:'0 0 0 3px rgba(52,67,57,.6)', duration:.3, ease:'power1.inOut'}, i * .6)
        .to(frame, {boxShadow:'0 0 0 0 rgba(52,67,57,0)', duration:.3, ease:'power1.inOut'}, i * .6 + .45);
    });
    tl.to(cards, {scaleX:.08, duration:.12, ease:'power1.in', onComplete: () => {
      boardCardValues.forEach((value, i) => { value.textContent = boardGuesses[i]; });
    }}, 1.0);
    tl.to(cards, {scaleX:1, duration:.16, ease:'power1.out'}, 1.15);
    tl.fromTo(boardPrice, {scale:.5, autoAlpha:0}, {scale:1, autoAlpha:1, duration:.45, ease:'back.out(1.6)'}, 1.9);
  }
  if (boardPlay) boardPlay.addEventListener('click', playBoard);
  // P02 derivation: replayable step-by-step emphasis. All text stays visible;
  // only the step rules, connector lines and the conclusion's settle animate.
  const derivePlay = $('derive-play');
  const deriveChain = $('derive-chain');
  const deriveRules = [...document.querySelectorAll('.derive-rule')];
  const deriveLines = [...document.querySelectorAll('.derive-line')];
  const deriveHeads = [...document.querySelectorAll('.derive-arrowhead')];
  const deriveConclusion = document.querySelector('.derive-conclusion');
  let deriveTimeline = null;
  function resetDerive() {
    if (motion) {
      motion.killTweensOf([...deriveRules, ...deriveLines, ...deriveHeads, deriveConclusion]);
      motion.set([...deriveRules, ...deriveLines], {scaleX: 0});
      motion.set(deriveHeads, {opacity: 0});
      motion.set(deriveConclusion, {clearProps: 'transform'});
    }
    if (deriveChain) deriveChain.classList.remove('is-final');
  }
  function playDerive() {
    if (!derivePlay) return;
    if (!motion || reducedMotion.matches) {
      if (deriveChain) deriveChain.classList.add('is-final');
      derivePlay.setAttribute('aria-pressed', 'false');
      return;
    }
    if (deriveTimeline) deriveTimeline.kill();
    resetDerive();
    derivePlay.setAttribute('aria-pressed', 'true');
    const tl = motion.timeline({onComplete: () => { derivePlay.setAttribute('aria-pressed', 'false'); deriveTimeline = null; if (deriveChain) deriveChain.classList.add('is-final'); }});
    deriveTimeline = tl;
    deriveRules.forEach((rule, i) => {
      const t = i * .7;
      tl.fromTo(rule, {scaleX: 0}, {scaleX: 1, duration: .3, ease: 'power1.inOut'}, t);
      if (i < deriveLines.length) {
        tl.fromTo(deriveLines[i], {scaleX: 0}, {scaleX: 1, duration: .3, ease: 'power1.inOut'}, t + .3);
        tl.fromTo(deriveHeads[i], {opacity: 0}, {opacity: 1, duration: .2}, t + .55);
      }
    });
    tl.fromTo(deriveConclusion, {scale: .985, y: 3}, {scale: 1, y: 0, duration: .3, ease: 'power1.out', clearProps: 'transform'}, 2.1);
  }
  if (derivePlay) derivePlay.addEventListener('click', playDerive);
  if (reducedMotion.matches && deriveChain) deriveChain.classList.add('is-final');
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && deriveChain) deriveChain.classList.add('is-final');
  });
})();
