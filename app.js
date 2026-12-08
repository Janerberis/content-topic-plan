(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const slides = [...document.querySelectorAll('.slide')];
  const links = [...document.querySelectorAll('#chapters a')];
  let current = 0;
  const captions = ['小红书选题策划', '账号现状与选题方向', '从内容参考到栏目创新', '猜价王', '现场竞猜', '其他首发栏目'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = window.gsap;
  function enter(target, x = 0) {
    if (!target || !motion || reducedMotion.matches) return;
    motion.fromTo(target, {autoAlpha:0, x, y:x ? 0 : 5}, {autoAlpha:1, x:0, y:0, duration:.2, ease:'power1.out', overwrite:true, clearProps:'opacity,visibility,transform'});
  }
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches || !motion) return;
    const targets = [...slides, $('result'), ...document.querySelectorAll('.case-files article,.reference-stage,.mechanism-stage,.innovation-panel,.innovation-content,.innovation-connector,.program-view,.guess-card'), $('lot-photo')];
    motion.killTweensOf(targets);
    motion.set(targets, {clearProps:'opacity,visibility,transform,clipPath'});
    if (document.querySelector('#episode-step-2')?.getAttribute('aria-selected') === 'true') openGuessCards();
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
    $('deck').classList.toggle('is-live', slides[current].classList.contains('live-slide'));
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
      if (!$('setup').hidden) { $('setup').hidden = true; $('setup-toggle').setAttribute('aria-expanded', 'false'); $('setup-toggle').focus(); }
      else if (!$('chapters').hidden) { closeChapters(); $('chapters-toggle').focus(); }
      return;
    }
    if (e.target.closest('input,textarea,select,[contenteditable="true"]') || e.ctrlKey || e.altKey || e.metaKey || !$('setup').hidden || !$('chapters').hidden) return;
    if (e.key.toLowerCase() === 'f') { e.preventDefault(); if (!e.repeat) toggleFullscreen(); return; }
    if (e.target.closest('.program-view-tab') && ['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
      e.preventDefault();
      showProgramView(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : (programView + (e.key === 'ArrowRight' ? 1 : -1) + 2) % 2, true);
      return;
    }
    if (e.target.closest('.episode-step') && ['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
      e.preventDefault();
      selectEpisodeStep(e.key === 'Home' ? 0 : e.key === 'End' ? 2 : episodeStep + (e.key === 'ArrowRight' ? 1 : -1), true);
      return;
    }
    if (e.target.closest('#scope-rail') && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault(); scrollScope(e.key === 'ArrowRight' ? 1 : -1); return;
    }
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
    button.innerHTML = '如何玩出新意 <span>↗</span>';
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

  // Local P04 views and shot selection reuse the existing short GSAP transitions.
  const programTabs = [...document.querySelectorAll('.program-view-tab')];
  const programViews = [...document.querySelectorAll('#p04 .program-view')];
  const episodeSteps = [...document.querySelectorAll('.episode-step')];
  const guessCards = [...document.querySelectorAll('.guess-card')];
  const shotDetails = [
    '藏品上桌，镜头展示细节，抛出价格悬念，先不报价格。',
    '嘉宾独立写价、同时亮牌；观众跟着猜，猜错越离谱越有节目效果。',
    '公布有可靠来源的价格，简述品牌、稀缺度、品相；AI 估值按需自然露出，并明确标为参考估值。'
  ];
  let programView = 0;
  let episodeStep = 0;
  function showProgramView(index, focus = false) {
    programView = index;
    programViews.forEach((view, i) => {
      if (motion) { motion.killTweensOf(view); motion.set(view, {clearProps:'opacity,visibility,transform'}); }
      view.hidden = i !== index;
    });
    programTabs.forEach((tab, i) => { tab.setAttribute('aria-selected',String(i === index)); tab.tabIndex = i === index ? 0 : -1; });
    enter(programViews[index]);
    if (index === 1) updateScopeControls();
    if (focus) programTabs[index].focus();
  }
  function openGuessCards() {
    guessCards.forEach(card => { card.classList.add('is-open'); card.querySelector('.guess-card-value').textContent = '¥ ?'; });
  }
  function selectEpisodeStep(index, focus = false, animate = true) {
    episodeStep = (index + episodeSteps.length) % episodeSteps.length;
    if (motion) { motion.killTweensOf(guessCards); motion.set(guessCards, {clearProps:'transform'}); }
    guessCards.forEach(card => { card.classList.remove('is-open'); card.querySelector('.guess-card-value').textContent = '独立写价'; });
    episodeSteps.forEach((step, i) => {
      step.classList.toggle('is-active',i === episodeStep);
      step.setAttribute('aria-selected',String(i === episodeStep));
      step.tabIndex = i === episodeStep ? 0 : -1;
    });
    $('episode-step-count').textContent = `${String(episodeStep+1).padStart(2,'0')} / 03`;
    $('episode-step-detail').textContent = shotDetails[episodeStep];
    $('episode-step-detail').setAttribute('aria-labelledby',episodeSteps[episodeStep].id);
    if (episodeStep === 1) {
      if (motion && animate && !reducedMotion.matches) {
        motion.to(guessCards, {scaleX:.08,duration:.09,ease:'power1.in',overwrite:true,onComplete:() => {
          openGuessCards();
          motion.to(guessCards, {scaleX:1,duration:.11,ease:'power1.out',overwrite:true,clearProps:'transform'});
        }});
      } else openGuessCards();
    }
    if (animate) enter($('episode-step-detail'));
    if (focus) episodeSteps[episodeStep].focus();
  }
  programTabs.forEach((tab,i) => tab.addEventListener('click',() => showProgramView(i)));
  episodeSteps.forEach((step,i) => step.addEventListener('click',() => selectEpisodeStep(i)));
  $('episode-step-next').addEventListener('click',() => selectEpisodeStep(episodeStep+1));
  const scopeRail = $('scope-rail');
  function updateScopeControls() {
    $('scope-prev').disabled = scopeRail.scrollLeft <= 2;
    $('scope-next').disabled = scopeRail.scrollLeft >= scopeRail.scrollWidth-scopeRail.clientWidth-2;
  }
  function scrollScope(direction) {
    const target = Math.max(0,Math.min(scopeRail.scrollWidth-scopeRail.clientWidth,scopeRail.scrollLeft+direction*scopeRail.clientWidth*.85));
    if (motion && !reducedMotion.matches) motion.to(scopeRail,{scrollLeft:target,duration:.2,ease:'power1.out',overwrite:true});
    else scopeRail.scrollLeft = target;
    updateScopeControls();
  }
  scopeRail.addEventListener('scroll',updateScopeControls,{passive:true});
  $('scope-prev').addEventListener('click',() => scrollScope(-1));
  $('scope-next').addEventListener('click',() => scrollScope(1));
  selectEpisodeStep(0,false,false);

  const lots = (window.RIVEX_LOTS || []).slice(0,3).map(lot => ({...lot}));
  if (!lots.length) lots.push({title:'藏品资料待补',description:'暂无可核实资料',price:null,currency:'CNY',image:''});
  let lotIndex = 0;
  let revealed = false;
  const lotUrls = new Map();
  const currentLot = () => lots[lotIndex];
  const hasPrice = lot => Number.isFinite(lot.price) && lot.price > 0 && !!lot.sourceName && /^https?:\/\//i.test(lot.sourceUrl || '');
  const safeUrl = value => /^https?:\/\//i.test(value || '') ? value : '';
  const money = (value,currency=currentLot().currency) => new Intl.NumberFormat('zh-CN', {style:'currency',currency:currency || 'CNY',currencyDisplay:'code',minimumFractionDigits:0,maximumFractionDigits:2}).format(value);
  function resetGuess() {
    revealed = false;
    if (motion) { motion.killTweensOf($('result')); motion.set($('result'), {clearProps:'opacity,visibility,transform'}); }
    $('guess-stage').hidden = false; $('result').hidden = true; $('guess').value = '';
    $('live-status').textContent = hasPrice(currentLot()) ? '先口头猜价，再点击揭晓。' : '案例资料待补；揭晓后可查看缺失项。';
  }
  function renderLot(animate = false) {
    const lot = currentLot();
    $('lot-title').textContent = lot.title || '藏品资料待补';
    $('lot-description').textContent = lot.description || '暂无藏品说明';
    $('lot-count').textContent = `LOT ${String(lotIndex+1).padStart(2,'0')} / ${String(lots.length).padStart(2,'0')}`;
    $('lot-number').textContent = `LOT ${String(lotIndex+1).padStart(3,'0')} / LIVE SESSION`;
    $('lot-photo').hidden = !lot.image;
    $('lot-image-placeholder').hidden = !!lot.image;
    if (lot.image) { $('lot-photo').src = lot.image; $('lot-photo').alt = lot.title; }
    $('photo-note').textContent = lot.image ? (lot.imageCredit || '本地上传图片') : '图片占位';
    $('guess-currency').textContent = `口头竞猜 / ${lot.currency || 'CNY'}（可不输入）`;
    $('guess-symbol').textContent = lot.currency || 'CNY';
    $('prev-lot').disabled = lotIndex === 0;
    $('setup').hidden = true;
    $('setup-toggle').setAttribute('aria-expanded','false');
    resetGuess();
    if (animate) { enter($('lot-photo'), 6); enter($('lot-title')); }
  }
  $('lot-photo').addEventListener('error', () => { $('lot-photo').hidden = true; $('lot-image-placeholder').hidden = false; $('photo-note').textContent = '图片暂不可用'; });
  $('setup-toggle').addEventListener('click', () => {
    $('setup').hidden = !$('setup').hidden;
    $('setup-toggle').setAttribute('aria-expanded', String(!$('setup').hidden));
    if (!$('setup').hidden) {
      const lot = currentLot();
      $('setup-title').value = lot.title || '';
      $('setup-price').value = lot.price ?? '';
      $('setup-source').value = lot.sourceName || '';
      $('setup-url').value = lot.sourceUrl || '';
      $('setup-date').value = lot.date || '';
      $('setup-currency').value = lot.currency || 'CNY';
      $('setup-analysis').value = lot.analysis || '';
      $('setup-photo').value = '';
      enter($('setup')); $('setup-title').focus();
    }
  });
  $('setup').addEventListener('submit', e => {
    e.preventDefault();
    const rawPrice = $('setup-price').value.trim();
    const price = rawPrice ? Number(rawPrice) : null;
    const source = $('setup-source').value.trim();
    const url = safeUrl($('setup-url').value.trim());
    if (rawPrice && (!Number.isFinite(price) || price <= 0 || !source || !url)) { $('live-status').textContent = '填写价格时，请同时提供实际来源名称与 http(s) 链接。'; return; }
    const file = $('setup-photo').files[0];
    if (file && !file.type.startsWith('image/')) { $('live-status').textContent = '请选择图片文件。'; return; }
    const lot = currentLot();
    Object.assign(lot, {price,sourceName:source,sourceUrl:url,currency:$('setup-currency').value,date:$('setup-date').value,analysis:$('setup-analysis').value.trim(),title:$('setup-title').value.trim() || '现场藏品',priceType:'参考价（手动填写）'});
    if (file) {
      if (lotUrls.has(lotIndex)) URL.revokeObjectURL(lotUrls.get(lotIndex));
      lot.image = URL.createObjectURL(file);
      lot.imageCredit = '本地上传图片';
      lotUrls.set(lotIndex, lot.image);
    }
    $('setup').hidden = true; $('setup-toggle').setAttribute('aria-expanded','false');
    renderLot(); $('guess').focus();
  });
  $('reveal').addEventListener('click', () => {
    const value = $('guess').value.trim(), guess = Number(value);
    if (value && (!Number.isFinite(guess) || guess < 0)) { $('live-status').textContent = '请输入有效猜价，或留空后口头竞猜。'; $('guess').focus(); return; }
    const lot = currentLot(), ready = hasPrice(lot);
    revealed = true;
    $('result-type').textContent = ready ? (lot.priceType || '来源公布价格') : '案例占位 / 未取得可靠价格';
    $('result-price').textContent = ready ? money(lot.price) : '价格待补';
    if (ready) {
      const currency = document.createElement('span');
      currency.className = 'price-currency';
      currency.textContent = `${lot.currency} `;
      const amount = document.createElement('span');
      amount.className = 'price-amount';
      amount.textContent = new Intl.NumberFormat('zh-CN', {maximumFractionDigits:2}).format(lot.price);
      $('result-price').replaceChildren(currency, amount);
    }
    const delta = ready && value ? guess - lot.price : null;
    $('result-difference').textContent = delta === null ? '' : `你的猜价 ${money(guess)} · ${delta === 0 ? '与公布价格一致' : `${delta > 0 ? '高出' : '低于'}公布价格 ${money(Math.abs(delta))}`}`;
    $('result-source').textContent = ready ? `${lot.sourceName}${lot.date ? ` · ${lot.date}` : ''}` : '价格和来源未补齐，不作估值。';
    const url = safeUrl(lot.sourceUrl);
    $('result-link').hidden = !url;
    if (url) $('result-link').href = url;
    else $('result-link').removeAttribute('href');
    $('result-analysis').textContent = lot.analysis || '解析待补。';
    $('next-lot').disabled = lotIndex === lots.length - 1;
    $('next-lot').textContent = lotIndex === lots.length - 1 ? '已是最后一件' : '下一件 →';
    $('guess-stage').hidden = true; $('result').hidden = false;
    $('live-status').textContent = '';
    enter($('result'));
    $('reset').focus();
  });
  $('reset').addEventListener('click', () => { resetGuess(); $('guess').focus(); });
  $('next-lot').addEventListener('click', () => {
    if (!revealed || lotIndex >= lots.length - 1) return;
    lotIndex++; renderLot(true); $('reveal').focus();
  });
  $('prev-lot').addEventListener('click', () => { if (lotIndex > 0) { lotIndex--; renderLot(true); $('reveal').focus(); } });
  $('reset-all').addEventListener('click', () => { lotIndex = 0; renderLot(true); $('reveal').focus(); });
  renderLot();
  const slotUrls = new Map();
  document.querySelectorAll('.asset-slot input').forEach(input => {
    input.addEventListener('change', () => {
      const file = input.files[0];
      if (!file || !file.type.startsWith('image/')) return;
      const label = input.closest('.asset-slot');
      const previous = slotUrls.get(label);
      if (previous) URL.revokeObjectURL(previous);
      const url = URL.createObjectURL(file);
      slotUrls.set(label, url);
      let img = label.querySelector('img');
      if (!img) { img = document.createElement('img'); label.prepend(img); }
      img.src = url;
      img.alt = input.getAttribute('aria-label').replace('补充', '');
      label.classList.add('has-image');
    });
  });
})();
