/* ===== Shared helpers: storage, login check, navbar, messages ===== */

// Shortcut: $('name') means document.getElementById('name')
const $ = id => document.getElementById(id);

// DB = our "register". get() reads data, set() saves data (in the browser's localStorage)
const DB = {
  get(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      return v === null ? d : v;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    localStorage.setItem(k, JSON.stringify(v));
  }
};

// Makes text safe before showing it on the page
const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// Today's date, and "today + n days" (used for due dates)
const today = () => new Date().toISOString().slice(0, 10);
const addDays = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

// Gives the next free ID number for a list (1, 2, 3...)
const nextId = arr => arr.reduce((m, x) => Math.max(m, x.id), 0) + 1;

/* First time the site opens: create the admin account and some sample books */
if (!DB.get('users', null)) {
  DB.set('users', [
    { id: 1, name: 'Librarian', email: 'admin@lib.com', password: 'admin123', role: 'admin' }
  ]);
  DB.set('books', [
    { id: 1, title: 'Python Crash Course', author: 'Eric Matthes', category: 'Technology', status: 'Available' },
    { id: 2, title: 'Clean Code', author: 'Robert C. Martin', category: 'Technology', status: 'Available' },
    { id: 3, title: 'Wings of Fire', author: 'A. P. J. Abdul Kalam', category: 'Biography', status: 'Available' },
    { id: 4, title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', status: 'Available' },
    { id: 5, title: 'Discrete Mathematics', author: 'Kenneth Rosen', category: 'Maths', status: 'Available' }
  ]);
  DB.set('requests', []);
}

// Who is logged in right now? (null if nobody)
const me = () => DB.get('currentUser', null);

// Put guard() at the top of protected pages. guard(true) = admin only
function guard(adminOnly) {
  const u = me();
  if (!u) { location.href = 'login.html'; return null; }
  if (adminOnly && u.role !== 'admin') { location.href = 'dashboard.html'; return null; }
  return u;
}

function logout() {
  localStorage.removeItem('currentUser');
  location.href = 'login.html';
}

// Small pop-up message at bottom right (red if isError is true)
function toast(msg, isError) {
  const t = document.createElement('div');
  t.className = 'toast' + (isError ? ' err' : '');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// Builds the top navbar. Admin sees extra links (Members, Reports)
function buildNav() {
  const u = me();
  if (!u) return;
  const page = location.pathname.split('/').pop();
  const items = [
    ['dashboard.html', 'Dashboard'],
    ['books.html', 'Books'],
    ['requests.html', u.role === 'admin' ? 'Requests' : 'My requests']
  ];
  if (u.role === 'admin') items.push(['members.html', 'Members'], ['reports.html', 'Reports']);

  $('nav').innerHTML =
    `<a class="brand" href="dashboard.html">Library Desk</a><div class="links">` +
    items.map(i => `<a href="${i[0]}" class="${page === i[0] ? 'on' : ''}">${i[1]}</a>`).join('') +
    `<a href="#" onclick="logout()">Log out (${esc(u.name)})</a></div>`;
}