// Live mode (free setup): Google sign-in + Firestore on Firebase's free plan, YouTube and
// Google Calendar with your Google sign-in, news from feeds.json (refreshed daily by a GitHub
// Action), Apple Health from your iPhone Shortcut, weather from Open-Meteo.
// Loaded by app.js only when config.js defines SV_CONFIG.firebase.
const G = 'https://www.gstatic.com/firebasejs/10.12.2/';
const GOOGLE_SCOPES = ['https://www.googleapis.com/auth/youtube.readonly', 'https://www.googleapis.com/auth/calendar.readonly'];

export async function start(APP) {
  const { CFG, R, EMPTY, KEYS, addDays, render, resets, alertSheet } = APP;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-firestore.js')]);
  const app = initializeApp(CFG.firebase);
  const auth = A.getAuth(app), db = F.getFirestore(app);
  const provider = new A.GoogleAuthProvider();
  GOOGLE_SCOPES.forEach(s => provider.addScope(s));
  provider.setCustomParameters({ prompt: 'select_account' });

  // Google keeps the YouTube/Calendar token about an hour.
  const googleToken = () => { try { const t = JSON.parse(localStorage.getItem('gtok') || 'null'); return t && t.exp > Date.now() ? t.v : null; } catch (e) { return null; } };
  // Sign-in uses Google's own sign-in window (Google Identity Services). It runs from this page's
  // own address, so Safari's privacy protections don't break it the way the firebaseapp.com
  // hand-off does on iPhone. The Google token it returns also covers YouTube and Calendar.
  const keepToken = r => localStorage.setItem('gtok', JSON.stringify({ v: r.access_token, exp: Date.now() + ((+r.expires_in || 3600) - 120) * 1000 }));
  let tokenClient = null, pending = null;
  (async () => {
    try {
      const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${CFG.firebase.apiKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId: 'google.com', continueUri: location.origin + location.pathname })
      }).then(r => r.json());
      const clientId = new URL(r.authUri).searchParams.get('client_id');
      await new Promise((ok, no) => { if (window.google?.accounts?.oauth2) return ok(); const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId, scope: ['openid', 'email', 'profile', ...GOOGLE_SCOPES].join(' '),
        callback: r => { const p = pending; pending = null; if (!p) return; r.error ? p.no(new Error(r.error_description || r.error)) : p.ok(r); },
        error_callback: e => { const p = pending; pending = null; p && p.no(new Error(e.type === 'popup_closed' ? 'Sign-in window was closed.' : (e.message || e.type))); }
      });
    } catch (e) { tokenClient = null; }
  })();
  // Must be called straight from a tap so Safari allows the window to open.
  const signIn = (prompt = 'select_account') => {
    const webkitOnly = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\/|Edg\//.test(navigator.userAgent);   // Safari, and every browser on iPhone
    if (!tokenClient || !webkitOnly) {   // Chrome and Edge: Firebase's own window works fine there
      return A.signInWithPopup(auth, provider).then(res => { const c = A.GoogleAuthProvider.credentialFromResult(res); if (c?.accessToken) keepToken({ access_token: c.accessToken }); return res.user; });
    }
    const got = new Promise((ok, no) => { pending = { ok, no }; });
    tokenClient.requestAccessToken({ prompt });
    return got.then(async r => { keepToken(r); return (await A.signInWithCredential(auth, A.GoogleAuthProvider.credential(null, r.access_token))).user; });
  };
  const gfetch = url => fetch(url, { headers: { Authorization: 'Bearer ' + googleToken() } }).then(r => r.json());

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

  // News works even before sign-in finishes.
  loadFeeds();
  loadWeather();

  A.onAuthStateChanged(auth, async user => {
    if (!user) {
      APP.gate(`<section class="panel gate" style="margin-top:20px"><div><h2 style="justify-content:center;margin:-16px -18px 16px">Stephone 4.2</h2>
        <p class="mut">Private app. Sign in with your Google account.</p><button class="btn warm" id="signin">Sign in with Google</button></div></section>`);
      document.getElementById('signin').onclick = () => signIn().catch(e => alertSheet(e.message));
      return;
    }
    let S;
    try {
      S = structuredClone(EMPTY);
      const snaps = await Promise.all([...KEYS, 'lastDay', 'lastWeek'].map(k => F.getDoc(F.doc(db, 'users', user.uid, 'data', k))));
      snaps.forEach(s => { if (s.exists()) S[s.id] = s.data().v; });
    } catch (e) {
      APP.gate(`<section class="panel gate" style="margin-top:20px"><div><p>This app is private.</p><button class="btn alt" id="so">Sign out</button></div></section>`);
      document.getElementById('so').onclick = () => A.signOut(auth);
      return;
    }
    APP.S = S;
    const live = {
      googleToken,
      save: (key, v) => F.setDoc(F.doc(db, 'users', user.uid, 'data', key), { v: v === undefined ? APP.S[key] : v }).catch(e => alertSheet('Could not save: ' + e.message)),
      connectGoogle: () => signIn('').then(() => { loadYouTube(); loadCalendar(); }).catch(e => alertSheet(e.message)),
      signOut: () => A.signOut(auth).then(() => location.reload())
    };
    APP.setLive(live);
    resets();
    APP.recordNetWorth();
    render();
    loadYouTube(); loadCalendar(); loadHealth();
  });

  async function loadFeeds() {
    try {
      const url = location.hostname.endsWith('github.io')
        ? 'https://raw.githubusercontent.com/stephendverret/stephone/main/feeds.json'   // always the latest morning refresh
        : './feeds.json';
      const f = await fetch(url + '?d=' + new Date().toISOString().slice(0, 13)).then(r => r.json());
      R.feed = { items: f.items || [], failed: f.failed || [] };
    } catch (e) { R.feed = { items: [], failed: [] }; }
    render();
  }

  async function loadWeather() {
    const w = CFG.weather; if (!w) return;
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${w.lat}&longitude=${w.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&temperature_unit=fahrenheit&timezone=auto&forecast_days=1`).then(r => r.json());
      const c = r.current.weather_code;
      const text = c === 0 ? 'Clear' : c <= 3 ? 'Partly cloudy' : c <= 48 ? 'Foggy' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Storms';
      R.weather = { temp: r.current.temperature_2m, hi: r.daily.temperature_2m_max[0], lo: r.daily.temperature_2m_min[0], text, place: w.label || '', sunrise: r.daily.sunrise[0], sunset: r.daily.sunset[0] };
      render();
    } catch (e) {}
  }

  async function loadYouTube() {
    if (!googleToken()) return;
    try {
      const subs = await gfetch('https://www.googleapis.com/youtube/v3/subscriptions?part=snippet&mine=true&maxResults=50&order=relevance');
      const chans = (subs.items || []).slice(0, CFG.youtubeChannels || 15).map(s => s.snippet.resourceId.channelId);
      const lists = await Promise.all(chans.map(id => gfetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=3&playlistId=UU${id.slice(2)}`)));
      R.videos = lists.flatMap(l => l.items || []).map(i => ({
        title: i.snippet.title, channel: i.snippet.channelTitle, date: i.snippet.publishedAt,
        thumb: i.snippet.thumbnails?.medium?.url, link: 'https://www.youtube.com/watch?v=' + i.snippet.resourceId.videoId
      })).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
      render();
    } catch (e) {}
  }

  async function loadCalendar() {
    if (!googleToken()) return;
    const from = new Date(); from.setHours(0, 0, 0, 0);
    const to = new Date(from); to.setDate(to.getDate() + 15);
    try {
      // Every calendar you have checked in Google Calendar, including subscribed iCloud calendars.
      const list = await gfetch('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader');
      const cals = (list.items || []).filter(c => c.selected !== false && !/#holiday|#contacts|#weather/.test(c.id)).map(c => c.id);
      const results = await Promise.all((cals.length ? cals : ['primary']).map(id =>
        gfetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(id)}/events?singleEvents=true&orderBy=startTime&maxResults=100&timeMin=${from.toISOString()}&timeMax=${to.toISOString()}`).catch(() => ({}))));
      const seen = new Set();
      R.events = results.flatMap(r => r.items || []).map(e => ({ title: e.summary || '(busy)', start: e.start.dateTime || e.start.date + 'T00:00:00', where: e.location || '' }))
        .filter(e => { const k = e.title + e.start; if (seen.has(k)) return false; seen.add(k); return true; })
        .sort((a, b) => a.start.localeCompare(b.start));
      render();
    } catch (e) {}
  }

  // Apple Health numbers your iPhone Shortcut writes to healthInbox/{YYYY-MM-DD}.
  async function loadHealth() {
    try {
      const q = F.query(F.collection(db, 'healthInbox'), F.where(F.documentId(), '>=', addDays(-13)));
      const snap = await F.getDocs(q);
      const num = v => (v === '' || v == null || isNaN(+v)) ? null : Math.round(+v * 10) / 10;
      R.health = snap.docs.map(d => { const x = d.data();
        let wk = x.workouts; if (typeof wk === 'string') wk = wk.split(/\n|,/).map(t => t.trim()).filter(Boolean).map(t => ({ type: t }));
        return { date: d.id, steps: num(x.steps), sleep: num(x.sleep), active: num(x.active), rhr: num(x.rhr), workouts: Array.isArray(wk) ? wk : [] };
      }).sort((a, b) => a.date.localeCompare(b.date));
      // Reminders and recently played music come from the most recent Shortcut run (today or yesterday).
      const latest = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(d => d.id >= addDays(-1)).sort((a, b) => b.id.localeCompare(a.id))[0];
      const list = v => (Array.isArray(v) ? v : String(v || '').split(/\n|;/)).map(t => String(t).trim()).filter(Boolean);
      R.reminders = latest ? list(latest.reminders) : [];
      R.recentMusic = latest ? [...new Set(list(latest.music))] : [];
      APP.syncWorkoutsFromHealth();
      render();
    } catch (e) {}
  }
}
