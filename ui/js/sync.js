// Konta i synchronizacja postępu (Supabase: Auth + PostgreSQL z Row Level Security).
// Nauka działa zawsze lokalnie; chmura jest dodatkiem: zapis lokalny → grupowanie zmian →
// wysyłka w tle (bez blokowania dźwięku i MIDI) → łączenie wersji (merge.js) przy konflikcie.
// Klucz „anon/publishable” jest jawny z założenia – dostęp do danych chronią reguły RLS w bazie.
import { CLOUD as BUILT } from './cloud-config.js';
// window.BH_CLOUD – wyłącznie dla testów automatycznych (podstawienie serwera testowego)
const CLOUD = (typeof window !== 'undefined' && window.BH_CLOUD) || BUILT;
import { mergeProgress, sameProgress } from './merge.js';

const PUSH_DELAY = 2500;
const PERIODIC = 60000;
const DEVICE = (() => {
  if (typeof localStorage === 'undefined') return 'node'; try { let d = localStorage.getItem('bh-device'); if (!d) { d = crypto.randomUUID(); localStorage.setItem('bh-device', d); } return d; } catch { return 'nieznane'; } })();

export const cloud = {
  configured: !!(CLOUD.url && CLOUD.anonKey && typeof window !== 'undefined' && window.supabase),
  google: !!CLOUD.google,
  client: null, user: null,
  status: 'local', // local | saving | synced | offline | error | signedout
  lastSync: null, version: 0, error: '',
  device: DEVICE,
};

let hooks = { getProgress: () => null, setProgress: () => {}, onStatus: () => {}, onAuth: () => {} };
let pushTimer = null, periodicTimer = null, inflight = null;
const setStatus = (s, err = '') => { cloud.status = s; cloud.error = err; hooks.onStatus(cloud); };
const dirtyKey = () => 'bh-sync-dirty:' + (cloud.user?.id || '');
const markDirty = on => { try { on ? localStorage.setItem(dirtyKey(), '1') : localStorage.removeItem(dirtyKey()); } catch {} };
const isDirty = () => { try { return localStorage.getItem(dirtyKey()) === '1'; } catch { return false; } };

export function initCloud(h) {
  hooks = { ...hooks, ...h };
  if (!cloud.configured) { setStatus('local'); return; }
  forgetUnlessRemembered();
  cloud.client = window.supabase.createClient(CLOUD.url, CLOUD.anonKey, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: !window.__TAURI__, storageKey: 'bh-auth' },
  });
  cloud.client.auth.onAuthStateChange((event, session) => {
    const prev = cloud.user?.id;
    cloud.user = session?.user || null;
    if (event === 'PASSWORD_RECOVERY') hooks.onAuth({ event, user: cloud.user });
    if ((cloud.user?.id || null) !== (prev || null)) {
      hooks.onAuth({ event, user: cloud.user, prev });
      if (!cloud.user) { stopTimers(); setStatus('signedout'); }
    }
  });
  window.addEventListener('online', () => { if (cloud.user) syncNow(); });
  window.addEventListener('offline', () => { if (cloud.user) setStatus('offline'); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && cloud.user && isDirty()) syncNow(); });
  // Tauri: kod z przeglądarki systemowej (logowanie Google)
  if (window.__TAURI__?.event) window.__TAURI__.event.listen('bh-oauth', async ev => {
    const q = new URLSearchParams(ev.payload.query || '');
    if (q.get('error')) { hooks.onAuth({ event: 'ERROR', error: q.get('error_description') || q.get('error') }); return; }
    const code = q.get('code');
    if (code) { const { error } = await cloud.client.auth.exchangeCodeForSession(code); if (error) hooks.onAuth({ event: 'ERROR', error: plError(error) }); }
  });
}

