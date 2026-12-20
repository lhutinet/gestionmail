const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { app } = require('electron');

function storePath() {
  return path.join(app.getPath('userData'), 'composer.json');
}

function readStore() {
  try {
    const value = JSON.parse(fs.readFileSync(storePath(), 'utf8'));
    return { signatures: value.signatures || {}, templates: Array.isArray(value.templates) ? value.templates : [] };
  } catch {
    return { signatures: {}, templates: [] };
  }
}

function writeStore(value) {
  fs.mkdirSync(path.dirname(storePath()), { recursive: true });
  const temporaryPath = `${storePath()}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(temporaryPath, storePath());
}

function getComposerData(accountId) {
  const store = readStore();
  const collection = signatureCollection(store, accountId);
  return { signature: collection.items.find(item => item.id === collection.defaultId)?.html || '', signatures: collection.items, defaultSignatureId: collection.defaultId, templates: store.templates };
}

function signatureCollection(store, accountId) {
  const saved = store.signatures[String(accountId || '')];
  if (saved && Array.isArray(saved.items)) return saved;
  return typeof saved === 'string' && saved
    ? { defaultId: 'legacy', items: [{ id: 'legacy', name: 'Signature principale', html: saved }] }
    : { defaultId: '', items: [] };
}

function saveSignature(accountId, value) {
  const id = String(accountId || '').trim();
  if (!id) throw new Error('Sélectionnez un compte.');
  const store = readStore();
  const collection = signatureCollection(store, id);
  const candidate = typeof value === 'string' ? { id: collection.defaultId, name: 'Signature principale', html: value, isDefault: true } : value;
  const name = String(candidate?.name || '').trim().slice(0, 120);
  if (!name) throw new Error('Donnez un nom à la signature.');
  const identity = String(candidate.id || randomUUID());
  const item = { id: identity, name, html: String(candidate.html || '').slice(0, 20000) };
  const index = collection.items.findIndex(signature => signature.id === identity);
  if (index >= 0) collection.items[index] = item;
  else collection.items.push(item);
  if (candidate.isDefault) collection.defaultId = identity;
  else if (candidate.isDefault === false && collection.defaultId === identity) collection.defaultId = '';
  store.signatures[id] = collection;
  writeStore(store);
  return { saved: true, ...getComposerData(id) };
}

function deleteSignature(accountId, signatureId) {
  const store = readStore();
  const collection = signatureCollection(store, accountId);
  collection.items = collection.items.filter(item => item.id !== signatureId);
  if (collection.defaultId === signatureId) collection.defaultId = '';
  store.signatures[String(accountId)] = collection;
  writeStore(store);
  return getComposerData(accountId);
}

function saveTemplate(template) {
  const store = readStore();
  const name = String(template?.name || '').trim();
  if (!name) throw new Error('Le nom du modèle est obligatoire.');
  const id = String(template?.id || '').trim() || randomUUID();
  const value = { id, name: name.slice(0, 120), subject: String(template?.subject || '').slice(0, 500), htmlBody: String(template?.htmlBody || '').slice(0, 100000) };
  const index = store.templates.findIndex((item) => item.id === id);
  if (index >= 0) store.templates[index] = value;
  else store.templates.push(value);
  writeStore(store);
  return value;
}

function deleteTemplate(templateId) {
  const store = readStore();
  const before = store.templates.length;
  store.templates = store.templates.filter((item) => item.id !== String(templateId || ''));
  writeStore(store);
  return { deleted: store.templates.length < before };
}

module.exports = { deleteSignature, deleteTemplate, getComposerData, saveSignature, saveTemplate };
