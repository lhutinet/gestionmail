const fs = require('node:fs');
const path = require('node:path');
const { app, safeStorage } = require('electron');

function languageEndpoint(value, defaultValue) {
  const url = new URL(String(value || defaultValue));
  if (url.username || url.password || url.search || url.hash ||
      (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))) {
    throw new Error('Utilisez une adresse HTTPS ou un service local HTTP.');
  }
  return url.href;
}

async function requestLanguageService(url, body, contentType) {
  const response = await fetch(url, {
    method: 'POST', headers: { 'content-type': contentType }, body,
    redirect: 'error', signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`Le service de langue a répondu avec le code ${response.status}.`);
  return response.json();
}

async function checkGrammar(text, endpoint) {
  if (typeof text !== 'string' || !text.trim() || Buffer.byteLength(text) > 20000) throw new Error('Le texte doit contenir entre 1 et 20 000 octets.');
  const url = languageEndpoint(endpoint, 'https://api.languagetool.org/v2/check');
  const data = await requestLanguageService(url, new URLSearchParams({ text, language: 'fr' }), 'application/x-www-form-urlencoded');
  if (!Array.isArray(data.matches)) throw new Error('Réponse de correction invalide.');
  return data.matches.filter(match => Number.isInteger(match.offset) && Number.isInteger(match.length) &&
    match.offset >= 0 && match.length >= 0 && match.offset + match.length <= text.length)
    .map(match => ({ offset: match.offset, length: match.length, message: String(match.message || ''),
      replacements: (match.replacements || []).slice(0, 8).map(item => String(item.value || '')) }));
}

async function translateText(text, target, endpoint) {
  if (typeof text !== 'string' || !text.trim() || text.length > 20000) throw new Error('Le texte doit contenir entre 1 et 20 000 caractères.');
  if (!['fr', 'en', 'de', 'es', 'it', 'pt', 'nl'].includes(target)) throw new Error('Langue de traduction invalide.');
  const url = languageEndpoint(endpoint, 'http://127.0.0.1:5000/translate');
  const key = await translationKey(url);
  const data = await requestLanguageService(url, JSON.stringify({ q: text, source: 'auto', target, format: 'text', ...(key ? { api_key: key } : {}) }), 'application/json');
  if (typeof data.translatedText !== 'string') throw new Error('Réponse de traduction invalide.');
  return data.translatedText;
}

function languageKeyPath() { return path.join(app.getPath('userData'), 'language-key.json'); }
async function saveTranslationKey(value, endpoint) {
  const key = String(value || '').trim();
  if (!key) {
    if (fs.existsSync(languageKeyPath())) fs.unlinkSync(languageKeyPath());
    return;
  }
  if (!(await safeStorage.isAsyncEncryptionAvailable())) throw new Error('Le chiffrement Windows est indisponible.');
  const encrypted = (await safeStorage.encryptStringAsync(key)).toString('base64');
  const temporary = languageKeyPath() + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify({ encrypted, endpoint: languageEndpoint(endpoint, 'http://127.0.0.1:5000/translate') }), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(temporary, languageKeyPath());
}

async function translationKey(endpoint) {
  if (!fs.existsSync(languageKeyPath())) return '';
  const data = JSON.parse(fs.readFileSync(languageKeyPath(), 'utf8'));
  if (data.endpoint !== endpoint) return '';
  return (await safeStorage.decryptStringAsync(Buffer.from(data.encrypted, 'base64'))).result;
}

module.exports = { checkGrammar, languageEndpoint, saveTranslationKey, translateText };