// „Zapamiętaj mnie”: bez niego sesja żyje tylko do zamknięcia aplikacji (sessionStorage znaczy bieżące uruchomienie)
export function setRemember(on) { try { localStorage.setItem('bh-remember', on ? '1' : '0'); } catch {} }
function forgetUnlessRemembered() {
  try {
    if (!sessionStorage.getItem('bh-live') && localStorage.getItem('bh-remember') !== '1')
      Object.keys(localStorage).filter(k => k.startsWith('bh-auth')).forEach(k => localStorage.removeItem(k));
    sessionStorage.setItem('bh-live', '1');
  } catch {}
}

export async function currentUser() {
  if (!cloud.client) return null;
  const { data } = await cloud.client.auth.getSession();
  cloud.user = data.session?.user || null;
  return cloud.user;
}

// ───────── logowanie ─────────
export function plError(e) {
  const m = String(e?.message || e || '');
  if (/Invalid login credentials/i.test(m)) return 'Nieprawidłowy e-mail lub hasło.';
  if (/Email not confirmed/i.test(m)) return 'Potwierdź adres e-mail – wpisz kod albo kliknij link z wiadomości.';
  if (/User already registered/i.test(m)) return 'Konto z tym adresem już istnieje. Zaloguj się.';
  if (/Password should be at least/i.test(m)) return 'Hasło musi mieć co najmniej 8 znaków.';
  if (/rate limit|too many/i.test(m)) return 'Zbyt wiele prób. Odczekaj chwilę.';
  if (/Token has expired|invalid.*otp|otp.*invalid/i.test(m)) return 'Kod jest nieprawidłowy albo wygasł. Poproś o nowy.';
  if (/Failed to fetch|NetworkError|network/i.test(m)) return 'Brak połączenia z internetem.';
  if (/provider is not enabled/i.test(m)) return 'Logowanie przez Google nie jest jeszcze włączone w projekcie Supabase.';
  return m || 'Nieznany błąd';
}
export async function signUp(email, password, name) {
  const { data, error } = await cloud.client.auth.signUp({ email, password, options: { data: { name }, ...(CLOUD.confirmPage ? { emailRedirectTo: CLOUD.confirmPage } : {}) } });
  if (error) throw new Error(plError(error));
  return { needsConfirm: !data.session };
}
export async function confirmSignup(email, code) {
  const { error } = await cloud.client.auth.verifyOtp({ email, token: code.trim(), type: 'signup' });
  if (error) throw new Error(plError(error));
}
export async function resendSignup(email) {
  const { error } = await cloud.client.auth.resend({ type: 'signup', email, ...(CLOUD.confirmPage ? { options: { emailRedirectTo: CLOUD.confirmPage } } : {}) });
  if (error) throw new Error(plError(error));
}
export async function signIn(email, password) {
  const { error } = await cloud.client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(plError(error));
}
export async function signInGoogle() {
  if (window.__TAURI__?.core) {
    const port = await window.__TAURI__.core.invoke('oauth_listen');
    const { data, error } = await cloud.client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `http://127.0.0.1:${port}/callback`, skipBrowserRedirect: true } });
    if (error) throw new Error(plError(error));
    await window.__TAURI__.core.invoke('open_url', { url: data.url });
    return { external: true };
  }
  const { error } = await cloud.client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
  if (error) throw new Error(plError(error));
  return { external: false };
}
// odzyskiwanie hasła kodem z e-maila (działa w aplikacji desktopowej bez przekierowań)
export async function resetStart(email) {
  const { error } = await cloud.client.auth.resetPasswordForEmail(email);
  if (error) throw new Error(plError(error));
}
export async function resetFinish(email, code, password) {
  const { error } = await cloud.client.auth.verifyOtp({ email, token: code.trim(), type: 'recovery' });
  if (error) throw new Error(plError(error));
  const r = await cloud.client.auth.updateUser({ password });
  if (r.error) throw new Error(plError(r.error));
}
export async function changePassword(password) { const { error } = await cloud.client.auth.updateUser({ password }); if (error) throw new Error(plError(error)); }
export async function changeName(name) { const { error } = await cloud.client.auth.updateUser({ data: { name } }); if (error) throw new Error(plError(error)); }
export async function signOut() {
  if (cloud.user && isDirty()) { try { await syncNow(); } catch {} }
  stopTimers();
  await cloud.client.auth.signOut({ scope: 'local' });
}
export async function deleteAccount() {
  const { error } = await cloud.client.rpc('delete_my_account');
  if (error) throw new Error(plError(error));
  await cloud.client.auth.signOut({ scope: 'local' });
}

