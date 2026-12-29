(() => {
  const menu = document.querySelector('.languages');
  const languageLinks = [...menu.querySelectorAll('a')];
  const search = document.querySelector('.search input');
  const clear = document.querySelector('.clear');
  const shortcut = document.querySelector('.search kbd');
  const sort = document.querySelector('.order select');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const grid = document.querySelector('#grid');
  const count = document.querySelector('#count');
  const empty = document.querySelector('.no-results');
  const cards = [...grid.children];
  const normalize = text => text.normalize('NFKC').toLowerCase();
  const index = new Map(cards.map(card => [
    card, normalize([card.dataset.repo, card.dataset.keywords, card.querySelector('h3').textContent,
      card.querySelector('.card-meta').textContent, card.querySelector('.description').textContent].join(' '))
  ]));
  const params = new URLSearchParams(location.search);
  let filter = filters.find(b => b.dataset.filter === params.get('category'))?.dataset.filter || 'all';
  if (params.get('sort') === 'alpha') sort.value = 'alpha';

  // Only share the chosen category and sort. Free-form searches stay in this tab.
  function updateLinks() {
    for (const link of languageLinks) {
      const url = new URL(link.href);
      url.search = '';
      if (filter !== 'all') url.searchParams.set('category', filter);
      if (sort.value === 'alpha') url.searchParams.set('sort', sort.value);
      url.hash = location.hash;
      link.href = url.href;
    }
  }

  function rememberSelection() {
    const current = languageLinks.find(link => link.hasAttribute('aria-current'));
    if (location.protocol !== 'file:' && current) history.replaceState(null, '', current.href);
  }

  function applyFilter() {
    const words = normalize(search.value.trim()).split(/\s+/);
    let visible = 0;
    for (const card of cards) {
      card.hidden = (filter !== 'all' && card.dataset.category !== filter)
        || !words.every(word => index.get(card).includes(word));
      if (!card.hidden) visible++;
    }
    count.textContent = String(visible);
    empty.hidden = visible !== 0;
    shortcut.hidden = !!search.value;
    clear.hidden = !search.value;
    for (const button of filters) button.setAttribute('aria-pressed', String(filter === button.dataset.filter));
    updateLinks();
  }

  function applyOrder() {
    const ordered = [...cards];
    if (sort.value === 'alpha') {
      const order = new Intl.Collator(document.documentElement.lang, {sensitivity:'base', numeric:true});
      ordered.sort((a, b) => order.compare(a.querySelector('h3').textContent, b.querySelector('h3').textContent));
    }
    grid.append(...ordered);
    updateLinks();
  }

  function reset() {
    filter = 'all';
    search.value = '';
    applyFilter();
  }

  function showAnchor() {
    const target = cards.find(card => '#' + card.id === location.hash);
    if (target?.hidden) {
      reset();
      target.scrollIntoView();
    }
    updateLinks();
  }

  function clearOldAnchor() {
    if (cards.some(card => '#' + card.id === location.hash && card.hidden)) {
      history.replaceState(null, '', location.pathname + location.search + '#projects');
      updateLinks();
    }
  }

  for (const button of filters) button.addEventListener('click', () => {
    filter = button.dataset.filter;
    applyFilter();
    clearOldAnchor();
    rememberSelection();
  });
  search.addEventListener('input', () => { applyFilter(); clearOldAnchor(); });
  clear.addEventListener('click', () => { search.value = ''; applyFilter(); search.focus(); });
  empty.querySelector('button').addEventListener('click', () => { reset(); rememberSelection(); search.focus(); });
  sort.addEventListener('change', () => { applyOrder(); rememberSelection(); });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
    if (event.key !== '/' || event.metaKey || event.altKey || event.ctrlKey || event.isComposing ||
        event.target.closest('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    search.focus();
  });
  window.addEventListener('hashchange', showAnchor);
  if (sort.value === 'alpha') applyOrder();
  applyFilter();
  document.documentElement.classList.add('interactive');
  showAnchor();
})();
