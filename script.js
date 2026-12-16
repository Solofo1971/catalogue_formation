const catalogue = document.getElementById('catalogue');
const searchInput = document.getElementById('searchInput');
const resultCount = document.getElementById('resultCount');

function fileLabel(text) {
  const match = text.match(/\.(mp4|pdf|docx|m4)$/i);
  return match ? match[0].toUpperCase().replace('.','') : '';
}
function createResource(text) {
  const li = document.createElement('li');
  li.className = 'resource';
  li.dataset.search = text.toLocaleLowerCase('fr');
  const title = document.createElement('span');
  title.textContent = text;
  li.append(title);
  const type = fileLabel(text);
  if (type) {
    const badge = document.createElement('span');
    badge.className = 'file-type';
    badge.textContent = type;
    li.append(badge);
  }
  return li;
}
function createGroup(group, nested = false) {
  const wrapper = document.createElement(nested ? 'div' : 'article');
  wrapper.className = nested ? 'subgroup' : 'category';
  wrapper.dataset.search = group.name.toLocaleLowerCase('fr');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = nested ? 'sub-toggle' : 'category-toggle';
  button.setAttribute('aria-expanded', 'false');

  const name = document.createElement('span');
  name.textContent = group.name;
  button.append(name);

  const children = document.createElement(nested ? 'ul' : 'div');
  children.className = nested ? 'resource-list' : 'category-content';
  if (nested) children.hidden = true;

  if (group.items) {
    group.items.forEach(item => children.append(createResource(item)));
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = group.items.length;
    button.append(count);
  }
  if (group.groups) {
    group.groups.forEach(sub => children.append(createGroup(sub, true)));
    const total = group.groups.reduce((sum, sub) => sum + (sub.items?.length || 0), 0);
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = total;
    button.append(count);
  }

  const chevron = document.createElement('span');
  chevron.className = 'chevron';
  chevron.setAttribute('aria-hidden', 'true');
  chevron.textContent = '›';
  button.append(chevron);
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!open));
    children.hidden = open;
  });

  wrapper.append(button, children);
  return wrapper;
}
formationData.forEach(group => catalogue.append(createGroup(group)));

function updateSearch() {
  const query = searchInput.value.trim().toLocaleLowerCase('fr');
  let visibleResources = 0;
  let visibleCategories = 0;

  catalogue.querySelectorAll('.category').forEach(category => {
    let categoryHasMatch = false;
    category.querySelectorAll('.subgroup').forEach(subgroup => {
      let subHasMatch = false;
      subgroup.querySelectorAll('.resource').forEach(resource => {
        const match = !query || resource.dataset.search.includes(query) ||
          subgroup.dataset.search.includes(query) ||
          category.dataset.search.includes(query);
        resource.hidden = !match;
        if (match) { subHasMatch = true; visibleResources++; }
      });
      const groupMatch = !query || subgroup.dataset.search.includes(query) || category.dataset.search.includes(query);
      subgroup.hidden = !(subHasMatch || (query && groupMatch));
      if (query && (subHasMatch || groupMatch)) {
        const btn = subgroup.querySelector(':scope > button');
        const list = subgroup.querySelector(':scope > ul');
        btn.setAttribute('aria-expanded','true');
        list.hidden = false;
      }
      if (subHasMatch) categoryHasMatch = true;
    });

    category.querySelectorAll(':scope > .category-content > .resource').forEach(resource => {
      const match = !query || resource.dataset.search.includes(query) || category.dataset.search.includes(query);
      resource.hidden = !match;
      if (match) { categoryHasMatch = true; visibleResources++; }
    });
    const categoryMatch = !query || category.dataset.search.includes(query);
    category.hidden = !(categoryHasMatch || categoryMatch);
    if (!category.hidden) visibleCategories++;
    if (query && !category.hidden) {
      const btn = category.querySelector(':scope > button');
      const content = category.querySelector(':scope > .category-content');
      btn.setAttribute('aria-expanded','true');
      content.hidden = false;
    }
  });

  const empty = catalogue.querySelector('.empty');
  if (empty) empty.remove();
  if (query && visibleCategories === 0) {
    const message = document.createElement('div');
    message.className = 'empty';
    message.textContent = 'Aucun support ne correspond à votre recherche.';
    catalogue.append(message);
  }
  resultCount.textContent = query
    ? `${visibleResources} support(s) correspondant(s) · ${visibleCategories} rubrique(s)`
    : `${formationData.length} rubriques à parcourir`;
}
searchInput.addEventListener('input', updateSearch);

function setAll(open) {
  catalogue.querySelectorAll('.category-toggle,.sub-toggle').forEach(button => {
    button.setAttribute('aria-expanded', String(open));
    const panel = button.nextElementSibling;
    if (panel) panel.hidden = !open;
  });
}
document.getElementById('expandAll').addEventListener('click', () => setAll(true));
document.getElementById('collapseAll').addEventListener('click', () => setAll(false));
updateSearch();