// ───────── dane ─────────
export async function pull() {
  const { data, error } = await cloud.client.from('progress').select('doc, version, updated_at').eq('user_id', cloud.user.id).maybeSingle();
  if (error) throw error;
  return data ? { doc: data.doc, version: Number(data.version), at: data.updated_at } : { doc: null, version: 0, at: null };
}

async function pushOnce(doc, base) {
  const { data, error } = await cloud.client.rpc('save_progress', { p_doc: doc, p_base: base, p_device: DEVICE });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return { ok: !!row.ok, version: Number(row.version), doc: row.doc };
}

/** Uzgodnienie lokalnego zapisu z chmurą: pobierz → połącz → zapis warunkowy (ponowienie przy konflikcie).
 *  Wydzielone jako czysta funkcja – ten sam algorytm testujemy z serwerem o semantyce save_progress. */
export async function reconcile(local, { pull: pullFn, push: pushFn }, tries = 4) {
  let remote = await pullFn();
  let merged = remote.doc ? mergeProgress(local, remote.doc) : local;
  let base = remote.version;
  for (let i = 0; i < tries; i++) {
    if (remote.doc && sameProgress(merged, remote.doc)) return { merged, version: base, pushed: false };
    const doc = { ...merged, updatedAt: Date.now() };
    const r = await pushFn(doc, base);
    if (r.ok) return { merged: doc, version: r.version, pushed: true };
    // ktoś zapisał w międzyczasie – łączymy z nowszą wersją i próbujemy ponownie
    remote = { doc: r.doc, version: r.version };
    merged = mergeProgress(merged, r.doc);
    base = r.version;
  }
  throw new Error('Nie udało się zapisać – zbyt wiele równoczesnych zmian.');
}

/** Pełny cykl synchronizacji w tle. */
export function syncNow() {
  if (!cloud.client || !cloud.user) return Promise.resolve(false);
  if (inflight) return inflight.then(() => (isDirty() ? syncNow() : true));
  inflight = (async () => {
    if (!navigator.onLine) { setStatus('offline'); return false; }
    setStatus('saving');
    try {
      const local = hooks.getProgress();
      const { merged, version } = await reconcile(local, { pull, push: pushOnce });
      cloud.version = version;
      if (!sameProgress(merged, local)) hooks.setProgress(merged, merged._report || mergeProgress(local, merged)._report);
      markDirty(false);
      cloud.lastSync = Date.now();
      try { localStorage.setItem('bh-last-sync:' + cloud.user.id, String(cloud.lastSync)); } catch {}
      setStatus('synced');
      return true;
    } catch (e) {
      markDirty(true);
      const msg = plError(e);
      setStatus(/połączenia/.test(msg) || !navigator.onLine ? 'offline' : 'error', msg);
      return false;
    } finally { inflight = null; }
  })();
  return inflight;
}

/** Wywoływane po każdym lokalnym zapisie: grupuje zmiany i wysyła po krótkiej przerwie. */
export function changed() {
  if (!cloud.user) return;
  markDirty(true);
  if (cloud.status !== 'offline') setStatus('saving');
  clearTimeout(pushTimer);
  pushTimer = setTimeout(syncNow, PUSH_DELAY);
}

export function startTimers() {
  stopTimers();
  periodicTimer = setInterval(() => { if (isDirty() || document.visibilityState === 'visible') syncNow(); }, PERIODIC);
  try { cloud.lastSync = Number(localStorage.getItem('bh-last-sync:' + cloud.user.id)) || null; } catch {}
}
function stopTimers() { clearTimeout(pushTimer); clearInterval(periodicTimer); }

export const displayName = u => u?.user_metadata?.name || u?.user_metadata?.full_name || (u?.email || '').split('@')[0] || 'Gość';
