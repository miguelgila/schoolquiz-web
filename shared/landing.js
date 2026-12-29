// Landing page: the quizzes of window.QUIZZES grouped by school subject, with a subject filter,
// plus the static shell strings.
// Expects index.html and window.I18N / window.QUIZZES loaded first.
(function () {
  const I = window.I18N;
  const QUIZZES = window.QUIZZES || [];
  const L = I.langs[0][0];

  // t(key, ...args): UI string with {0}, {1} replaced; falls back to Italian, then to the key itself.
  const t = (key, ...args) => {
    const u = I.ui[L] || {};
    const s = u[key] != null ? u[key] : (I.ui.it[key] != null ? I.ui.it[key] : key);
    return s.replace(/\{(\d)\}/g, (m, i) => (args[i] != null ? String(args[i]) : m));
  };

  // Strings of the static shell (data-i18n), spelled as literal t() calls
  // so tools/test_i18n.py sees them; any other data-i18n key falls back to t(key).
  const shellText = () => ({
    siteTitle: t('siteTitle'),
    siteSub: t('siteSub'),
    subjectsAria: t('subjectsAria'),
    footCode: t('footCode'),
    footLicence: t('footLicence'),
    coffeeQ: t('coffeeQ'),
    coffee: t('coffee'),
  });

  function mk(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function translateShell() {
    const s = shellText();
    document.documentElement.lang = L;
    document.querySelectorAll('[data-i18n]').forEach((n) => {
      const k = n.dataset.i18n;
      n.textContent = s[k] != null ? s[k] : t(k);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((n) => {
      const k = n.dataset.i18nAria;
      n.setAttribute('aria-label', s[k] != null ? s[k] : t(k));
    });
    document.title = t('siteTitle');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('siteSub'));
  }

  // Subjects in display order; the same list is SUBJECTS in tools/check_questions.py.
  // Names are literal t() calls so tools/test_i18n.py sees them.
  const SUBJECTS = ['storia', 'latino', 'geografia', 'scienze', 'economia'];
  const subjectName = (id) => ({
    storia: t('subjStoria'),
    latino: t('subjLatino'),
    geografia: t('subjGeografia'),
    scienze: t('subjScienze'),
    economia: t('subjEconomia'),
  })[id] || id;

  // Sibling sites, listed under their subject.
  const LINKS = { geografia: ['https://chgeo.giar.dev', 'https://eugeo.giar.dev'] };

  const KEY = 'schoolquiz.subject';
  const quizzesOf = (id) => QUIZZES.filter((q) => q.subject === id);
  const used = SUBJECTS.filter((id) => quizzesOf(id).length);

  function readSubject() {
    try {
      const v = localStorage.getItem(KEY);
      return used.includes(v) ? v : 'all';
    } catch (e) { return 'all'; }
  }

  const S = { subject: readSubject() };

  function setSubject(id) {
    S.subject = id;
    try { localStorage.setItem(KEY, id); } catch (e) { /* private mode */ }
    render();
  }

  // Card title: the quiz title without its "Storia: " prefix, since the section heading says it.
  function cardTitle(q) {
    const prefix = subjectName(q.subject) + ': ';
    if (!q.title.startsWith(prefix)) return q.title;
    const rest = q.title.slice(prefix.length);
    return rest.charAt(0).toUpperCase() + rest.slice(1);
  }

  function card(q) {
    const c = mk('article', 'panel quiz');
    c.appendChild(mk('h3', null, cardTitle(q)));
    if (q.subtitle) c.appendChild(mk('p', 'sub', q.subtitle));
    c.appendChild(mk('p', 'count', t('landingDecks', q.decks, q.questions)));
    const a = mk('a', 'btn primary', t('start'));
    a.href = q.path;
    c.appendChild(a);
    return c;
  }

  function section(id) {
    const s = mk('section', 'subject');
    s.appendChild(mk('h2', null, subjectName(id)));
    quizzesOf(id).forEach((q) => s.appendChild(card(q)));
    if (LINKS[id]) {
      const p = mk('p', 'links', t('landingOthers'));
      LINKS[id].forEach((url) => {
        const a = mk('a', null, url.replace('https://', ''));
        a.href = url;
        p.appendChild(a);
      });
      s.appendChild(p);
    }
    return s;
  }

  function renderSubjects() {
    const nav = document.getElementById('subjects');
    nav.textContent = '';
    [['all', t('subjAll')]].concat(used.map((id) => [id, subjectName(id)])).forEach(([id, name]) => {
      const b = mk('button', null, name);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(S.subject === id));
      b.addEventListener('click', () => setSubject(id));
      nav.appendChild(b);
    });
  }

  function render() {
    renderSubjects();
    const box = document.getElementById('quizzes');
    box.textContent = '';
    used.filter((id) => S.subject === 'all' || S.subject === id)
      .forEach((id) => box.appendChild(section(id)));
  }

  translateShell();
  render();
})();
