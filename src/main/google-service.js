const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { app, dialog, safeStorage } = require('electron');
const { authorizeOAuth } = require('./oauth-service');
const { listContacts, saveContact } = require('./message-store');

const filename = () => path.join(app.getPath('userData'), 'google-integration.json');
const calendarBase = 'https://www.googleapis.com/calendar/v3';
const peopleBase = 'https://people.googleapis.com/v1';

function readConnection() {
  try { return JSON.parse(fs.readFileSync(filename(), 'utf8')); }
  catch { return {}; }
}
function writeConnection(connection) {
  const temporary = filename() + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(connection, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(temporary, filename());
}
async function encrypt(value) {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) throw new Error('Le chiffrement Windows est indisponible.');
  return (await safeStorage.encryptStringAsync(value)).toString('base64');
}
async function decrypt(value) {
  return (await safeStorage.decryptStringAsync(Buffer.from(value, 'base64'))).result;
}
function googleState() {
  const connection = readConnection();
  const connected = Boolean(connection.refreshToken);
  // Les anciennes connexions demandaient systématiquement les deux services.
  return { connected, clientId: connection.clientId || '', email: connection.email || '',
    calendar: connected && connection.calendar !== false, contacts: connected && connection.contacts !== false };
}
function readGoogleClient(file) {
  let installed;
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > 65536 || path.extname(file).toLowerCase() !== '.json') throw new Error();
    installed = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')).installed;
  } catch { throw new Error('Fichier illisible. Choisissez le fichier JSON téléchargé depuis Google Cloud.'); }
  if (typeof installed?.client_id !== 'string' || !/^[\w-]+\.apps\.googleusercontent\.com$/.test(installed.client_id) ||
      typeof installed.client_secret !== 'string' || !installed.client_secret.trim()) {
    throw new Error('Choisissez le fichier JSON d’un client OAuth Google de type « Application de bureau » avec son secret.');
  }
  return { clientId: installed.client_id, clientSecret: installed.client_secret.trim() };
}
let connecting = false;
let contactsSyncing = false;
async function googleConnect(values, owner) {
  if (connecting || contactsSyncing) throw new Error('Une opération Google est déjà en cours.');
  connecting = true;
  try {
    const previous = readConnection();
    const calendar = values?.calendar !== false;
    const contacts = values?.contacts !== false;
    if (!calendar && !contacts) throw new Error('Choisissez au moins un service Google.');
    let clientId = String(values?.clientId || '').trim();
    let clientSecret = String(values?.clientSecret || '').trim();
    if (values?.importFile === true) {
      const result = await dialog.showOpenDialog(owner, {
        title: 'Choisir le fichier du client Google de bureau', properties: ['openFile'],
        filters: [{ name: 'Client OAuth Google', extensions: ['json'] }]
      });
      if (result.canceled) return null;
      ({ clientId, clientSecret } = readGoogleClient(result.filePaths[0]));
    } else if (values?.reuse === true && previous.clientSecret) {
      clientId = previous.clientId;
      clientSecret = await decrypt(previous.clientSecret);
    }
    if (!clientId || !clientSecret) throw new Error('Renseignez l’identifiant et le secret du client OAuth de bureau Google.');
    const tokens = await authorizeOAuth({ provider: 'google', clientId, clientSecret, calendar, contacts,
      email: values?.reuse === true ? previous.email : '' }, 'workspace');
    const profile = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { authorization: `Bearer ${tokens.accessToken}` }, signal: AbortSignal.timeout(30000)
    });
    if (!profile.ok) throw new Error('Impossible de vérifier le compte Google.');
    const identity = await profile.json();
    if (!identity.email) throw new Error('Le compte Google n’a pas retourné son adresse.');
    writeConnection({
      clientId, calendar, contacts, email: identity.email, clientSecret: await encrypt(clientSecret),
      refreshToken: await encrypt(tokens.refreshToken), accessToken: await encrypt(tokens.accessToken),
      expiresAt: tokens.expiresAt,
      contactLinks: previous.email === identity.email ? previous.contactLinks || {} : {}
    });
    return googleState();
  } finally { connecting = false; }
}
function googleDisconnect() {
  if (connecting || contactsSyncing) throw new Error('Une opération Google est déjà en cours.');
  if (fs.existsSync(filename())) fs.unlinkSync(filename());
  return googleState();
}
let refreshInProgress;
async function accessToken() {
  const connection = readConnection();
  if (!connection.refreshToken) throw new Error('Connectez votre compte Google dans les paramètres.');
  if (connection.accessToken && Number(connection.expiresAt) > Date.now() + 60000) return decrypt(connection.accessToken);
  if (!refreshInProgress) {
    refreshInProgress = (async () => {
      const body = new URLSearchParams({
        client_id: connection.clientId, client_secret: await decrypt(connection.clientSecret),
        refresh_token: await decrypt(connection.refreshToken), grant_type: 'refresh_token'
      });
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body, signal: AbortSignal.timeout(30000)
      });
      const data = await response.json();
      if (!response.ok || !data.access_token) throw new Error('La connexion Google doit être renouvelée.');
      const current = readConnection();
      if (current.refreshToken !== connection.refreshToken) throw new Error('Le compte Google a changé.');
      current.accessToken = await encrypt(data.access_token);
      current.expiresAt = Date.now() + Number(data.expires_in || 3600) * 1000;
      if (data.refresh_token) current.refreshToken = await encrypt(data.refresh_token);
      writeConnection(current);
      return data.access_token;
    })().finally(() => { refreshInProgress = null; });
  }
  return refreshInProgress;
}
async function googleRequest(url, method = 'GET', body) {
  const response = await fetch(url, {
    method, headers: { authorization: `Bearer ${await accessToken()}`, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body), redirect: 'error', signal: AbortSignal.timeout(30000)
  });
  if (response.status === 403) {
    const contacts = new URL(url).hostname === 'people.googleapis.com';
    const api = contacts ? 'People API' : 'Google Calendar API';
    const service = contacts ? 'Google Contacts' : 'Google Agenda';
    const payload = await response.json().catch(() => null);
    // Ne jamais transmettre le contenu brut de la réponse Google au renderer.
    const reasons = [payload?.error?.details, payload?.error?.errors]
      .filter(Array.isArray).flat().map(item => item?.reason);
    if (reasons.includes('SERVICE_DISABLED') || reasons.includes('accessNotConfigured')) {
      throw new Error(`${api} est désactivée (403). Activez-la dans le projet Google Cloud du client OAuth, puis réessayez dans quelques minutes.`);
    }
    if (reasons.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT') || reasons.includes('insufficientPermissions')) {
      throw new Error(`Autorisation insuffisante (403). Renouvelez la connexion Google en cochant ${service} et acceptez les accès demandés.`);
    }
    if (reasons.includes('rateLimitExceeded') || reasons.includes('userRateLimitExceeded') || reasons.includes('quotaExceeded')) {
      throw new Error(`Limite de requêtes atteinte pour ${api} (403). Réessayez plus tard.`);
    }
    throw new Error(`Accès refusé à ${service} (403). Vérifiez que ${api} est activée dans le bon projet et que votre compte autorise cet accès.`);
  }
  if (response.status === 401) throw new Error('Autorisation Google invalide (401). Renouvelez la connexion Google.');
  if (!response.ok) throw new Error(`Google a refusé la requête (${response.status}). Vérifiez les autorisations et la configuration des API.`);
  return response.status === 204 ? {} : response.json();
}
async function allPages(url, property) {
  const results = [];
  let token = '';
  do {
    const page = new URL(url);
    if (token) page.searchParams.set('pageToken', token);
    const response = await googleRequest(page.href);
    results.push(...(response[property] || []));
    token = response.nextPageToken || '';
  } while (token);
  return results;
}
async function listCalendars() {
  const items = await allPages(`${calendarBase}/users/me/calendarList?maxResults=250`, 'items');
  return items.map(item => ({ id: item.id, name: item.summaryOverride || item.summary || item.id, writable: ['owner', 'writer'].includes(item.accessRole), primary: Boolean(item.primary) }));
}
async function listCalendarEvents(calendarId, from, to) {
  const start = new Date(from);
  const end = new Date(to);
  if (!calendarId || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start >= end) throw new Error('Période de calendrier invalide.');
  const query = new URLSearchParams({ timeMin: start.toISOString(), timeMax: end.toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '250' });
  const events = await allPages(`${calendarBase}/calendars/${encodeURIComponent(calendarId)}/events?${query}`, 'items');
  return events.map(event => ({ id: event.id, title: event.summary || '(Sans titre)', start: event.start?.dateTime || event.start?.date,
    end: event.end?.dateTime || event.end?.date, messageId: event.extendedProperties?.private?.monmailMessageId || '' }));
}
async function createCalendarEvent(values) {
  const start = new Date(values?.start);
  const end = new Date(values?.end);
  const title = String(values?.title || '').trim().slice(0, 500);
  const reminder = Number(values?.reminder);
  if (!title || !values.calendarId || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start >= end ||
      !Number.isInteger(reminder) || reminder < 0 || reminder > 40320) throw new Error('Renseignez le titre, la date et la durée du rendez-vous.');
  const body = { summary: title, start: { dateTime: start.toISOString() }, end: { dateTime: end.toISOString() },
    description: String(values.description || '').slice(0, 4000), reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: reminder }] } };
  if (values.messageId) body.extendedProperties = { private: { monmailMessageId: String(values.messageId).slice(0, 1000) } };
  const result = await googleRequest(`${calendarBase}/calendars/${encodeURIComponent(values.calendarId)}/events`, 'POST', body);
  return { id: result.id, title: result.summary || title };
}

