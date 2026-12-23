// PourCLT - Cloudflare Pages advanced-mode worker. POST /api/lead stores inquiries in the LEADS KV binding.
const MAX = { formType: 30, name: 80, email: 120, phone: 20, eventDate: 10, guests: 6, eventType: 60, town: 40, vibe: 40, venue: 120, role: 40, placement: 60, topic: 60, notes: 1500, page: 120, founding5: 5 };
const KINDS = ['private-event', 'advertise', 'contact', 'newsletter', 'venue_claim'];
const BOT_UA = /bot|crawl|spider|slurp|bingpreview|headless|curl|wget|python-requests|facebookexternalhit|preview/i;
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);

async function lead(request, env) {
  const origin = request.headers.get('Origin');
  if (origin) { try { if (new URL(origin).host !== new URL(request.url).host) return json({ ok: false, error: 'bad_origin' }, 403); } catch (e) { return json({ ok: false, error: 'bad_origin' }, 403); } }
  let body = {};
  const txt = await request.text();
  if (txt.trim()) { try { body = JSON.parse(txt); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); } }
  if (!body || typeof body !== 'object') body = {};
  if (body.website) return json({ ok: true }); // honeypot
  if (!body.formType && body.form_type) body.formType = body.form_type;
  const L = {};
  for (const k of Object.keys(MAX)) L[k] = clean(body[k], MAX[k]);
  L.phone = L.phone.replace(/\D/g, ''); if (L.phone.length === 11 && L.phone[0] === '1') L.phone = L.phone.slice(1);
  const errors = [];
  if (!KINDS.includes(L.formType)) errors.push('formType');
  if (L.formType !== 'newsletter' && L.name.length < 2) errors.push('name');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(L.email)) errors.push('email');
  if (L.phone && L.phone.length !== 10) errors.push('phone');
  if (L.formType === 'venue_claim' && (!L.venue || !L.town)) errors.push('venue');
  if (L.founding5) L.founding5 = /^(yes|on|true|1)$/i.test(L.founding5) ? 'yes' : '';
  if (L.eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(L.eventDate)) errors.push('eventDate');
  if (L.guests && !/^\d{1,4}$/.test(L.guests)) errors.push('guests');
  if ((L.formType === 'advertise' || L.formType === 'contact') && !L.venue && L.formType === 'advertise') errors.push('venue');
  if (body.consent !== true) errors.push('consent');
  if (L.formType === 'newsletter' && BOT_UA.test(request.headers.get('User-Agent') || '')) return json({ ok: true });
  if (errors.length) return json({ ok: false, error: 'invalid', fields: errors }, 422);
  for (const k of Object.keys(L)) if (!L[k]) delete L[k];
  L.receivedAt = new Date().toISOString();
  L.ip = request.headers.get('CF-Connecting-IP') || '';
  L.consent = 'Agreed on form to be contacted by email, phone or text about this request';
  if (!env.LEADS) return json({ ok: false, error: 'storage_unavailable' }, 500);
  if (L.formType === 'newsletter') {
    L.consent = 'Agreed on form to receive the Thursday Weekend Pour List by email';
    await env.LEADS.put('newsletter:' + L.email.toLowerCase(), JSON.stringify(L));
    return json({ ok: true });
  }
  const key = 'lead:' + L.formType + ':' + L.receivedAt + ':' + crypto.randomUUID().slice(0, 8);
  await env.LEADS.put(key, JSON.stringify(L));
  return json({ ok: true });
}

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const ACTIONS = ['website', 'directions', 'featured', 'cta'];
function monthKey() { // YYYY-MM in US Eastern time
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
  return p.find(x => x.type === 'year').value + '-' + p.find(x => x.type === 'month').value;
}
async function click(request, env) {
  if (BOT_UA.test(request.headers.get('User-Agent') || '')) return new Response(null, { status: 204 });
  let body = {};
  try { body = JSON.parse(await request.text() || '{}'); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: 'empty' }, 422);
  const venue = clean(body.venue, 80).toLowerCase();
  const action = clean(body.action, 20).toLowerCase();
  if (!SLUG.test(venue) || !ACTIONS.includes(action)) return json({ ok: false, error: 'invalid' }, 422);
  if (!env.LEADS) return json({ ok: false, error: 'storage_unavailable' }, 500);
  const key = 'click:' + monthKey() + ':' + venue + ':' + action;
  const cur = parseInt((await env.LEADS.get(key)) || '0', 10) || 0;
  await env.LEADS.put(key, String(cur + 1), { metadata: { updatedAt: new Date().toISOString() } });
  return new Response(null, { status: 204 });
}

async function go(request, env, url) {
  const slug = decodeURIComponent(url.pathname.slice(4)).replace(/\/+$/, '').toLowerCase();
  const dest = 'https://pourclt.com/#weekend-pour-list';
  const redirect = () => new Response(null, { status: 302, headers: { Location: dest, 'Cache-Control': 'no-store' } });
  if (!SLUG.test(slug) || !env.LEADS) return redirect();
  if (BOT_UA.test(request.headers.get('User-Agent') || '') || request.method === 'HEAD') return redirect();
  try {
    const key = 'qr:' + monthKey() + ':' + slug;
    const cur = parseInt((await env.LEADS.get(key)) || '0', 10) || 0;
    await env.LEADS.put(key, String(cur + 1), { metadata: { updatedAt: new Date().toISOString() } });
  } catch (e) { /* never block the redirect */ }
  return redirect();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/lead') {
      if (request.method === 'POST') return lead(request, env);
      return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'POST' });
    }
    if (url.pathname === '/api/click') {
      if (request.method === 'POST') return click(request, env);
      return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'POST' });
    }
    if (url.pathname.startsWith('/go/') && (request.method === 'GET' || request.method === 'HEAD')) return go(request, env, url);
    return env.ASSETS.fetch(request);
  }
};
