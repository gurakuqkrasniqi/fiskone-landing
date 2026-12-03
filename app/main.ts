// app.fiskone.com: the back office's sign-in form, in the back office's look. Sign-in is
// not open yet, so the form is only checked here: nothing is sent (the site's Content
// Security Policy blocks every request and form post as well, see firebase.json).
import '@fontsource-variable/manrope';
import './styles.css';

type Lang = 'sq' | 'sr-Latn' | 'en';
type Key = keyof typeof sq;

const sq = {
  section: 'Zyra',
  title: 'Hyni në llogarinë tuaj',
  intro: 'Zyra e FiskOne: produktet, stafi, degët dhe raportet.',
  email: 'Email',
  password: 'Fjalëkalimi',
  show: 'Shfaq',
  hide: 'Fshih',
  signIn: 'Hyr',
  emailMissing: 'Shkruani emailin.',
  emailInvalid: 'Shkruani një email të vlefshëm.',
  passwordMissing: 'Shkruani fjalëkalimin.',
  language: 'Gjuha',
  back: '← fiskone.com',
};

const TEXTS: Record<Lang, Record<Key, string>> = {
  sq,
  'sr-Latn': {
    section: 'Administracija',
    title: 'Prijavite se na svoj nalog',
    intro: 'Administracija FiskOne: proizvodi, osoblje, poslovnice i izveštaji.',
    email: 'Email',
    password: 'Lozinka',
    show: 'Prikaži',
    hide: 'Sakrij',
    signIn: 'Prijava',
    emailMissing: 'Unesite email.',
    emailInvalid: 'Unesite ispravan email.',
    passwordMissing: 'Unesite lozinku.',
    language: 'Jezik',
    back: '← fiskone.com',
  },
  en: {
    section: 'Back office',
    title: 'Sign in to your account',
    intro: 'The FiskOne back office: products, staff, branches and reports.',
    email: 'Email',
    password: 'Password',
    show: 'Show',
    hide: 'Hide',
    signIn: 'Sign in',
    emailMissing: 'Enter your email.',
    emailInvalid: 'Enter a valid email.',
    passwordMissing: 'Enter your password.',
    language: 'Language',
    back: '← fiskone.com',
  },
};

const HTML_LANG: Record<Lang, string> = { sq: 'sq', 'sr-Latn': 'sr-Latn', en: 'en' };
const STORAGE_KEY = 'fiskone.lang';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>('login-form');
const email = $<HTMLInputElement>('email');
const password = $<HTMLInputElement>('password');
const toggle = $<HTMLButtonElement>('password-toggle');

let lang: Lang = 'sq';
const t = (key: Key) => TEXTS[lang][key];

function isLang(v: unknown): v is Lang {
  return v === 'sq' || v === 'sr-Latn' || v === 'en';
}

function setLang(next: Lang): void {
  lang = next;
  document.documentElement.lang = HTML_LANG[next];
  document.title = `FiskOne ${t('section')}`;
  for (const el of document.querySelectorAll<HTMLElement>('[data-i18n]')) el.textContent = t(el.dataset['i18n'] as Key);
  for (const el of document.querySelectorAll<HTMLElement>('[data-i18n-attr]')) {
    const [attr, key] = el.dataset['i18nAttr']!.split(':') as [string, Key];
    el.setAttribute(attr, t(key));
  }
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-lang]')) {
    const on = b.dataset['lang'] === next;
    b.classList.toggle('segmented__option--active', on);
    b.setAttribute('aria-pressed', String(on));
  }
  toggle.textContent = t(password.type === 'text' ? 'hide' : 'show');
  // Messages already shown follow the language too.
  if (email.getAttribute('aria-invalid') === 'true') checkEmail();
  if (password.getAttribute('aria-invalid') === 'true') checkPassword();
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // private mode: the choice lasts for this visit
  }
}

function show(input: HTMLInputElement, message: string): boolean {
  input.setAttribute('aria-invalid', String(!!message));
  $(`${input.id}-error`).textContent = message;
  return !message;
}

function checkEmail(): boolean {
  const v = email.value.trim();
  return show(email, !v ? t('emailMissing') : email.validity.typeMismatch ? t('emailInvalid') : '');
}

function checkPassword(): boolean {
  return show(password, password.value ? '' : t('passwordMissing'));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const okEmail = checkEmail();
  const okPassword = checkPassword();
  if (!okEmail) email.focus();
  else if (!okPassword) password.focus();
  // Valid: nothing more to do until sign-in opens.
});

email.addEventListener('input', () => email.getAttribute('aria-invalid') === 'true' && checkEmail());
password.addEventListener('input', () => password.getAttribute('aria-invalid') === 'true' && checkPassword());

toggle.addEventListener('click', () => {
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  toggle.setAttribute('aria-pressed', String(visible));
  toggle.textContent = t(visible ? 'hide' : 'show');
  password.focus();
});

for (const b of document.querySelectorAll<HTMLButtonElement>('[data-lang]')) {
  b.addEventListener('click', () => setLang(b.dataset['lang'] as Lang));
}

let saved: string | null = null;
try {
  saved = localStorage.getItem(STORAGE_KEY);
} catch {
  // no storage: Albanian
}
setLang(isLang(saved) ? saved : 'sq');
