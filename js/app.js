// ===== Shared: footer year, mobile menu, dark mode, back to top =====
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const menuBtn = document.querySelector('#menu-btn');
const navList = document.querySelector('#nav-list');
menuBtn.addEventListener('click', () => {
  const isOpen = navList.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
});

const themeBtn = document.querySelector('#theme-btn');
const applyTheme = (dark) => {
  document.body.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? 'Light mode' : 'Dark mode';
};
try {
  applyTheme(localStorage.getItem('theme') === 'dark');
} catch (err) {
  applyTheme(false);
}
themeBtn.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  applyTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (err) { /* storage blocked */ }
});

const topBtn = document.querySelector('#top-btn');
window.addEventListener('scroll', () => { topBtn.hidden = window.scrollY < 300; });
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ===== Menu page: fetch JSON, build cards, filter and search =====
const cardsBox = document.querySelector('#cards');
if (cardsBox) {
  const statusEl = document.querySelector('#status');
  const searchBox = document.querySelector('#search');
  const filterBox = document.querySelector('#filters');
  let items = [];
  let category = 'all';

  const buildCard = (item) => {
    const card = document.createElement('article');
    card.className = 'card';
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = `${item.name} illustration`;
    const title = document.createElement('h3');
    title.textContent = item.name;
    const desc = document.createElement('p');
    desc.textContent = item.description;
    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = `Rs. ${item.price}`;
    card.append(img, title, desc, price);
    return card;
  };

  const render = () => {
    const term = searchBox.value.trim().toLowerCase();
    const shown = items
      .filter((i) => category === 'all' || i.category === category)
      .filter((i) => i.name.toLowerCase().includes(term));
    cardsBox.replaceChildren(...shown.map(buildCard));
    const total = shown.reduce((sum, i) => sum + i.price, 0);
    statusEl.textContent = shown.length === 0
      ? 'No items match your search.'
      : `${shown.length} item(s) shown. Combined price: Rs. ${total}`;
  };

  const loadItems = async () => {
    try {
      const response = await fetch('data/items.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      items = await response.json();
      render();
    } catch (err) {
      statusEl.textContent = 'Sorry, the menu could not be loaded. Please try again later.';
    }
  };

  searchBox.addEventListener('input', render);
  filterBox.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    category = btn.dataset.category;
    filterBox.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    render();
  });
  loadItems();
}

// ===== Contact page: form validation =====
const form = document.querySelector('#contact-form');
if (form) {
  const msg = document.querySelector('#form-msg');
  const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  form.addEventListener('submit', (event) => {
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const text = form.elements.message.value.trim();
    let error = '';
    if (name === '') error = 'Please enter your name.';
    else if (!emailOk(email)) error = 'Please enter a valid email address.';
    else if (text === '') error = 'Please write a message.';
    if (error !== '') {
      event.preventDefault();
      msg.className = 'error';
      msg.textContent = error;
    } else {
      event.preventDefault(); // demo only: no server
      msg.className = 'ok';
      msg.textContent = `Thanks ${name}, we will reply to ${email} soon.`;
      form.reset();
    }
  });
}