function localContact(person, address) {
  return { name: String(person.names?.[0]?.displayName || address).slice(0, 120), email: String(address).slice(0, 254),
    phone: String(person.phoneNumbers?.[0]?.value || '').slice(0, 80),
    company: String(person.organizations?.[0]?.name || '').slice(0, 120), notes: String(person.biographies?.[0]?.value || '').slice(0, 4000) };
}
function contactFingerprint(contact) {
  return createHash('sha256').update(JSON.stringify([contact.name, contact.email, contact.phone, contact.company, contact.notes])).digest('hex');
}
const contactFieldMap = { name: 'names', email: 'emailAddresses', phone: 'phoneNumbers', company: 'organizations', notes: 'biographies' };
function contactFieldHashes(contact) {
  return Object.fromEntries(Object.keys(contactFieldMap).map(field => [field, createHash('sha256').update(String(contact[field] || '')).digest('hex')]));
}
function contactBody(contact) {
  return { names: [{ givenName: contact.name }], emailAddresses: [{ value: contact.email }],
    phoneNumbers: contact.phone ? [{ value: contact.phone }] : [],
    organizations: contact.company ? [{ name: contact.company }] : [],
    biographies: contact.notes ? [{ value: contact.notes, contentType: 'TEXT_PLAIN' }] : [] };
}
async function syncGoogleContacts(upload = false) {
  if (contactsSyncing || connecting) throw new Error('Une opération Google est déjà en cours.');
  contactsSyncing = true;
  try {
    const people = await allPages(`${peopleBase}/people/me/connections?personFields=names,emailAddresses,phoneNumbers,organizations,biographies,metadata&pageSize=1000&sources=READ_SOURCE_TYPE_CONTACT`, 'connections');
    const connection = readConnection();
    const links = connection.contactLinks || {};
    const byEmail = new Map(listContacts().map(contact => [contact.email.toLowerCase(), contact]));
    const remoteEmails = new Set();
    const conflictsList = [];
    let imported = 0, uploaded = 0, updated = 0, conflicts = 0;
    function saveLink(contact, person) {
      const current = readConnection();
      if (current.email !== connection.email || !current.refreshToken) throw new Error('Le compte Google a changé.');
      current.contactLinks = { ...(current.contactLinks || {}), [contact.id]: { resource: person.resourceName, local: contactFingerprint(contact), localFields: contactFieldHashes(contact), remote: contactFingerprint(localContact(person, contact.email)) } };
      writeConnection(current);
    }
    for (const person of people) {
      for (const address of person.emailAddresses || []) {
        const email = String(address.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
        const key = email.toLowerCase();
        remoteEmails.add(key);
        const remote = localContact(person, email);
        let contact = byEmail.get(key);
        if (!contact && person.emailAddresses.length === 1) {
          contact = [...byEmail.values()].find(item => links[item.id]?.resource === person.resourceName);
        }
        if (!contact) {
          contact = saveContact(remote);
          byEmail.set(key, contact);
          imported++;
          saveLink(contact, person);
          continue;
        }
        const link = links[contact.id];
        if (link?.resource === person.resourceName) {
          const localChanged = contactFingerprint(contact) !== link.local;
          const remoteChanged = contactFingerprint(remote) !== link.remote;
          if (localChanged && remoteChanged) { conflicts++; conflictsList.push(contact.email); continue; }
          if (remoteChanged) {
            const previousEmail = contact.email.toLowerCase();
            contact = saveContact({ ...remote, id: contact.id });
            byEmail.delete(previousEmail);
            updated++;
          }
          else if (localChanged) {
            if (!upload) continue;
            if (person.emailAddresses.length !== 1) { conflicts++; conflictsList.push(contact.email); continue; }
            const fields = contactFieldHashes(contact);
            const edited = Object.keys(contactFieldMap).filter(field => fields[field] !== link.localFields?.[field]);
            const apiFields = edited.map(field => contactFieldMap[field]);
            const desired = contactBody(contact);
            const body = { metadata: person.metadata };
            for (const field of apiFields) {
              const value = desired[field];
              // Conserver les autres numéros, sociétés et notes du carnet Google.
              const remaining = ['phoneNumbers', 'organizations', 'biographies'].includes(field)
                ? (person[field] || []).slice(1).map(({ metadata, ...item }) => item)
                : [];
              body[field] = [...value, ...remaining];
            }
            const changed = await googleRequest(`${peopleBase}/${person.resourceName}:updateContact?updatePersonFields=${apiFields.join(',')}&personFields=names,emailAddresses,phoneNumbers,organizations,biographies,metadata`, 'PATCH', body);
            uploaded++;
            remoteEmails.add(contact.email.toLowerCase());
            saveLink(contact, changed);
            continue;
          }
        } else {
          // Lors du premier rapprochement, conserver les champs déjà renseignés localement.
          const merged = { ...contact };
          for (const field of ['name', 'phone', 'company', 'notes']) if (!merged[field]) merged[field] = remote[field];
          if (contactFingerprint(merged) !== contactFingerprint(contact)) { contact = saveContact(merged); updated++; }
        }
        byEmail.set(key, contact);
        saveLink(contact, person);
      }
    }
    if (upload) for (const contact of byEmail.values()) {
      if (remoteEmails.has(contact.email.toLowerCase()) || links[contact.id]) continue;
      const created = await googleRequest(`${peopleBase}/people:createContact?personFields=names,emailAddresses,phoneNumbers,organizations,biographies,metadata`, 'POST', contactBody(contact));
      saveLink(contact, created);
      uploaded++;
    }
    return { imported, uploaded, updated, conflicts, conflictsList };
  } finally { contactsSyncing = false; }
}

module.exports = { googleState, googleConnect, googleDisconnect, readGoogleClient, listCalendars, listCalendarEvents, createCalendarEvent, syncGoogleContacts };
