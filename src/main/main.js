const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { pathToFileURL } = require('node:url');
const { performance } = require('node:perf_hooks');
const { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, Notification, shell, Tray } = require('electron');
const { simpleParser } = require('mailparser');
const { autoUpdater } = require('electron-updater');
const { deleteAccount, getAccountWithPassword, listAccounts, saveAccount, validateAccount } = require('./account-store');
const {
  changeDataDirectory, checkpointDatabase, copyMessageToLocal, copyStoredFolderToLocal, copyStoredFolderTreeToLocal, countUnreadMessages, createLocalFolder, deleteAccountFolderMessages, deleteAccountMessages, deleteContact, deleteContactGroup, deleteLocalFolder, deleteLocalFolderTree, deleteMailRule, duplicateLocalFolderTree,
  getAttachment, getLocalFolderPath, getMessage, getMessageReference, getTransferMessage, getReplyAddressSource, listContactGroups, listContacts, listLocalFolders,
  deleteDraft, getDraft, isMailRuleApplied, listDrafts, listMailRules, listMessages, listRuleCandidateMessages, listUnindexedEmlFiles, markMailRuleApplied, mergeDuplicateContacts, moveLocalFolder, registerLocalEmlFile, removeLocalMessage, renameAccountFolderMessages, renameLocalFolder, saveContact, saveContactGroup, saveDraft, saveMailRule, searchMessages, setLocalFolderColor, setMessageRead, storeMessage, storeSentMessage
} = require('./message-store');
const { getSettings, getFolderColorPreset, saveSettings } = require('./settings-store');
const { deleteTodo, listTodos, saveTodo } = require('./todo-store');
const {
  canAdministerIdeas,
  configureIdeasAdminPassword,
  createIdea,
  deleteIdea,
  ideasAdminState,
  listIdeas,
  loginIdeasAdmin,
  logoutIdeasAdmin,
  updateIdea
} = require('./idea-service');
const { deleteSignature, deleteTemplate, getComposerData, saveSignature, saveTemplate } = require('./composer-store');
const { applyPendingRestore, createBackup, scheduleRestore } = require('./backup-store');
const { authorizeOAuth } = require('./oauth-service');
const { checkGrammar, saveTranslationKey, translateText } = require('./language-service');
const { googleState, googleConnect, googleDisconnect, readGoogleClient, listCalendars, listCalendarEvents, createCalendarEvent, syncGoogleContacts } = require('./google-service');
const {
  openRemoteAppender, applyRemoteMessageBatch, copyRemoteMessage, createRemoteFolder, deleteRemoteFolder, deleteRemoteMessage, emptyRemoteTrash, listFolders, moveRemoteMessage, renameRemoteFolder, sendMessage, setRemoteReadState,
  syncAccount, testConfiguration
} = require('./mail-service');
const isSmokeTest = process.argv.includes('--smoke-test');
const startupStartedAt = performance.now();
const startupMetrics = { processStartedAt: new Date().toISOString(), windowReadyMs: null, localScanMs: null, localScanFiles: 0 };
let mainWindow = null;
let transferInProgress = false;
let tray = null;
let isQuitting = false;
const messageWindows = new Map();
const trashUndoRequests = new Map();
const trashUndoDuration = 15000;
const folderCopyJobs = new Map();
let localScanPromise = null;
let updateAvailable = false;
let updateDownloaded = false;
let updateInstallStarted = false;

function settingsForRenderer(settings = getSettings()) {
  const filename = /^background\.(?:png|jpe?g|webp|gif)$/i.test(String(settings.backgroundImage || ''))
    ? path.basename(settings.backgroundImage)
    : '';
  const backgroundPath = filename ? path.join(app.getPath('userData'), 'appearance', filename) : '';
  return {
    ...settings,
    folderColorPreset: getFolderColorPreset(),
    backgroundImageUrl: backgroundPath && fs.existsSync(backgroundPath) ? pathToFileURL(backgroundPath).href : ''
  };
}

if (process.platform === 'win32') app.setAppUserModelId('fr.gestionmail.desktop');

function csvCell(value) {
  return `"${String(value || '').replaceAll('"', '""')}"`;
}

function safeAttachmentFilename(filename) {
  return String(path.basename(filename || 'piece-jointe'))
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/[. ]+$/g, '') || 'piece-jointe';
}

function attachmentDownloadPath(filename) {
  return path.join(app.getPath('downloads'), safeAttachmentFilename(filename));
}

function contactGroupsByContact(groups) {
  const memberships = new Map();
  for (const group of groups) {
    for (const member of group.members || []) {
      if (!memberships.has(member.id)) memberships.set(member.id, []);
      memberships.get(member.id).push(group.name);
    }
  }
  return memberships;
}

function contactsToCsv(contacts, groups = []) {
  const memberships = contactGroupsByContact(groups);
  const rows = [['Nom', 'E-mail', 'Téléphone', 'Société', 'Notes', 'Groupes']];
  for (const contact of contacts) rows.push([
    contact.name, contact.email, contact.phone, contact.company, contact.notes,
    (memberships.get(contact.id) || []).join(' | ')
  ]);
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(';')).join('\r\n')}\r\n`;
}

function contactsToVcard(contacts, groups = []) {
  const clean = (value) => String(value || '').replaceAll('\\', '\\\\').replaceAll('\n', '\\n').replaceAll(';', '\\;').replaceAll(',', '\\,');
  const memberships = contactGroupsByContact(groups);
  return contacts.map((contact) => [
    'BEGIN:VCARD', 'VERSION:3.0', `FN:${clean(contact.name)}`, `EMAIL:${clean(contact.email)}`,
    contact.phone ? `TEL:${clean(contact.phone)}` : '', contact.company ? `ORG:${clean(contact.company)}` : '',
    contact.notes ? `NOTE:${clean(contact.notes)}` : '',
    memberships.get(contact.id)?.length ? `CATEGORIES:${memberships.get(contact.id).map(clean).join(',')}` : '',
    'END:VCARD'
  ].filter(Boolean).join('\r\n')).join('\r\n');
}

function parseCsvLine(line, separator) {
  const values = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && quoted && line[index + 1] === '"') { value += '"'; index += 1; }
    else if (character === '"') quoted = !quoted;
    else if (character === separator && !quoted) { values.push(value.trim()); value = ''; }
    else value += character;
  }
  values.push(value.trim());
  return values;
}

function parseCsvRecords(content) {
  const records = [];
  let start = 0;
  let quoted = false;
  for (let index = 0; index < content.length; index += 1) {
    if (content[index] === '"') {
      if (quoted && content[index + 1] === '"') index += 1;
      else quoted = !quoted;
    } else if (content[index] === '\n' && !quoted) {
      const record = content.slice(start, index).replace(/\r$/, '');
      if (record.trim()) records.push(record);
      start = index + 1;
    }
  }
  const last = content.slice(start).replace(/\r$/, '');
  if (last.trim()) records.push(last);
  return records;
}

function parseContactFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  if (/\.vcf$/i.test(filePath) || /BEGIN:VCARD/i.test(content)) {
    return [...content.matchAll(/BEGIN:VCARD([\s\S]*?)END:VCARD/gi)].map((match) => {
      const fields = {};
      for (const line of match[1].replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
        const separator = line.indexOf(':');
        if (separator < 0) continue;
        const key = line.slice(0, separator).split(';')[0].toUpperCase();
        const rawValue = line.slice(separator + 1);
        const decode = (value) => value.replace(/\\n/gi, '\n').replace(/\\([\\;,])/g, '$1');
        fields[key] = key === 'CATEGORIES'
          ? rawValue.split(/(?<!\\),/).map(decode)
          : decode(rawValue);
      }
      return {
        name: fields.FN || fields.N || fields.EMAIL, email: fields.EMAIL, phone: fields.TEL || '',
        company: fields.ORG || '', notes: fields.NOTE || '',
        groups: (Array.isArray(fields.CATEGORIES) ? fields.CATEGORIES : []).map((name) => name.trim()).filter(Boolean)
      };
    }).filter((contact) => contact.email);
  }
  const lines = parseCsvRecords(content);
  if (!lines.length) return [];
  const separator = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ';' : ',';
  const headers = parseCsvLine(lines.shift(), separator).map((value) => value.toLocaleLowerCase('fr'));
  const column = (...names) => headers.findIndex((header) => names.some((name) => header.includes(name)));
  const indices = { name: column('nom', 'name'), email: column('mail'), phone: column('téléphone', 'telephone', 'phone'), company: column('société', 'societe', 'company', 'entreprise'), notes: column('note'), groups: column('groupe', 'group') };
  return lines.map((line) => {
    const cells = parseCsvLine(line, separator);
    const get = (index) => index >= 0 ? cells[index] || '' : '';
    return {
      name: get(indices.name) || get(indices.email), email: get(indices.email), phone: get(indices.phone),
      company: get(indices.company), notes: get(indices.notes),
      groups: get(indices.groups).split('|').map((name) => name.trim()).filter(Boolean)
    };
  }).filter((contact) => contact.email);
}

if (isSmokeTest) {
  const smokeProfile = path.join(os.tmpdir(), `gestionmail-smoke-${process.pid}`);
  app.setPath('userData', smokeProfile);
  app.commandLine.appendSwitch('disk-cache-dir', path.join(smokeProfile, 'Cache'));
} else {
  // Conserver le profil historique malgré le changement de nom de l’application.
  app.setPath('userData', path.join(app.getPath('appData'), 'GestionMail'));
  // Les caches Chromium sont temporaires et appartiennent à AppData Local, pas aux données sauvegardées.
  const localCacheRoot = path.join(process.env.LOCALAPPDATA || app.getPath('appData'), 'Monmail', 'Cache');
  fs.mkdirSync(localCacheRoot, { recursive: true });
  app.commandLine.appendSwitch('disk-cache-dir', localCacheRoot);
}

const hasSingleInstanceLock = isSmokeTest || app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
} else if (!isSmokeTest) {
  app.on('second-instance', () => showMainWindow());
}

async function prepareReplyAll(messageId, preferredAccountId) {
  const message = getMessage(messageId);
  const source = getReplyAddressSource(messageId);
  const accounts = listAccounts();
  const account = accounts.find((item) => item.id === source.accountId) ||
    accounts.find((item) => item.id === preferredAccountId) || accounts[0];
  if (!account) throw new Error('Configurez un compte avant de répondre.');
  const singleLine = (value) => String(value || '').replace(/[\r\n]+/g, ' ');
  const headers = source.headers || Buffer.from(`From: ${singleLine(source.sender)}\r\nTo: ${singleLine(source.recipients)}`);
  const parsed = await simpleParser(Buffer.concat([headers, Buffer.from('\r\n\r\n')]));
  const flatten = (addresses) => (Array.isArray(addresses) ? addresses : addresses ? [addresses] : [])
    .flatMap((address) => address.value || [])
    .flatMap((entry) => entry.group || [entry]);
  const seen = new Set([account.email.toLowerCase()]);
  const unique = (entries) => entries.map((entry) => String(entry.address || '').trim()).filter((email) => {
    const key = email.toLowerCase();
    if (!email || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const to = unique([...flatten(parsed.replyTo || parsed.from), ...flatten(parsed.to)]);
  const cc = unique(flatten(parsed.cc));
  if (!to.length && !cc.length) throw new Error('Aucun autre destinataire à qui répondre.');
  if (!to.length) to.push(cc.shift());
  const subject = String(message.subject || '(Sans objet)');
  return {
    accountId: account.id,
    to: to.join(', '),
    cc: cc.join(', '),
    subject: /^re\s*:/i.test(subject) ? subject : `Re: ${subject}`,
    body: `\n\n--- Message d’origine ---\nDe : ${message.sender || ''}\nÀ : ${message.recipients || ''}\nDate : ${message.receivedAt ? new Date(message.receivedAt).toLocaleString('fr-FR') : ''}\nObjet : ${subject}\n\n${message.textBody || ''}`
  };
}

function showMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) createWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function updateTrayMenu() {
  if (!tray || tray.isDestroyed()) return;
  const visible = Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible());
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Afficher Monmail', enabled: !visible, click: showMainWindow },
    { label: 'Masquer Monmail', enabled: visible, click: () => mainWindow?.hide() },
    { type: 'separator' },
    { label: 'Rechercher les mises à jour', click: () => checkForUpdates().catch((error) => broadcastUpdate({ state: 'error', message: updateErrorMessage(error) })) },
    { type: 'separator' },
    { label: 'Quitter Monmail', click: () => { isQuitting = true; app.quit(); } }
  ]));
}

function broadcastUpdate(status) {
  for (const window of BrowserWindow.getAllWindows()) {
    if (!window.isDestroyed()) window.webContents.send('updates:status', status);
  }
}

function updateErrorMessage(error) {
  const message = String(error?.message || error || 'Erreur inconnue');
  if (/^(Aucune version publique|Mise à jour impossible)/i.test(message)) return message;
  if (/\b404\b|releases\.atom/i.test(message)) {
    return 'Aucune version publique de Monmail n’est encore disponible sur GitHub.';
  }
  return `Mise à jour impossible : ${message}`;
}

function safeExternalUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function allowExternalLinks(window) {
  const open = (value) => {
    const url = safeExternalUrl(value);
    if (!url) return;
    shell.openExternal(url).catch((error) => console.warn(`Ouverture du lien impossible : ${error.message}`));
  };
  window.webContents.setWindowOpenHandler(({ url }) => {
    open(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event, url) => {
    event.preventDefault();
    open(url);
  });
}

async function checkForUpdates(automatic = false) {
  if (!app.isPackaged) return { state: 'development', message: 'La recherche de mise à jour fonctionne dans la version Windows installée.' };
  autoUpdater.autoDownload = false;
  broadcastUpdate({ state: 'checking', message: automatic ? 'Recherche automatique d’une mise à jour…' : 'Recherche d’une mise à jour…' });
  try {
    const result = await autoUpdater.checkForUpdates();
    if (result?.isUpdateAvailable) {
      updateAvailable = true;
      const status = { state: 'available', message: `Version ${result.updateInfo.version} disponible.`, version: result.updateInfo.version };
      broadcastUpdate(status);
      return status;
    }
    updateAvailable = false;
    const status = { state: 'current', message: 'Monmail est à jour.' };
    broadcastUpdate(status);
    return status;
  } catch (error) {
    throw new Error(updateErrorMessage(error));
  }
}

autoUpdater.on('update-available', (info) => { updateAvailable = true; broadcastUpdate({ state: 'available', message: `Version ${info.version} disponible.`, version: info.version }); });
autoUpdater.on('update-not-available', () => broadcastUpdate({ state: 'current', message: 'Monmail est à jour.' }));
autoUpdater.on('download-progress', (progress) => broadcastUpdate({ state: 'downloading', message: `Téléchargement : ${Math.round(progress.percent)} %`, percent: progress.percent }));
function installDownloadedUpdate() {
  if (!updateDownloaded) throw new Error('Aucune mise à jour téléchargée.');
  if (updateInstallStarted) return { installing: true };
  updateInstallStarted = true;
  isQuitting = true;
  broadcastUpdate({ state: 'installing', message: 'Installation silencieuse de la mise à jour et redémarrage…' });
  setTimeout(() => autoUpdater.quitAndInstall(true, true), 500);
  return { installing: true };
}

autoUpdater.on('update-downloaded', (info) => {
  updateDownloaded = true;
  broadcastUpdate({ state: 'downloaded', message: `Version ${info.version} téléchargée — installation silencieuse…`, version: info.version });
  setTimeout(() => {
    try { installDownloadedUpdate(); }
    catch (error) { broadcastUpdate({ state: 'error', message: updateErrorMessage(error) }); }
  }, 400);
});
autoUpdater.on('error', (error) => broadcastUpdate({ state: 'error', message: updateErrorMessage(error) }));

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const size = Buffer.alloc(4); size.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4); checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([size, name, data, checksum]);
}

function applicationIcon() {
  const icon = nativeImage.createFromPath(path.join(__dirname, '..', 'assets', 'mail.ico'));
  return icon.isEmpty() ? null : icon;
}

function trayIcon(unread = 0) {
  const application = applicationIcon();
  if (application) return withUnreadBadge(application.resize({ width: 32, height: 32 }), unread);
  const width = 32;
  const height = 32;
  const pixels = Buffer.alloc(width * height * 4);
  const pixel = (x, y, color) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const offset = (y * width + x) * 4;
    pixels.set(color, offset);
  };
  for (let y = 4; y < 28; y += 1) for (let x = 1; x < 27; x += 1) pixel(x, y, [20, 36, 60, 255]);
  for (let step = 0; step < 9; step += 1) {
    pixel(5 + step, 10 + Math.floor(step * .65), [110, 231, 210, 255]);
    pixel(21 - step, 10 + Math.floor(step * .65), [110, 231, 210, 255]);
  }
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) pixels.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 6;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header), pngChunk('IDAT', zlib.deflateSync(raw)), pngChunk('IEND', Buffer.alloc(0))]);
  return withUnreadBadge(nativeImage.createFromBuffer(png), unread);
}

function unreadBadgeIcon(unread) {
  const label = String(unread);
  const scale = label.length <= 2 ? 2 : 1;
  const textWidth = (label.length * 4 - 1) * scale;
  const width = Math.max(16, textWidth + 2);
  const height = width;
  const pixels = Buffer.alloc(width * height * 4);
  const pixel = (x, y, color) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    pixels.set(color, (y * width + x) * 4);
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const insetX = Math.max(0, 3 - x, x - (width - 4));
      const insetY = Math.max(0, 3 - y, y - (height - 4));
      if (insetX ** 2 + insetY ** 2 <= 9) pixel(x, y, [216, 59, 53, 255]);
    }
  }
  const glyphs = {
    '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
    '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
    '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
    '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
    '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111']
  };
  const startX = Math.floor((width - textWidth) / 2);
  const startY = Math.floor((height - 5 * scale) / 2);
  for (const [characterIndex, character] of [...label].entries()) {
    for (const [row, pattern] of glyphs[character].entries()) {
      for (const [column, enabled] of [...pattern].entries()) {
        if (enabled !== '1') continue;
        for (let dy = 0; dy < scale; dy += 1) for (let dx = 0; dx < scale; dx += 1) {
          pixel(startX + (characterIndex * 4 + column) * scale + dx, startY + row * scale + dy, [255, 255, 255, 255]);
        }
      }
    }
  }
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) pixels.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 6;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header), pngChunk('IDAT', zlib.deflateSync(raw)), pngChunk('IEND', Buffer.alloc(0))]);
  return nativeImage.createFromBuffer(png);
}

function withUnreadBadge(icon, unread) {
  if (!unread) return icon;
  const badge = unreadBadgeIcon(unread);
  const size = Math.min(20, badge.getSize().width);
  const badgePixels = badge.resize({ width: size, height: size }).toBitmap();
  const pixels = Buffer.from(icon.toBitmap());
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const offset = (y * size + x) * 4;
      if (badgePixels[offset + 3] === 255) {
        badgePixels.copy(pixels, (y * 32 + 32 - size + x) * 4, offset, offset + 4);
      }
    }
  }
  return nativeImage.createFromBitmap(pixels, { width: 32, height: 32 });
}

function updateUnreadBadge() {
  try {
    const unread = countUnreadMessages();
    const description = unread ? `${unread} message${unread > 1 ? 's' : ''} non lu${unread > 1 ? 's' : ''}` : 'aucun message non lu';
    if (tray && !tray.isDestroyed()) {
      tray.setImage(trayIcon(unread));
      tray.setToolTip(`Monmail — ${description}`);
    }
    if (process.platform === 'win32') {
      const badge = unread ? unreadBadgeIcon(unread) : null;
      for (const window of BrowserWindow.getAllWindows()) {
        if (!window.isDestroyed()) window.setOverlayIcon(badge, unread ? description : '');
      }
    }
  } catch (error) {
    console.warn(`Compteur non lu indisponible : ${error.message}`);
  }
}

async function createTray() {
  if (isSmokeTest || tray) return;
  tray = new Tray(trayIcon(0));
  tray.setToolTip('Monmail');
  tray.on('double-click', showMainWindow);
  tray.on('click', showMainWindow);
  updateTrayMenu();
  updateUnreadBadge();
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1080,
    minHeight: 600,
    show: !isSmokeTest,
    backgroundColor: '#f3f5f8',
    title: 'Monmail',
    icon: applicationIcon() || trayIcon(0),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.removeMenu();
  allowExternalLinks(window);
  window.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  window.webContents.once('did-finish-load', () => {
    startupMetrics.windowReadyMs = Math.round(performance.now() - startupStartedAt);
  });
  mainWindow = window;
  window.on('minimize', (event) => {
    if (!getSettings().minimizeToTray || isQuitting) return;
    event.preventDefault();
    window.hide();
    updateTrayMenu();
  });
  window.on('close', (event) => {
    if (!getSettings().minimizeToTray || isQuitting) return;
    event.preventDefault();
    window.hide();
    updateTrayMenu();
  });
  window.on('show', () => {
    updateTrayMenu();
    updateUnreadBadge();
  });
  window.on('restore', updateUnreadBadge);
  window.on('hide', updateTrayMenu);
  window.on('closed', () => {
    if (mainWindow === window) mainWindow = null;
  });

  if (isSmokeTest) {
    window.webContents.once('did-finish-load', async () => {
      try {
        if (
          safeAttachmentFilename('facture?.pdf') !== 'facture_.pdf' ||
          path.dirname(attachmentDownloadPath('facture?.pdf')) !== app.getPath('downloads')
        ) throw new Error('Échec du contrôle du dossier de téléchargement des pièces jointes.');
        const imageTestId = storeMessage({
          accountId: '__images_smoke__', remoteId: 'test', folder: 'INBOX',
          html: '<img src="https://example.test/pixel.png"><img src="file:///test.png"><img src="javascript:alert(1)"><img src="data:image/png;base64,iVBORw0KGgo=">'
        });
        const readSmokeHtml = () => window.webContents.executeJavaScript(
          `window.gestionMail.getMessage(${JSON.stringify(imageTestId)}).then(message => message.htmlBody)`
        );
        const automaticImages = await readSmokeHtml();
        if (!/\ssrc="https:\/\/example\.test\/pixel\.png"/.test(automaticImages) ||
            !automaticImages.includes('referrerpolicy="no-referrer"') ||
            automaticImages.includes('data-remote-src=') ||
            automaticImages.includes('file:///') || automaticImages.includes('javascript:')) {
          throw new Error('Échec du chargement par défaut des images distantes.');
        }
        try {
          saveSettings({ loadRemoteImages: false });
          const manualImages = await readSmokeHtml();
          if (!manualImages.includes('data-remote-src="https://example.test/pixel.png"') ||
              /\ssrc="https:\/\/example\.test\/pixel\.png"/.test(manualImages) ||
              !manualImages.includes('src="data:image/png;base64,')) {
            throw new Error('Échec du blocage des images distantes dans les paramètres.');
          }
        } finally {
          saveSettings({ loadRemoteImages: true });
          removeLocalMessage(imageTestId);
        }
        const colorResult = await window.webContents.executeJavaScript(`(async () => {
          await new Promise((resolve) => setTimeout(resolve, 100));
          const editor = document.querySelector('#compose-body-editor');
          const picker = document.querySelector('#compose-text-color');
          editor.innerHTML = '<p>Texte en couleur</p>';
          const range = document.createRange();
          range.selectNodeContents(editor.querySelector('p'));
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          editor.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
          picker.value = '#d02020';
          picker.dispatchEvent(new Event('input', { bubbles: true }));
          const inputHtml = editor.innerHTML;
          editor.innerHTML = '<p>Autre texte en couleur</p>';
          const changeRange = document.createRange();
          changeRange.selectNodeContents(editor.querySelector('p'));
          selection.removeAllRanges();
          selection.addRange(changeRange);
          editor.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
          picker.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          picker.value = '#2080d0';
          picker.dispatchEvent(new Event('change', { bubbles: true }));
          const changeHtml = editor.innerHTML;
          const subject = document.querySelector('#compose-form input[name="subject"]');
          subject.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
          const contextLabels = [...document.querySelectorAll('.context-menu button')].map((button) => button.textContent);
          editor.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 45, clientY: 45 }));
          const editorContextLabels = [...document.querySelectorAll('.context-menu button')].map((button) => button.textContent);
          const settingsButton = document.querySelector('#settings-button');
          settingsButton.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 }));
          const buttonContextLabels = [...document.querySelectorAll('.context-menu button')].map((button) => button.textContent);
          const shortcutToolbar = document.querySelector('#mail-toolbar-shortcuts');
          shortcutToolbar.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 55, clientY: 55 }));
          const toolbarContextLabels = [...document.querySelectorAll('.context-menu button')].map((button) => button.textContent);
          const rootStyle = document.documentElement.style;
          const previousAccountId = selectedAccountId;
          selectedAccountId = '__favorites_smoke__';
          localStorage.setItem(favoriteStorageKey(), JSON.stringify(['INBOX', 'Archives']));
          const favoriteOrder = favoritePaths();
          localStorage.removeItem(favoriteStorageKey());
          selectedAccountId = previousAccountId;
          return {
            inputHtml,
            changeHtml,
            contextLabels,
            editorContextLabels,
            buttonContextLabels,
            toolbarContextLabels,
            interfaceColor: rootStyle.getPropertyValue('--accent-color').trim(),
            interfaceContrast: rootStyle.getPropertyValue('--accent-contrast').trim(),
            interfaceSoft: rootStyle.getPropertyValue('--accent-soft').trim(),
            interfaceFontSize: rootStyle.getPropertyValue('--ui-font-size').trim(),
            interfaceSkin: document.documentElement.dataset.skin,
            interfaceRadius: rootStyle.getPropertyValue('--ui-radius').trim(),
            hasWallpaper: document.documentElement.classList.contains('has-wallpaper'),
            hasAdvancedSearch: Boolean(document.querySelector('#advanced-search-form input[name="dateFrom"]')),
            hasEditorBackground: Boolean(document.querySelector('#compose-background-color')),
            hasBackupActions: Boolean(document.querySelector('#create-backup')),
            funSkinCount: document.querySelectorAll('input[name="interfaceSkin"][value="neon"], input[name="interfaceSkin"][value="candy"], input[name="interfaceSkin"][value="forest"]').length,
            hasAppearanceControls: Boolean(document.querySelector('input[name="cornerRadius"]') && document.querySelector('#choose-background-image')),
            favoriteOrder
          };
        })()`);
        if (
          !/color:\s*(?:#d02020|rgb\(208,\s*32,\s*32\))/i.test(colorResult.inputHtml) ||
          !/color:\s*(?:#2080d0|rgb\(32,\s*128,\s*208\))/i.test(colorResult.changeHtml) ||
          !colorResult.contextLabels.includes('Copier') ||
          !colorResult.contextLabels.includes('Coller') ||
          !colorResult.editorContextLabels.includes('Gras') ||
          !colorResult.editorContextLabels.includes('Liste à puces') ||
          !colorResult.buttonContextLabels.includes('Rechercher les mises à jour') ||
          !colorResult.toolbarContextLabels.some((label) => label.endsWith('Boîte de réception')) ||
          !colorResult.toolbarContextLabels.some((label) => label.endsWith('Contacts')) ||
          !colorResult.toolbarContextLabels.includes('Réinitialiser la barre') ||
          colorResult.interfaceColor !== '#d04f85' ||
          colorResult.interfaceFontSize !== '12px' ||
          colorResult.interfaceSkin !== 'graphite' ||
          colorResult.interfaceSoft !== '#34202f' ||
          colorResult.interfaceRadius !== '22px' ||
          !colorResult.hasWallpaper ||
          colorResult.funSkinCount !== 3 || !colorResult.hasAppearanceControls ||
          !['#102033', '#ffffff'].includes(colorResult.interfaceContrast) ||
          !colorResult.hasAdvancedSearch || !colorResult.hasEditorBackground || !colorResult.hasBackupActions ||
          JSON.stringify(colorResult.favoriteOrder) !== JSON.stringify(['INBOX', 'Archives'])
        ) {
          throw new Error(`Couleur non appliquée dans l'éditeur : ${JSON.stringify(colorResult)}`);
        }
        const shortcutResult = await window.webContents.executeJavaScript(`(() => {
          const originalTrash = moveMessagesToTrash;
          const calls = [];
          moveMessagesToTrash = async (ids) => { calls.push(ids); };
          try {
            messages = [
              { id: 'test-suppr-1', subject: 'Premier message' },
              { id: 'test-suppr-2', subject: 'Second message' }
            ];
            renderMessages();
            const checkboxes = [...messageList.querySelectorAll('input[type="checkbox"]')];
            for (const checkbox of checkboxes) checkbox.click();
            const textDelete = new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true });
            searchInput.dispatchEvent(textDelete);
            const selectionDelete = new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true });
            checkboxes[1].focus();
            document.activeElement.dispatchEvent(selectionDelete);
            return { calls, textProtected: !textDelete.defaultPrevented, selectionHandled: selectionDelete.defaultPrevented };
          } finally {
            moveMessagesToTrash = originalTrash;
          }
        })()`);
        if (!shortcutResult.textProtected || !shortcutResult.selectionHandled ||
            JSON.stringify(shortcutResult.calls) !== JSON.stringify([['test-suppr-1', 'test-suppr-2']])) {
          throw new Error('Échec du raccourci Suppr pour une sélection multiple.');
        }
        const selectionFolder = createLocalFolder('Sélection complète test');
        for (let index = 0; index < 105; index += 1) {
          storeMessage({ accountId: '__local__', folder: `local:${selectionFolder.id}`, remoteId: `selection-${index}`, subject: `Message ${index}` });
        }
        const detailedMessageId = storeMessage({
          accountId: '__local__', folder: `local:${selectionFolder.id}`, remoteId: 'selection-0',
          subject: 'Message avec de nombreux destinataires et fichiers', from: 'test@example.test',
          date: new Date().toISOString(),
          to: Array.from({ length: 14 }, (_, index) => `Destinataire ${index} <destinataire${index}@example.test>`).join(', '),
          attachments: Array.from({ length: 2 }, (_, index) => ({
            filename: `Document numéro ${index} pour la réunion du comité de quartier et son ordre du jour.txt`,
            contentType: 'text/plain', content: Buffer.from('Test')
          })),
          isRead: true
        });
        const selectionResult = await window.webContents.executeJavaScript(`(async () => {
          accounts = [{ id: 'selection-smoke', protocol: 'imap', email: 'test@example.test' }];
          selectedAccountId = 'selection-smoke';
          selectedFolder = 'local:${selectionFolder.id}';
          viewingLocal = true;
          await selectAllFolderMessages();
          const count = selectedMessageIds.size;
          const checked = messageList.querySelectorAll('input[type="checkbox"]:checked').length;
          const localTrashHidden = document.querySelector('#empty-trash').hidden;
          viewingLocal = false;
          folders = [{ path: 'Trash', name: 'Corbeille', specialUse: '\\\\Trash' }];
          selectedFolder = 'Trash';
          updateFolderActions();
          return { count, checked, localTrashHidden, serverTrashVisible: !document.querySelector('#empty-trash').hidden };
        })()`);
        if (selectionResult.count !== 105 || selectionResult.checked !== 105 ||
            !selectionResult.localTrashHidden || !selectionResult.serverTrashVisible) {
          throw new Error('Échec des commandes de sélection complète et de corbeille dans le lecteur.');
        }
        const steelResult = await window.webContents.executeJavaScript(`(() => {
          const previousWidths = JSON.stringify(columnWidths);
          applyInterfaceAppearance({ ...currentSettings, interfaceLayout: 'compact', interfaceSkin: 'steel', backgroundImageUrl: '' });
          currentSettings = { ...currentSettings, toolbarShortcuts: ['compose', 'sync', 'sent'], groupConversations: false };
          selectedFolder = 'INBOX';
          viewingLocal = false;
          selectedMessageIds.clear();
          accounts = [{ id: 'selection-smoke', name: 'Compte de démonstration', protocol: 'imap', email: 'demo@example.test' }];
          folders = [
            { path: 'INBOX', name: 'Réception', specialUse: '\\\\Inbox', delimiter: '/', selectable: true },
            ...['Archives', 'Association', 'Association/Réunions', 'Association/Projets', 'Documents', 'Famille', 'Voyages', 'Envoyés', 'Brouillons', 'Corbeille'].map(path => ({ path, delimiter: '/', selectable: true }))
          ];
          localFolders = [];
          messages = Array.from({ length: 10 }, (_, index) => ({
            id: 'steel-' + index,
            subject: ['Réunion du comité', 'Confirmation de réservation', 'Documents du projet', 'Votre commande est disponible', 'Actualités de décembre'][index % 5],
            sender: ['Association', 'Service clients', 'Camille Martin', 'Équipe projet'][index % 4],
            preview: 'Bonjour, voici les informations complémentaires pour votre dossier.',
            receivedAt: '2026-12-20T09:00:00.000Z',
            attachmentCount: index === 5 ? 1 : 0,
            isRead: index > 2
          }));
          welcome.hidden = true;
          mailView.hidden = false;
          searchInput.disabled = false;
          composeButton.disabled = false;
          renderAccounts();
          renderFolders();
          renderLocalFolders();
          renderMessages();
          resetMessageContent();
          updateBulkActions();
          document.querySelector('.toolbar h1').textContent = 'Réception';
          statusLine.textContent = 'Compte de démonstration';
          closeContextMenu();
          const navigation = document.querySelector('.steel-navigation');
          const sidebar = document.querySelector('.sidebar').getBoundingClientRect();
          const localSidebarRect = document.querySelector('.local-sidebar').getBoundingClientRect();
          const result = {
            available: Boolean(document.querySelector('input[name="interfaceSkin"][value="steel"]')),
            navigationVisible: getComputedStyle(navigation).display === 'flex',
            oneColumn: Math.abs(sidebar.left - localSidebarRect.left) < 1,
            rowHeight: document.querySelector('.message-row').getBoundingClientRect().height,
            commands: document.querySelectorAll('.steel-mail-command').length,
            count: document.querySelector('#steel-message-count').textContent
          };
          localSidebarToggle.click();
          const beforeResize = localSidebar.getBoundingClientRect().height;
          const originalCapture = steelLocalResizer.setPointerCapture;
          try {
            // Le déplacement est simulé dans le profil temporaire.
            steelLocalResizer.setPointerCapture = () => {};
            for (const [type, y] of [['pointerdown', 500], ['pointermove', 400], ['pointerup', 400]]) {
              steelLocalResizer.dispatchEvent(new PointerEvent(type, { pointerId: 12, clientY: y, button: 0, bubbles: true, cancelable: true }));
            }
          } finally {
            steelLocalResizer.setPointerCapture = originalCapture;
          }
          const afterResize = localSidebar.getBoundingClientRect().height;
          result.verticalDrag = afterResize === beforeResize + 100 &&
            Number(localStorage.getItem(steelLocalHeightStorageKey)) === afterResize;
          steelLocalResizer.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
          const resizedHeight = localSidebar.getBoundingClientRect().height;
          result.verticalKeyboard = resizedHeight === afterResize + 10;
          localSidebarToggle.click();
          localSidebarToggle.click();
          result.verticalRemembered = localSidebar.getBoundingClientRect().height === resizedHeight;
          const compactWidths = JSON.stringify(columnWidths);
          result.independentPalettes = ['classic', 'ocean', 'graphite', 'sand', 'neon', 'candy', 'forest', 'steel'].every(skin => {
            applyInterfaceSkin(skin);
            return document.documentElement.dataset.skin === skin &&
              document.documentElement.dataset.layout === 'compact' &&
              getComputedStyle(navigation).display === 'flex' &&
              JSON.stringify(columnWidths) === compactWidths &&
              Math.abs(document.querySelector('.sidebar').getBoundingClientRect().left - localSidebar.getBoundingClientRect().left) < 1;
          });
          applyInterfaceLayout('standard');
          result.normalRestored = JSON.stringify(columnWidths) === previousWidths &&
            document.documentElement.dataset.skin === 'steel' &&
            getComputedStyle(navigation).display === 'none' && getComputedStyle(steelLocalResizer).display === 'none';
          applyInterfaceAppearance({ ...currentSettings, interfaceLayout: 'compact', interfaceSkin: 'steel', backgroundImageUrl: '' });
          result.verticalSkinRestored = localSidebar.getBoundingClientRect().height === resizedHeight;
          steelLocalResizer.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
          result.verticalReset = localSidebar.getBoundingClientRect().height === defaultSteelLocalHeight() &&
            localStorage.getItem(steelLocalHeightStorageKey) === null;
          function dragDown(separator, distance) {
            const originalCapture = separator.setPointerCapture;
            try {
              separator.setPointerCapture = () => {};
              for (const [type, y] of [['pointerdown', 300], ['pointermove', 300 + distance], ['pointerup', 300 + distance]]) {
                separator.dispatchEvent(new PointerEvent(type, { pointerId: 13, clientY: y, button: 0, bubbles: true, cancelable: true }));
              }
            } finally {
              separator.setPointerCapture = originalCapture;
            }
          }
          const favoritesBefore = favoriteList.getBoundingClientRect().height;
          const foldersBefore = folderList.getBoundingClientRect().height;
          dragDown(steelFavoritesResizer, 60);
          const favoritesAfter = favoriteList.getBoundingClientRect().height;
          result.favoritesResize = favoritesAfter === favoritesBefore + 60 &&
            folderList.getBoundingClientRect().height < foldersBefore &&
            Number(localStorage.getItem(steelPaneHeights.favorites.key)) === favoritesAfter;
          steelFavoritesResizer.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
          result.favoritesReset = favoriteList.getBoundingClientRect().height === favoritesBefore &&
            localStorage.getItem(steelPaneHeights.favorites.key) === null;
          steelReaderLayoutSelect.value = 'stacked';
          steelReaderLayoutSelect.dispatchEvent(new Event('change'));
          const listBefore = messageList.getBoundingClientRect().height;
          const readerBefore = messageContent.getBoundingClientRect().height;
          result.stackedLayout = getComputedStyle(steelMailResizer).display !== 'none' &&
            messageContent.getBoundingClientRect().top > messageList.getBoundingClientRect().bottom;
          dragDown(steelMailResizer, 45);
          const listAfter = messageList.getBoundingClientRect().height;
          result.mailResize = listAfter === listBefore + 45 &&
            messageContent.getBoundingClientRect().height < readerBefore &&
            Number(localStorage.getItem(steelPaneHeights.messages.key)) === listAfter;
          steelReaderLayoutSelect.value = 'side';
          steelReaderLayoutSelect.dispatchEvent(new Event('change'));
          const horizontalHandleHidden = getComputedStyle(steelMailResizer).display === 'none';
          steelReaderLayoutSelect.value = 'stacked';
          steelReaderLayoutSelect.dispatchEvent(new Event('change'));
          result.mailRemembered = horizontalHandleHidden && messageList.getBoundingClientRect().height === listAfter;
          steelMailResizer.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
          result.mailReset = messageList.getBoundingClientRect().height === listBefore &&
            localStorage.getItem(steelPaneHeights.messages.key) === null;
          const association = folderList.querySelector('.server-folder[title="Association"]');
          association.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 80, clientY: 180 }));
          const greenColor = [...document.querySelectorAll('.context-menu button')].find(button => button.textContent.includes('Vert'));
          greenColor?.click();
          toggleFavorite('Association');
          const colored = folderList.querySelector('.server-folder[title="Association"]');
          const favorite = favoriteList.querySelector('.server-folder[title="Association"]');
          result.folderColor = colored?.dataset.color === 'green' && favorite?.dataset.color === 'green' &&
            getComputedStyle(colored).getPropertyValue('--folder-icon-color').trim() === '#43a46f' &&
            serverFolderColors().get('Association') === 'green' && !serverFolderColors('other-smoke-account').size;
          changeServerFolderColor(folders.find(folder => folder.path === 'Association/Réunions'), 'pink');
          updateServerFolderColorPaths(selectedAccountId, 'Association', 'Archive association', '/');
          result.folderColorMoved = serverFolderColors().get('Archive association') === 'green' &&
            serverFolderColors().get('Archive association/Réunions') === 'pink' &&
            !serverFolderColors().has('Association');
          updateServerFolderColorPaths(selectedAccountId, 'Archive association', 'Association', '/');
          changeServerFolderColor(folders.find(folder => folder.path === 'Archives'), 'red');
          updateServerFolderColorPaths(selectedAccountId, 'Archives', null, '/');
          result.folderColorDeleted = !serverFolderColors().has('Archives');
          changeServerFolderColor(folders.find(folder => folder.path === 'Documents'), 'cyan');
          changeServerFolderColor(folders.find(folder => folder.path === 'Famille'), 'pink');
          changeServerFolderColor(folders.find(folder => folder.path === 'Voyages'), 'yellow');
          changeServerFolderColor(folders.find(folder => folder.path === 'Archives'), 'purple');
          changeServerFolderColor(folders.find(folder => folder.path === 'Corbeille'), 'gray');
          changeServerFolderColor(folders.find(folder => folder.path === 'Archives'), '');
          result.folderColorReset = folderList.querySelector('.server-folder[title="Archives"]').dataset.color === 'default' &&
            !serverFolderColors().has('Archives');
          changeServerFolderColor(folders.find(folder => folder.path === 'Archives'), 'purple');
          const preset = currentSettings.folderColorPreset;
          const presetFolders = ['INBOX', 'INBOX.Groupe test', 'INBOX.Groupe test.Sous groupe', 'INBOX.Projets test', 'INBOX.Autre']
            .map(path => ({ path, delimiter: '.', selectable: true }));
          saveServerFolderColors('preset-smoke', new Map([['INBOX.Groupe test', 'red']]));
          const unrelatedCount = seedReferenceFolderColors('other-preset-smoke', [presetFolders[0], presetFolders[4]]);
          const seeded = seedReferenceFolderColors('preset-smoke', presetFolders);
          const seededColors = serverFolderColors('preset-smoke');
          result.presetApplied = preset?.id === 'smoke-palette' && seeded === 4 && unrelatedCount === 0 &&
            seededColors.get('INBOX') === 'green' && seededColors.get('INBOX.Groupe test') === 'red' &&
            seededColors.get('INBOX.Groupe test.Sous groupe') === 'pink' &&
            seededColors.get('INBOX.Projets test') === 'gray' && seededColors.get('INBOX.Autre') === 'navy' &&
            !serverFolderColors('other-preset-smoke').size;
          seededColors.delete('INBOX.Groupe test.Sous groupe');
          seededColors.set('INBOX.Projets test', 'orange');
          saveServerFolderColors('preset-smoke', seededColors);
          result.presetEditable = seedReferenceFolderColors('preset-smoke', presetFolders) === 0 &&
            !serverFolderColors('preset-smoke').has('INBOX.Groupe test.Sous groupe') &&
            serverFolderColors('preset-smoke').get('INBOX.Projets test') === 'orange';
          steelReaderLayoutSelect.value = 'side';
          steelReaderLayoutSelect.dispatchEvent(new Event('change'));
          return result;
        })()`);
        if (!steelResult.available || !steelResult.navigationVisible || !steelResult.oneColumn ||
            steelResult.rowHeight > 50 || steelResult.commands !== 4 || steelResult.count !== '10 mails' ||
            !steelResult.independentPalettes || !steelResult.normalRestored || !steelResult.verticalDrag || !steelResult.verticalKeyboard ||
            !steelResult.verticalRemembered || !steelResult.verticalSkinRestored || !steelResult.verticalReset ||
            !steelResult.favoritesResize || !steelResult.favoritesReset || !steelResult.stackedLayout ||
            !steelResult.mailResize || !steelResult.mailRemembered || !steelResult.mailReset ||
            !steelResult.folderColor || !steelResult.folderColorMoved || !steelResult.folderColorDeleted || !steelResult.folderColorReset ||
            !steelResult.presetApplied || !steelResult.presetEditable) {
          throw new Error(`Échec du skin Bleu acier : ${JSON.stringify(steelResult)}`);
        }
        const [originalWidth, originalHeight] = window.getSize();
        window.setSize(1100, 620);
        const usabilityResult = await window.webContents.executeJavaScript(`(async () => {
          folders.find(folder => folder.path === 'Envoyés').name = 'Envoyés';
          localFolders = [{ id: 1, name: 'Envoyés', systemType: 'sent' }];
          updateMailboxNavigation();
          const navigation = document.querySelector('#sent-folder-button').textContent === 'Envoyés du compte' &&
            document.querySelector('#sent-folder-button').dataset.folder === 'Envoyés' &&
            !document.querySelector('.mailbox-shortcuts').textContent.includes('sur cet ordinateur') &&
            document.querySelector('#inbox-folder-button').getAttribute('aria-current') === 'location';
          const archiveStar = () => [...folderList.querySelectorAll('.folder-row')]
            .find(row => row.querySelector('.nav-item')?.textContent === 'Archives').querySelector('.favorite-toggle');
          const initialLayout = document.documentElement.dataset.layout;
          archiveStar().click();
          const yellowFavorite = ['standard', 'compact'].every(layout => {
            document.documentElement.dataset.layout = layout;
            return archiveStar().getAttribute('aria-pressed') === 'true' &&
              getComputedStyle(archiveStar()).color === 'rgb(255, 205, 50)';
          });
          document.documentElement.dataset.layout = initialLayout;
          archiveStar().click();
          const grayWhenRemoved = archiveStar().getAttribute('aria-pressed') === 'false' &&
            getComputedStyle(archiveStar()).color !== 'rgb(255, 205, 50)';
          const paperclip = ['standard', 'compact'].every(layout => {
            document.documentElement.dataset.layout = layout;
            const indicator = messageList.querySelector('[data-id="steel-5"] .message-attachment-indicator');
            return messageList.querySelectorAll('.message-attachment-indicator').length === 1 &&
              indicator?.getAttribute('aria-label') === '1 pièce jointe' &&
              indicator.getBoundingClientRect().right > indicator.parentElement.getBoundingClientRect().right - 6;
          });
          document.documentElement.dataset.layout = initialLayout;
          currentSettings.groupConversations = true;
          renderMessages();
          const paperclipInConversation = Boolean(messageList.querySelector('[data-id="steel-0"] .message-attachment-indicator'));
          currentSettings.groupConversations = false;
          renderMessages();
          unreadFilter.click();
          for (const checkbox of messageList.querySelectorAll('input[type="checkbox"]')) checkbox.click();
          const unread = selectedMessageIds.size === 3 && messageList.querySelectorAll('.message-row.unread').length === 3;
          selectedMessageIds.add('steel-3');
          const canDeselect = selectVisibleButton.textContent === 'Désélectionner les mails affichés (3)';
          selectVisibleButton.click();
          const deselectedVisible = selectedMessageIds.size === 1 && selectedMessageIds.has('steel-3') &&
            !messageList.querySelector('input[type="checkbox"]:checked') &&
            selectVisibleButton.textContent === 'Sélectionner les mails affichés (3)';
          selectVisibleButton.click();
          const canReselect = selectedMessageIds.size === 3 &&
            selectVisibleButton.textContent === 'Désélectionner les mails affichés (3)';
          unreadFilter.click();
          searchInput.value = 'aucun résultat attendu';
          renderMessages(searchInput.value);
          const empty = !clearMessageSearch.hidden && messageList.textContent.includes('Aucun mail') &&
            messageList.textContent.includes('Effacer les filtres');
          resetMessageSearch();
          renderMessages();
          await openComposer({ subject: 'Test de rédaction', body: 'Ligne du message. '.repeat(400) });
          recipientEditors.to.value = 'ok@example.test, adresse invalide';
          const invalid = !commitRecipientEditor('to') && recipientEditors.to.getAttribute('aria-invalid') === 'true';
          recipientEditors.to.value = '"Martin, Camille" <camille@example.test>';
          const valid = commitRecipientEditor('to') && composeRecipients.to[0] === 'camille@example.test';
          const copyFields = copyRecipients.hidden;
          toggleCopyRecipients.click();
          const copyFieldsOpen = !copyRecipients.hidden && toggleCopyRecipients.getAttribute('aria-expanded') === 'true';
          composeBodyEditor.scrollTop = composeBodyEditor.scrollHeight;
          const send = document.querySelector('#send-message');
          const footer = send.textContent.includes('Envoyer') &&
            send.getBoundingClientRect().bottom <= composeDialog.getBoundingClientRect().bottom &&
            document.querySelector('#choose-attachments').textContent.includes('Ajouter une pièce jointe') &&
            document.querySelector('#compose-from').textContent === 'De : demo@example.test';
          clearTimeout(draftSaveTimer);
          composeDialog.close();
          const sampleMessages = messages;
          const sampleFolders = localFolders;
          const testFolder = { id: ${selectionFolder.id}, name: 'Sélection complète test' };
          await selectLocalFolder(testFolder);
          messageList.scrollTop = 300;
          const position = messageList.scrollTop;
          const row = [...messageList.querySelectorAll('.message-row')].find(item => item.dataset.id === ${JSON.stringify(detailedMessageId)});
          await openMessage(row.dataset.id, row);
          await new Promise(resolve => setTimeout(resolve, 100));
          const compactDetails = [...messageContent.querySelectorAll('.message-items-toggle')].map(toggle => {
            const list = toggle.previousElementSibling;
            const visible = () => [...list.children].filter(item => !item.hidden);
            const shownBefore = visible();
            const rowCount = new Set(shownBefore.map(item => item.offsetTop)).size;
            const collapsed = rowCount === 1 && toggle.textContent === '+' + (list.children.length - shownBefore.length);
            toggle.click();
            const expanded = visible().length === list.children.length && toggle.getAttribute('aria-expanded') === 'true';
            toggle.click();
            return { collapsed, expanded, foldedAgain: visible().length === shownBefore.length };
          });
          if (compactDetails.length !== 2 || compactDetails.some(result => Object.values(result).some(value => !value))) {
            throw new Error('Échec du repli du lecteur : ' + JSON.stringify(compactDetails));
          }
          const back = messageContent.querySelector('.reader-back');
          const narrowReader = position > 0 && back && getComputedStyle(back).display !== 'none' &&
            getComputedStyle(messageList).visibility === 'hidden';
          back?.click();
          const returnToList = messageList.scrollTop === position && getComputedStyle(messageList).visibility === 'visible' &&
            selectedFolder === 'local:' + testFolder.id;
          viewingLocal = false;
          selectedFolder = 'INBOX';
          messages = sampleMessages;
          localFolders = sampleFolders;
          resetMessageContent();
          renderFolders();
          renderLocalFolders();
          renderMessages();
          return {
            navigation, yellowFavorite, grayWhenRemoved, paperclip, paperclipInConversation,
            unread, canDeselect, deselectedVisible, canReselect,
            empty, invalid, valid, copyFields, copyFieldsOpen, footer, narrowReader, returnToList
          };
        })()`);
        window.setSize(originalWidth, originalHeight);
        if (Object.values(usabilityResult).some(result => !result)) {
          throw new Error(`Échec des parcours simplifiés : ${JSON.stringify(usabilityResult)}`);
        }
        const detailWindow = new BrowserWindow({
          width: 650, height: 700, show: false,
          webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true, nodeIntegration: false, sandbox: true
          }
        });
        try {
          await detailWindow.loadFile(path.join(__dirname, '..', 'renderer', 'message-window.html'), {
            query: { id: detailedMessageId }
          });
          const detailResult = await detailWindow.webContents.executeJavaScript(`(async () => {
            for (let attempt = 0; attempt < 20 && !document.querySelector('.received-attachments'); attempt++) {
              await new Promise(resolve => setTimeout(resolve, 25));
            }
            const toggles = [...document.querySelectorAll('.message-items-toggle:not([hidden])')];
            return toggles.length === 2 && toggles.every(toggle =>
              new Set([...toggle.previousElementSibling.children].filter(item => !item.hidden).map(item => item.offsetTop)).size === 1
            );
          })()`);
          if (!detailResult) throw new Error('Échec du repli des blocs dans la fenêtre de lecture séparée.');
          if (process.argv.includes('--capture-skin')) {
            const detailPath = path.join(app.getPath('userData'), 'lecture-compactee.png');
            fs.writeFileSync(detailPath, (await detailWindow.webContents.capturePage()).toPNG());
            console.info(`Aperçu de la lecture compacte : ${detailPath}`);
          }
        } finally {
          detailWindow.destroy();
        }
        const settingsTabsResult = await window.webContents.executeJavaScript(`(() => {
          const tabs = [...settingsForm.querySelectorAll('[data-settings-tab]')];
          const panels = [...settingsForm.querySelectorAll('[role="tabpanel"]')];
          const tabsValid = tabs.length === 6 && tabs.every(tab => {
            tab.click();
            return tab.getAttribute('aria-selected') === 'true' &&
              panels.filter(panel => !panel.hidden).length === 1 &&
              !document.getElementById(tab.getAttribute('aria-controls')).hidden;
          });
          activateSettingsTab('appearance');
          settingsForm.elements.interfaceLayout.value = 'compact';
          settingsForm.elements.interfaceSkin.value = 'steel';
          settingsForm.elements.fontSize.value = String(currentSettings.fontSize);
          settingsForm.querySelector('input[name="interfaceSkin"][value="graphite"]').click();
          const palettePreview = document.documentElement.dataset.skin === 'graphite' &&
            document.documentElement.dataset.layout === 'compact';
          settingsForm.querySelector('input[name="interfaceLayout"][value="standard"]').click();
          const layoutPreview = document.documentElement.dataset.skin === 'graphite' &&
            document.documentElement.dataset.layout === 'standard';
          applyInterfaceAppearance({ ...currentSettings, interfaceLayout: 'compact', interfaceSkin: 'steel', backgroundImageUrl: '' });
          applyInterfaceColor(currentSettings.interfaceColor);
          return tabsValid && palettePreview && layoutPreview;
        })()`);
        if (!settingsTabsResult) throw new Error('Échec de la navigation dans les paramètres.');
        const pdf = await window.webContents.printToPDF({ printBackground: true });
        const pdfId = storeMessage({ accountId: '__pdf_smoke__', remoteId: 'test', subject: 'Aperçu PDF', attachments: [{ filename: 'test.pdf', contentType: 'application/pdf', content: pdf }] });
        const previewed = await window.webContents.executeJavaScript(`window.gestionMail.previewPdf('${pdfId}', 0)`);
        const previewWindow = BrowserWindow.getAllWindows().find(item => item !== window && item.webContents.getURL().endsWith('/test.pdf'));
        if (!previewed.opened || !previewWindow || !previewWindow.webContents.getLastWebPreferences().sandbox) throw new Error('Échec de l’ouverture du PDF dans Monmail.');
        await window.webContents.executeJavaScript(`(async () => {
          const date = day => localDateTime(new Date(new Date().getFullYear(), new Date().getMonth(), day)).slice(0, 10);
          await showCalendar({ subject: 'Projet test' }, {
            googleCalendars: async () => [{ id: 'test', name: 'Personnel', writable: true }],
            googleEvents: async () => [
              { title: 'Congés', start: date(3), end: date(6) },
              { title: 'Réunion équipe', start: date(8) + 'T09:00:00', end: date(8) + 'T10:00:00' },
              { title: 'Déjeuner', start: date(8) + 'T12:30:00' },
              { title: 'Dentiste', start: date(16) + 'T15:00:00' },
              { title: 'Anniversaire', start: date(22), end: date(23) }
            ]
          });
          const agenda = document.querySelector('.agenda[open]');
          const board = agenda.querySelector('.agenda-board');
          if (board.querySelectorAll('.agenda-entry').length !== 7 || board.scrollWidth > board.clientWidth + 1 ||
              board.querySelector('.agenda-cell').clientHeight < 50) throw new Error('Grille Agenda incorrecte.');
        })()`);
        if (process.argv.includes('--capture-agenda')) {
          window.webContents.setBackgroundThrottling(false);
          await window.webContents.executeJavaScript('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
          const preview = path.join(app.getPath('userData'), 'agenda.png');
          fs.writeFileSync(preview, (await window.webContents.capturePage()).toPNG());
          console.info(preview);
        }
        await window.webContents.executeJavaScript(`(() => {
          const agenda = document.querySelector('.agenda[open]');
          agenda.querySelector('.agenda-day').click();
          const editor = document.querySelector('.agenda-popup[open]');
          if (editor.querySelector('input').value !== 'Projet test') throw new Error('Sujet du mail absent du rendez-vous.');
          editor.close();
          const view = agenda.querySelector('.agenda-view');
          view.value = 'list';
          view.dispatchEvent(new Event('change'));
          if (!agenda.querySelector('.agenda-list .agenda-entry')) throw new Error('Planning vide.');
          agenda.close();
        })()`);
        if (process.argv.includes('--capture-skin')) {
          previewWindow.webContents.setBackgroundThrottling(false);
          previewWindow.showInactive();
          await new Promise(resolve => setTimeout(resolve, 7000));
          await previewWindow.webContents.capturePage();
          const pdfPreviewPath = path.join(app.getPath('userData'), 'apercu-pdf.png');
          fs.writeFileSync(pdfPreviewPath, (await previewWindow.webContents.capturePage()).toPNG());
          console.info(`Aperçu PDF : ${pdfPreviewPath}`);
          console.info('Lecteur PDF :', await previewWindow.webContents.executeJavaScript('({ type: document.contentType, elements: [...document.body.children].map(element => element.tagName) })'));
        }
        previewWindow.destroy();
        removeLocalMessage(pdfId);
        const transferAccount = await saveAccount({
          name: 'Compte transfert test', email: 'transfer@example.test', protocol: 'imap',
          incomingHost: 'imap.example.test', incomingPort: 993, incomingSecure: true,
          outgoingHost: 'smtp.example.test', outgoingPort: 465, outgoingSecure: true,
          username: 'transfer@example.test', password: 'secret-test'
        });
        const sourceFolder = createLocalFolder('Source transfert', null, transferAccount.id, transferAccount.email, transferAccount.localDirectory);
        const sourceId = storeMessage({ accountId: '__transfer_smoke__', remoteId: 'test', subject: 'Transfert test', text: 'Bonjour', attachments: [{ filename: 'test.txt', content: Buffer.from('ok') }] });
        const localSource = copyMessageToLocal(sourceId, sourceFolder.id);
        const { ImapFlow } = require('imapflow');
        let acceptAppend = false;
        const originals = { connect: ImapFlow.prototype.connect, logout: ImapFlow.prototype.logout, append: ImapFlow.prototype.append };
        const originalConfirmation = dialog.showMessageBox;
        try {
          Object.assign(ImapFlow.prototype, { async connect() {}, async logout() {}, async append(_folder, raw) {
            const parsed = await simpleParser(raw);
            if (parsed.subject !== 'Transfert test' || parsed.attachments[0]?.content.toString() !== 'ok') throw new Error('Message transféré incomplet.');
            return acceptAppend ? { uid: 42 } : false;
          } });
          dialog.showMessageBox = async () => ({ response: 1 });
          const command = `window.gestionMail.transferMessages(${JSON.stringify([localSource.id])}, ${JSON.stringify({ accountId: transferAccount.id, folder: 'INBOX' })}, true)`;
          const rejected = await window.webContents.executeJavaScript(command);
          if (!rejected.error || rejected.transferred || !getMessage(localSource.id)) throw new Error('Un transfert refusé doit conserver la source.');
          acceptAppend = true;
          const moved = await window.webContents.executeJavaScript(command);
          if (moved.transferred !== 1 || moved.error || listMessages('__local__', `local:${sourceFolder.id}`).length) throw new Error('Échec du déplacement local vers IMAP.');
        } finally {
          Object.assign(ImapFlow.prototype, originals);
          dialog.showMessageBox = originalConfirmation;
          deleteLocalFolder(sourceFolder.id);
          removeLocalMessage(sourceId);
          deleteAccount(transferAccount.id);
        }
        if (process.argv.includes('--capture-skin')) {
          const previewPath = path.join(app.getPath('userData'), 'bleu-acier.png');
          window.webContents.setBackgroundThrottling(false);
          await window.webContents.executeJavaScript('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
          await window.webContents.capturePage();
          fs.writeFileSync(previewPath, (await window.webContents.capturePage()).toPNG());
          console.info(`Aperçu Bleu acier : ${previewPath}`);
          for (const [layout, skin] of [['compact', 'graphite'], ['standard', 'steel']]) {
            await window.webContents.executeJavaScript(`applyInterfaceAppearance({ ...currentSettings, interfaceLayout: '${layout}', interfaceSkin: '${skin}', backgroundImageUrl: '' }); applyInterfaceColor(currentSettings.interfaceColor);`);
            await window.webContents.executeJavaScript('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
            const combinationPath = path.join(app.getPath('userData'), `${layout}-${skin}.png`);
            await window.webContents.capturePage();
            fs.writeFileSync(combinationPath, (await window.webContents.capturePage()).toPNG());
            console.info(`Aperçu ${layout} / ${skin} : ${combinationPath}`);
          }
          await window.webContents.executeJavaScript(`(() => {
            applyInterfaceAppearance({ ...currentSettings, interfaceLayout: 'compact', interfaceSkin: 'steel', backgroundImageUrl: '' });
            applyInterfaceColor(currentSettings.interfaceColor);
            settingsForm.elements.interfaceLayout.value = 'compact';
            settingsForm.elements.interfaceSkin.value = 'steel';
            settingsForm.elements.fontSize.value = String(currentSettings.fontSize);
            activateSettingsTab('appearance');
            settingsDialog.showModal();
          })()`);
          await window.webContents.executeJavaScript('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
          const settingsPreviewPath = path.join(app.getPath('userData'), 'parametres-apparence.png');
          fs.writeFileSync(settingsPreviewPath, (await window.webContents.capturePage()).toPNG());
          console.info(`Aperçu des paramètres : ${settingsPreviewPath}`);
        }
      } catch (error) {
        console.error(error);
        process.exitCode = 1;
      }
      app.quit();
    });
    window.webContents.once('did-fail-load', (_event, code, description) => {
      console.error(`Chargement impossible (${code}) : ${description}`);
      process.exitCode = 1;
      app.quit();
    });
  }
}

function openMessageWindow(messageId) {
  const message = getMessage(messageId);
  const existing = messageWindows.get(messageId);
  if (existing && !existing.isDestroyed()) {
    if (existing.isMinimized()) existing.restore();
    existing.show();
    existing.focus();
    return { opened: true, reused: true };
  }

  const window = new BrowserWindow({
    width: 900,
    height: 760,
    minWidth: 600,
    minHeight: 450,
    backgroundColor: '#fafbfc',
    title: message.subject || '(Sans objet)',
    icon: applicationIcon() || trayIcon(0),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.removeMenu();
  allowExternalLinks(window);
  window.loadFile(path.join(__dirname, '..', 'renderer', 'message-window.html'), {
    query: { id: String(messageId) }
  });
  messageWindows.set(messageId, window);
  updateUnreadBadge();
  window.on('show', updateUnreadBadge);
  window.on('restore', updateUnreadBadge);
  window.on('closed', () => messageWindows.delete(messageId));
  return { opened: true, reused: false };
}

async function refreshLocalEmlFiles() {
  const startedAt = performance.now();
  let imported = 0;
  for (const file of listUnindexedEmlFiles()) {
    try {
      const raw = fs.readFileSync(file.path);
      const parsed = await simpleParser(raw);
      registerLocalEmlFile(file.localFolderId, file.filename, parsed, raw);
      imported += 1;
    } catch (error) {
      console.warn(`Fichier EML ignoré (${file.path}) : ${error.message}`);
    }
  }
  startupMetrics.localScanMs = Math.round(performance.now() - startedAt);
  startupMetrics.localScanFiles = imported;
  return { imported, durationMs: startupMetrics.localScanMs };
}

function scheduleLocalEmlRefresh(sender = null, accountId = null, accountEmail = '', accountDirectory = '') {
  if (localScanPromise) return localScanPromise;
  localScanPromise = new Promise((resolve) => setTimeout(resolve, 150)).then(refreshLocalEmlFiles).then((result) => {
    if (sender && !sender.isDestroyed()) sender.send('local-folders:refreshed', {
      accountId,
      folders: accountId ? listLocalFolders(accountId, accountEmail, accountDirectory) : listLocalFolders(),
      ...result
    });
    updateUnreadBadge();
    return result;
  }).catch((error) => console.warn(`Analyse différée des fichiers EML impossible : ${error.message}`)).finally(() => {
    localScanPromise = null;
  });
  return localScanPromise;
}

app.whenReady().then(async () => {
  if (!hasSingleInstanceLock) return;
  const restore = applyPendingRestore();
  if (restore.restored) console.info(`Sauvegarde restaurée. Copie précédente : ${restore.recoveryPath}`);
  if (isSmokeTest) {
    try {
      if (
        safeExternalUrl('https://example.test/path') !== 'https://example.test/path' ||
        safeExternalUrl('mailto:test@example.test') !== 'mailto:test@example.test' ||
        safeExternalUrl('javascript:alert(1)') !== null ||
        safeExternalUrl('file:///C:/Windows/System32/calc.exe') !== null
      ) throw new Error('Echec du contrôle de sécurité des liens externes.');
      if (trayIcon(12).isEmpty()) throw new Error('Échec de la génération de l’icône avec compteur non lu.');
      if (unreadBadgeIcon(12).isEmpty()) throw new Error('Échec de la génération du badge de mails non lus.');
      if (trayIcon(12).toPNG().equals(trayIcon(13).toPNG()) ||
          trayIcon(0).toPNG().equals(trayIcon(12).toPNG()) ||
          unreadBadgeIcon(12).toPNG().equals(unreadBadgeIcon(13).toPNG()) ||
          unreadBadgeIcon(100).toPNG().equals(unreadBadgeIcon(101).toPNG())) {
        throw new Error('Le badge Windows doit afficher le nombre exact de messages non lus.');
      }
      storeMessage({
        accountId: '__smoke__', remoteId: 'test', folder: 'INBOX',
        subject: 'Test', from: 'Expéditeur <expediteur@exemple.test>', text: 'Test',
        html: '<div style="font-family:Arial;font-size:18px;line-height:1.4;padding:12px;margin:4px;width:80%;border:1px solid #123456;position:fixed"><p style="text-align:center;color:#123456">Contenu sûr</p><font face="Georgia" size="4" color="#654321">Style historique</font></div><script>alert(1)</script><a href="javascript:alert(1)">Lien bloqué</a><a href="https://example.test/path">Lien sûr</a><img src="cid:logo@test" style="width:32px;height:32px"><img src="https://example.test/pixel.png">',
        attachments: [
          { filename: 'test.txt', content: Buffer.from('ok') },
          { filename: 'logo.png', contentType: 'image/png', cid: 'logo@test', content: Buffer.from([137, 80, 78, 71]) }
        ]
      });
      const smokeMessage = getMessage('__smoke__:test');
      const smokeAttachment = getAttachment('__smoke__:test', 0);
      if (
        smokeMessage.attachments.length !== 2 ||
        smokeAttachment.content.toString() !== 'ok' ||
        !smokeMessage.htmlBody.includes('Contenu sûr') ||
         !smokeMessage.htmlBody.includes('text-align:center') ||
        !smokeMessage.htmlBody.includes('font-family:Arial') ||
        !smokeMessage.htmlBody.includes('line-height:1.4') ||
        !smokeMessage.htmlBody.includes('padding:12px') ||
        !smokeMessage.htmlBody.includes('border:1px solid #123456') ||
        !smokeMessage.htmlBody.includes('<font face="Georgia" size="4" color="#654321">') ||
        !smokeMessage.htmlBody.includes('style="width:32px;height:32px"') ||
        !smokeMessage.htmlBody.includes('href="https://example.test/path"') ||
        smokeMessage.htmlBody.includes('position:fixed') ||
         smokeMessage.htmlBody.includes('javascript:') ||
        /<script/i.test(smokeMessage.htmlBody) ||
        !smokeMessage.htmlBody.includes('src="data:image/png;base64,') ||
        !smokeMessage.htmlBody.includes('data-remote-src="https://example.test/pixel.png"') ||
        /<img\s+src="https:\/\/example\.test\/pixel\.png"/i.test(smokeMessage.htmlBody)
      ) {
        throw new Error('Échec du contrôle du contenu des messages.');
      }
      setMessageRead('__smoke__:test', true);
      if (!getMessageReference('__smoke__:test').isRead) {
        throw new Error('Échec du contrôle de l’état lu/non lu.');
      }
      const smokeContact = saveContact({
        name: 'Contact test', email: 'contact@example.test', phone: '0102030405', company: 'Monmail'
      });
      const updatedContact = saveContact({ ...smokeContact, name: 'Contact modifié', notes: 'Note test' });
      if (updatedContact.name !== 'Contact modifié' || listContacts().length !== 1) {
        throw new Error('Échec du contrôle du carnet de contacts.');
      }
      const secondContact = saveContact({ name: 'Deuxième contact', email: 'deuxieme@example.test' });
      const smokeGroup = saveContactGroup('Groupe test', [smokeContact.id, secondContact.id]);
      if (smokeGroup.members.length !== 2 || listContactGroups().length !== 1) {
        throw new Error('Échec du contrôle des groupes de contacts.');
      }
      const editedGroup = saveContactGroup('Groupe modifié', [smokeContact.id, secondContact.id], smokeGroup.id);
      const duplicateContact = saveContact({ name: 'Doublon test', email: 'CONTACT@example.test', notes: 'Note doublon' });
      const mergeResult = mergeDuplicateContacts();
      if (editedGroup.name !== 'Groupe modifié' || mergeResult.merged !== 1 || listContacts().length !== 2) {
        throw new Error('Échec du contrôle de modification des groupes ou de fusion des doublons.');
      }
      if (listContacts().some((contact) => contact.id === duplicateContact.id)) {
        throw new Error('Échec du contrôle de suppression du doublon fusionné.');
      }
      const exportedContacts = listContacts();
      const exportedGroups = listContactGroups();
      const csvExportPath = path.join(app.getPath('userData'), 'contacts-test.csv');
      const vcardExportPath = path.join(app.getPath('userData'), 'contacts-test.vcf');
      fs.writeFileSync(csvExportPath, contactsToCsv(exportedContacts, exportedGroups), 'utf8');
      fs.writeFileSync(vcardExportPath, contactsToVcard(exportedContacts, exportedGroups), 'utf8');
      const csvImportedContact = parseContactFile(csvExportPath).find((contact) => contact.email === 'contact@example.test');
      const vcardImportedContact = parseContactFile(vcardExportPath).find((contact) => contact.email === 'contact@example.test');
      if (
        !csvImportedContact?.groups.includes('Groupe modifié') ||
        !vcardImportedContact?.groups.includes('Groupe modifié')
      ) throw new Error('Échec du contrôle d’export des groupes de contacts.');
      fs.rmSync(csvExportPath, { force: true });
      fs.rmSync(vcardExportPath, { force: true });
      deleteContactGroup(editedGroup.id);
      deleteContact(smokeContact.id);
      deleteContact(secondContact.id);
      if (listContacts().length) throw new Error('Échec du contrôle de suppression du contact.');
      fs.writeFileSync(path.join(app.getPath('userData'), 'composer.json'), JSON.stringify({ signatures: { '__smoke__': '<strong>Signature test</strong>' }, templates: [] }));
      if (getComposerData('__smoke__').signatures[0]?.id !== 'legacy') throw new Error('Échec de la migration d’une ancienne signature.');
      saveSignature('__smoke__', '<strong>Signature test</strong>');
      const template = saveTemplate({ name: 'Modèle test', subject: 'Objet', htmlBody: '<p>Corps</p>' });
      if (getComposerData('__smoke__').signature !== '<strong>Signature test</strong>' || getComposerData('__smoke__').templates.length !== 1) {
        throw new Error('Échec du contrôle des signatures et modèles.');
      }
      deleteTemplate(template.id);
      const signatureResult = saveSignature('__smoke__', { name: 'Signature secondaire', html: 'Autre signature', isDefault: false });
      if (signatureResult.signatures.length !== 2 || signatureResult.signature !== '<strong>Signature test</strong>') throw new Error('Échec des signatures multiples.');
      const secondarySignature = signatureResult.signatures.find(item => item.name === 'Signature secondaire');
      const preferredSignature = saveSignature('__smoke__', { ...secondarySignature, isDefault: true });
      if (preferredSignature.signature !== 'Autre signature') throw new Error('Échec de la signature par défaut.');
      if (deleteSignature('__smoke__', secondarySignature.id).signatures.length !== 1) throw new Error('Échec de la suppression d’une signature.');
      // Les services externes sont simulés avec des données de démonstration.
      const originalFetch = global.fetch;
      try {
        const { safeStorage } = require('electron');
        const encrypted = (await safeStorage.encryptStringAsync('test-token')).toString('base64');
        const clientFile = path.join(app.getPath('userData'), 'google-client-test.json');
        const desktop = { client_id: 'test.apps.googleusercontent.com', client_secret: 'test-only' };
        fs.writeFileSync(clientFile, JSON.stringify({ installed: desktop }));
        const imported = readGoogleClient(clientFile);
        if (imported.clientId !== desktop.client_id || imported.clientSecret !== desktop.client_secret) throw new Error('Import Google incorrect.');
        fs.writeFileSync(clientFile, JSON.stringify({ web: desktop }));
        let rejected = false;
        try { readGoogleClient(clientFile); } catch { rejected = true; }
        if (!rejected) throw new Error('Client Google web accepté à tort.');
        fs.unlinkSync(clientFile);
        fs.writeFileSync(path.join(app.getPath('userData'), 'google-integration.json'), JSON.stringify({
          email: 'google@example.test', clientId: 'test-client', accessToken: encrypted, refreshToken: encrypted,
          expiresAt: Date.now() + 3600000, contactLinks: {}
        }));
        const remotePeople = [{
          resourceName: 'people/test', names: [{ displayName: 'Contact Google' }],
          emailAddresses: [{ value: 'google-contact@example.test' }], phoneNumbers: [{ value: '0102030405' }, { value: '0203040506' }],
          metadata: { sources: [{ type: 'CONTACT', id: 'test', etag: 'etag' }] }
        }];
        const requests = [];
        global.fetch = async (url, options = {}) => {
          const address = new URL(url);
          requests.push({ address, options });
          let response;
          if (address.pathname === '/v2/check') response = { matches: [{ offset: 0, length: 3, message: 'Correction test', replacements: [{ value: 'Bon' }] }] };
          else if (address.pathname === '/translate') response = { translatedText: 'Bonjour' };
          else if (address.pathname.endsWith('/calendarList')) response = { items: [{ id: 'primary', summary: 'Agenda test', primary: true, accessRole: 'owner' }] };
          else if (address.pathname.endsWith('/events') && options.method === 'POST') response = { id: 'event-test', summary: 'Rendez-vous test' };
          else if (address.pathname.endsWith('/events')) response = { items: [{ id: 'event-test', summary: 'Rendez-vous test', start: { dateTime: '2026-12-21T09:00:00Z' }, extendedProperties: { private: { monmailMessageId: '__smoke__:test' } } }] };
          else if (address.pathname.endsWith('/connections')) response = { connections: remotePeople };
          else if (address.pathname.endsWith(':updateContact')) {
            const body = JSON.parse(options.body);
            if (address.searchParams.get('updatePersonFields') !== 'phoneNumbers' || body.phoneNumbers.length !== 2) throw new Error('Une modification locale ne doit pas écraser les autres champs Google.');
            remotePeople[0].phoneNumbers = body.phoneNumbers;
            response = remotePeople[0];
          }
          else if (address.pathname.endsWith(':createContact')) response = { resourceName: 'people/local-test', ...JSON.parse(options.body) };
          else throw new Error('Requête externe imprévue durant le test.');
          return new Response(JSON.stringify(response), { status: 200 });
        };
        const correction = await checkGrammar('Bno', 'https://api.languagetool.org/v2/check');
        if (correction[0]?.replacements[0] !== 'Bon') throw new Error('Échec du correcteur grammatical.');
        await saveTranslationKey('translation-test', 'http://127.0.0.1:5000/translate');
        if (await translateText('Hello', 'fr', 'http://127.0.0.1:5000/translate') !== 'Bonjour' ||
            JSON.parse(requests.at(-1).options.body).api_key !== 'translation-test') throw new Error('Échec du service de traduction.');
        await saveTranslationKey('');
        if (!googleState().calendar || !googleState().contacts || Object.keys(googleState()).some(key => /token|secret/i.test(key))) throw new Error('État Google historique incorrect.');
        const calendars = await listCalendars();
        const events = await listCalendarEvents('primary', '2026-12-01', '2027-01-01');
        const created = await createCalendarEvent({ calendarId: 'primary', title: 'Rendez-vous test', start: '2026-12-21T09:00:00Z', end: '2026-12-21T10:00:00Z', reminder: 10, messageId: '__smoke__:test' });
        const eventRequest = JSON.parse(requests.at(-1).options.body);
        if (!calendars[0]?.writable || events[0]?.messageId !== '__smoke__:test' || created.id !== 'event-test' ||
            eventRequest.reminders.overrides[0].minutes !== 10 || eventRequest.extendedProperties.private.monmailMessageId !== '__smoke__:test') throw new Error('Échec du calendrier Google.');
        const simulatedFetch = global.fetch;
        for (const [reason, expected] of [['SERVICE_DISABLED', 'People API est désactivée'], ['ACCESS_TOKEN_SCOPE_INSUFFICIENT', 'Autorisation insuffisante']]) {
          global.fetch = async () => new Response(JSON.stringify({ error: {
            message: 'information interne', details: [{ reason }]
          } }), { status: 403 });
          await require('node:assert/strict').rejects(syncGoogleContacts(false),
            error => error.message.includes(expected) && !error.message.includes('information interne'));
        }
        global.fetch = simulatedFetch;
        const firstSync = await syncGoogleContacts(false);
        const secondSync = await syncGoogleContacts(false);
        if (firstSync.imported !== 1 || secondSync.imported !== 0 || listContacts().length !== 1) throw new Error('Échec de la synchronisation sans doublons.');
        saveContact({ ...listContacts()[0], phone: '0304050607' });
        if ((await syncGoogleContacts(true)).uploaded !== 1 || remotePeople[0].phoneNumbers[0].value !== '0304050607') throw new Error('Échec de la mise à jour des contacts Google.');
        remotePeople[0].names[0].displayName = 'Contact Google modifié';
        if ((await syncGoogleContacts(false)).updated !== 1 || listContacts()[0].name !== 'Contact Google modifié') throw new Error('Échec de la récupération des modifications Google.');
        const localContact = saveContact({ name: 'Contact local', email: 'local-contact@example.test' });
        if ((await syncGoogleContacts(true)).uploaded !== 1) throw new Error('Échec de la synchronisation vers Google.');
        deleteContact(localContact.id);
        deleteContact(listContacts()[0].id);
      } finally {
        global.fetch = originalFetch;
        googleDisconnect();
        await saveTranslationKey('');
      }
      const localFolder = createLocalFolder('Archives test');
      setLocalFolderColor(localFolder.id, 'pink');
      if (listLocalFolders().find((folder) => folder.id === localFolder.id)?.color !== 'pink') {
        throw new Error('Échec de la couleur rose des dossiers locaux.');
      }
      setLocalFolderColor(localFolder.id, 'cyan');
      if (listLocalFolders().find((folder) => folder.id === localFolder.id)?.color !== 'cyan') {
        throw new Error('Échec de la couleur turquoise des dossiers locaux.');
      }
      setLocalFolderColor(localFolder.id, 'purple');
      const localCopy = copyMessageToLocal('__smoke__:test', localFolder.id);
      const transferSample = getTransferMessage(localCopy.id);
      const transferSource = await simpleParser(transferSample.raw);
      if (transferSource.subject !== 'Test' || transferSource.attachments.length !== 2) throw new Error('Échec de la reconstruction du message pour le transfert.');
      if (
        listMessages('__local__', `local:${localFolder.id}`).length !== 1 ||
        listLocalFolders().find((folder) => folder.id === localFolder.id)?.color !== 'purple' ||
        getMessage(localCopy.id).attachments.length !== 2 ||
        !fs.existsSync(localCopy.path) ||
        path.extname(localCopy.path).toLocaleLowerCase('en') !== '.eml'
      ) {
        throw new Error('Échec du contrôle de copie dans un dossier local.');
      }
      renameLocalFolder(localFolder.id, 'Archives renommées');
      const renamedFolder = listLocalFolders().find((folder) => folder.id === localFolder.id);
      if (renamedFolder?.name !== 'Archives renommées' || !fs.existsSync(renamedFolder.path)) throw new Error('Échec du renommage d’un dossier local.');
      const duplicatedTree = duplicateLocalFolderTree(localFolder.id);
      if (duplicatedTree.folderCount !== 1 || listMessages('__local__', `local:${duplicatedTree.folder.id}`).length !== 1) throw new Error('Échec de la duplication d’un dossier local.');
      const advancedResults = searchMessages({ sender: 'exemple.test', hasAttachments: true, readState: 'read' });
      if (!advancedResults.some((message) => message.id === '__smoke__:test') || !advancedResults.every((message) => message.attachmentCount > 0)) throw new Error('Échec de la recherche avancée.');
      const unreadBefore = countUnreadMessages();
      setMessageRead(localCopy.id, false);
      if (countUnreadMessages() !== unreadBefore) throw new Error('Une copie locale est incluse dans le compteur de réception.');
      setMessageRead(localCopy.id, true);
      setMessageRead('__smoke__:test', false);
      if (countUnreadMessages() !== unreadBefore + 1) throw new Error('Échec du compteur de messages non lus.');
      setMessageRead('__smoke__:test', true);
      if (countUnreadMessages() !== unreadBefore) throw new Error('Le compteur non lu inclut encore un message marqué comme lu.');
      const unreadTrashId = storeMessage({ accountId: '__smoke__', remoteId: 'unread-trash', folder: 'Trash', isRead: false });
      if (countUnreadMessages() !== unreadBefore) throw new Error('La corbeille est incluse dans le compteur de réception.');
      removeLocalMessage(unreadTrashId);
      const popMessage = { accountId: '__smoke_pop__', remoteId: 'pop-read', folder: 'INBOX', isRead: false, preserveRead: true };
      const popId = storeMessage(popMessage);
      if (countUnreadMessages() !== unreadBefore + 1) throw new Error('Un nouveau message POP3 ne figure pas dans le compteur.');
      setMessageRead(popId, true);
      storeMessage(popMessage);
      if (countUnreadMessages() !== unreadBefore) throw new Error('La synchronisation POP3 rétablit incorrectement l’état non lu.');
      removeLocalMessage(popId);
      deleteLocalFolderTree(duplicatedTree.folder.id);
      const copiedFolder = copyStoredFolderToLocal('__smoke__', 'INBOX', 'Dossier complet test');
      if (
        copiedFolder.messageCount !== 1 ||
        listMessages('__local__', `local:${copiedFolder.id}`).length !== 1 ||
        fs.readdirSync(copiedFolder.path).filter((name) => path.extname(name).toLocaleLowerCase('en') === '.eml').length !== 1
      ) {
        throw new Error('Échec du contrôle de copie complète d’un dossier.');
      }
      storeMessage({
        accountId: '__smoke_tree__', remoteId: 'root-test', folder: 'INBOX',
        subject: 'Message racine', text: 'Conserver dans la racine'
      });
      storeMessage({
        accountId: '__smoke_tree__', remoteId: 'child-test', folder: 'INBOX/Sous-dossier',
        subject: 'Message enfant', text: 'Conserver dans le sous-dossier'
      });
      const copiedTree = copyStoredFolderTreeToLocal('__smoke_tree__', [
        { sourcePath: 'INBOX', parentSourcePath: null, name: 'Arbre complet test' },
        { sourcePath: 'INBOX/Sous-dossier', parentSourcePath: 'INBOX', name: 'Sous-dossier' },
        { sourcePath: 'INBOX/Sous-dossier/Vide', parentSourcePath: 'INBOX/Sous-dossier', name: 'Vide' }
      ]);
      const copiedTreeFolders = listLocalFolders();
      const copiedTreeChild = copiedTreeFolders.find((folder) => folder.parentId === copiedTree.folder.id && folder.name === 'Sous-dossier');
      const copiedTreeLeaf = copiedTreeFolders.find((folder) => folder.parentId === copiedTreeChild?.id && folder.name === 'Vide');
      if (
        copiedTree.folderCount !== 3 ||
        copiedTree.totalMessages !== 2 ||
        !copiedTreeChild ||
        !copiedTreeLeaf ||
        path.dirname(copiedTreeChild.path) !== copiedTree.folder.path ||
        path.dirname(copiedTreeLeaf.path) !== copiedTreeChild.path ||
        listMessages('__local__', `local:${copiedTreeChild.id}`).length !== 1
      ) {
        throw new Error('Échec du contrôle de copie récursive d’un dossier.');
      }
      const treeRoot = createLocalFolder('Branche test');
      const treeTarget = createLocalFolder('Cible test');
      const treeChild = createLocalFolder('Sous-dossier test', treeRoot.id);
      if (path.dirname(treeChild.path) !== treeRoot.path || treeChild.parentId !== treeRoot.id) {
        throw new Error('Échec du contrôle de création d’un sous-dossier Windows.');
      }
      moveLocalFolder(treeChild.id, treeTarget.id);
      const movedChild = listLocalFolders().find((folder) => folder.id === treeChild.id);
      if (!movedChild || movedChild.parentId !== treeTarget.id || path.dirname(movedChild.path) !== treeTarget.path) {
        throw new Error('Échec du contrôle de déplacement d’un sous-dossier Windows.');
      }
      deleteLocalFolder(treeChild.id);
      deleteLocalFolder(treeRoot.id);
      deleteLocalFolder(treeTarget.id);
      deleteLocalFolder(copiedTreeLeaf.id);
      deleteLocalFolder(copiedTreeChild.id);
      deleteLocalFolder(copiedTree.folder.id);
      removeLocalMessage('__smoke__:test');
      removeLocalMessage('__smoke_tree__:root-test');
      removeLocalMessage('__smoke_tree__:child-test');
      if (listMessages('__smoke__', 'INBOX').length) {
        throw new Error('Échec du contrôle de suppression locale du message.');
      }
      deleteLocalFolder(localFolder.id);
      deleteLocalFolder(copiedFolder.id);
      if (
        listLocalFolders().some((folder) => folder.id === localFolder.id) ||
        fs.existsSync(localFolder.path) ||
        fs.existsSync(copiedFolder.path)
      ) {
        throw new Error('Échec du contrôle de suppression du dossier local.');
      }
      const smokeAccount = await saveAccount({
        name: 'Compte test', email: 'test@example.test', protocol: 'imap',
        incomingHost: 'imap.example.test', incomingPort: 993, incomingSecure: true,
        outgoingHost: 'smtp.example.test', outgoingPort: 465, outgoingSecure: true,
        username: 'test@example.test', password: 'secret-test'
      });
      const updatedAccount = await saveAccount({
        ...smokeAccount, name: 'Compte modifié', password: '', saveSentOnServer: true
      });
      if (updatedAccount.name !== 'Compte modifié' || (await getAccountWithPassword(smokeAccount.id)).password !== 'secret-test') {
        throw new Error('Échec du contrôle de modification du compte.');
      }
      const replyId = storeMessage({
        accountId: smokeAccount.id, remoteId: 'reply-all-test', folder: 'INBOX',
        subject: 'Réunion', from: 'sender@example.test', to: 'test@example.test, autre@example.test',
        raw: Buffer.from('From: sender@example.test\r\nReply-To: reply@example.test\r\nTo: test@example.test, autre@example.test\r\nCc: Autre@example.test, copie@example.test\r\nBcc: secret@example.test\r\n\r\nMessage'),
        text: 'Message'
      });
      const replyDraft = await prepareReplyAll(replyId);
      if (replyDraft.accountId !== smokeAccount.id || replyDraft.to !== 'reply@example.test, autre@example.test' ||
          replyDraft.cc !== 'copie@example.test' || replyDraft.subject !== 'Re: Réunion') {
        throw new Error('Échec de la réponse à tous (Reply-To, Cc et doublons).');
      }
      for (let index = 1; index <= 501; index += 1) {
        storeMessage({ accountId: smokeAccount.id, folder: 'Trash', remoteId: `imap-Trash-${index}`, subject: 'Test corbeille' });
      }
      if (listMessages(smokeAccount.id, 'Trash').length !== 100 || listMessages(smokeAccount.id, 'Trash', null).length !== 501) {
        throw new Error('Échec du chargement complet d’un dossier.');
      }
      // Simule uniquement les commandes IMAP. Aucun serveur de messagerie n’est contacté.
      const { ImapFlow } = require('imapflow');
      const remainingUids = new Set(Array.from({ length: 501 }, (_, index) => index + 1));
      const deletedBatches = [];
      let appendedMessage;
      const mockMethods = {
        async connect() {},
        async logout() {},
        async fetchOne() { return false; },
        async append(folder, raw, flags) {
          appendedMessage = { folder, raw: Buffer.from(raw), flags };
          return { uid: 42 };
        },
        async list() { return [{ path: 'Trash', specialUse: '\\Trash' }]; },
        async getMailboxLock(folder) {
          if (folder !== 'Trash') throw new Error('Mauvais dossier IMAP.');
          return { release() {} };
        },
        async search() { return [...remainingUids]; },
        async messageMove(range, destination, options) {
          if (range !== '1' || destination !== 'INBOX' || !options.uid) throw new Error('Déplacement simulé incorrect.');
          return { uidValidity: 43n, uidMap: new Map([[1, 7]]) };
        },
        async messageDelete(range, options) {
          if (!options.uid) throw new Error('Suppression sans UID.');
          const batch = range.split(',').map(Number);
          deletedBatches.push(batch.length);
          batch.forEach((uid) => remainingUids.delete(uid));
          return true;
        }
      };
      const originalMethods = Object.fromEntries(Object.keys(mockMethods).map((name) => [name, ImapFlow.prototype[name]]));
      const nodemailer = require('nodemailer');
      const createTransport = nodemailer.createTransport;
      const testAccount = await getAccountWithPassword(smokeAccount.id);
      try {
        Object.assign(ImapFlow.prototype, mockMethods);
        const transfer = transferSample;
        const appender = await openRemoteAppender(testAccount);
        try { await appender.append('INBOX', transfer); }
        finally { await appender.close(); }
        if (appendedMessage?.folder !== 'INBOX' || !appendedMessage.raw.equals(transfer.raw) ||
            appendedMessage.flags.includes('\\Seen') !== transfer.isRead) throw new Error('Échec du transfert IMAP simulé.');
        let wrongFolderRejected = false;
        try { await emptyRemoteTrash(testAccount, 'INBOX'); } catch { wrongFolderRejected = true; }
        const emptied = await emptyRemoteTrash(testAccount, 'Trash');
        if (!wrongFolderRejected || emptied.deleted !== 501 || emptied.remaining !== 0 ||
            JSON.stringify(deletedBatches) !== '[500,1]' || listMessages(smokeAccount.id, 'Trash', null).length ||
            !getMessage(replyId)) throw new Error('Échec du vidage complet de la corbeille.');
        ImapFlow.prototype.getMailboxLock = async function () {
          this.mailbox = { uidValidity: 42n };
          return { release() {} };
        };
        const undoReference = { folder: 'Trash', remoteId: 'imap-Trash-1' };
        const restored = await applyRemoteMessageBatch(testAccount, [undoReference], 'INBOX', '42');
        if (restored.uidValidity !== '43' || restored.movedUids[0] !== 7) throw new Error('Échec de la correspondance des UID lors d’un déplacement.');
        await applyRemoteMessageBatch(testAccount, [undoReference], 'INBOX', '41').then(
          () => { throw new Error('Une UIDVALIDITY modifiée doit empêcher l’annulation.'); },
          error => { if (!error.message.includes('Le dossier a changé')) throw error; }
        );
        let smtpAccepted = true;
        let searchResult = [];
        let appendedCount = 0;
        let appendFailure = false;
        let delivered;
        let searchedMessageId;
        nodemailer.createTransport = options => options.streamTransport ? createTransport(options) : {
          async sendMail(mail) {
            delivered = mail;
            return { accepted: smtpAccepted ? ['destinataire@example.test'] : [], rejected: [] };
          },
          close() {}
        };
        Object.assign(ImapFlow.prototype, {
          async list() { return [{ path: 'Dossiers/Envoyés', specialUse: '\\Sent' }]; },
          async getMailboxLock(_folder, options) {
            if (options?.readOnly) throw new Error('Dossier ouvert en lecture seule.');
            return { release() {} };
          },
          async search(criteria) { searchedMessageId = criteria.header['Message-ID']; return searchResult; },
          async fetchOne(uid, _query, options) {
            if (uid !== 42 || !options.uid) throw new Error('La copie doit être relue avec son UID.');
            return { uid, source: delivered.raw, flags: new Set(['\\Seen']) };
          },
          async append(folder, raw, flags) {
            if (folder !== 'Dossiers/Envoyés' || !raw.equals(delivered.raw) || !flags.includes('\\Seen')) throw new Error('Copie IMAP incorrecte.');
            if (appendFailure) throw Object.assign(new Error('Command failed'), { responseText: 'Quota dépassé' });
            appendedCount++;
            return { uid: 42 };
          }
        });
        if (smokeAccount.saveSentOnServer || !testAccount.saveSentOnServer) throw new Error('Échec de la persistance du réglage Envoyés.');
        const outgoing = { to: 'destinataire@example.test', bcc: 'copie-cachee@example.test', subject: 'Test Envoyés', body: 'Envoi simulé' };
        const draft = saveDraft({ ...outgoing, accountId: testAccount.id });
        if (getDraft(draft.id).recipientsBcc !== outgoing.bcc) throw new Error('Échec de la sauvegarde du champ Cci.');
        deleteDraft(draft.id);
        const archived = await sendMessage(testAccount, outgoing);
        const sentMime = await simpleParser(delivered.raw);
        if (sentMime.bcc || !delivered.envelope.to.includes(outgoing.bcc)) throw new Error('Le champ Cci doit rester dans l’enveloppe SMTP.');
        if (archived.serverCopy !== 'saved' || archived.serverCopyFolder !== 'Dossiers/Envoyés' ||
            !archived.serverCopyCached || listMessages(testAccount.id, 'Dossiers/Envoyés')[0]?.subject !== outgoing.subject ||
            searchedMessageId !== sentMime.messageId || appendedCount !== 1) throw new Error('Échec du classement ou de l’affichage chez le fournisseur.');
        searchResult = [42];
        if ((await sendMessage(testAccount, outgoing)).serverCopy !== 'existing' || appendedCount !== 1) throw new Error('Un message déjà présent ne doit pas être dupliqué.');
        searchResult = false;
        const failedCopy = await sendMessage(testAccount, outgoing);
        if (!failedCopy.serverCopyError || failedCopy.accepted.length !== 1 || appendedCount !== 1) throw new Error('L’échec IMAP doit rester distinct de la réussite SMTP.');
        searchResult = [];
        appendFailure = true;
        const refusedAppend = await sendMessage(testAccount, outgoing);
        if (refusedAppend.serverCopyError !== 'Copie dans « Dossiers/Envoyés » — Quota dépassé' ||
            refusedAppend.accepted.length !== 1 || appendedCount !== 1) throw new Error('Le refus de copie doit conserver le détail retourné par le serveur.');
        appendFailure = false;
        smtpAccepted = false;
        searchResult = [];
        await sendMessage(testAccount, outgoing).then(
          () => { throw new Error('Un envoi refusé doit rester en échec.'); },
          error => { if (!error.message.includes('aucun destinataire')) throw error; }
        );
        if (appendedCount !== 1) throw new Error('Un message refusé ne doit pas être classé.');
      } finally {
        Object.assign(ImapFlow.prototype, originalMethods);
        nodemailer.createTransport = createTransport;
      }
      const sentAttachmentPath = path.join(app.getPath('userData'), 'piece-jointe-envoyee.txt');
      fs.writeFileSync(sentAttachmentPath, 'Pièce jointe envoyée', 'utf8');
      const sentCopy = storeSentMessage(smokeAccount, {
        to: 'destinataire@example.test',
        cc: 'copie@example.test',
        subject: 'Message envoyé test',
        body: 'Copie locale du message envoyé',
        htmlBody: '<p>Copie locale du <strong>message envoyé</strong></p>',
        attachments: [{ path: sentAttachmentPath }]
      });
      const sentFolder = listLocalFolders(smokeAccount.id, smokeAccount.email, smokeAccount.localDirectory)
        .find((folder) => folder.id === sentCopy.folderId);
      const storedSentMessage = getMessage(sentCopy.id);
      if (
        sentFolder?.name !== 'Envoyés' ||
        storedSentMessage.subject !== 'Message envoyé test' ||
        storedSentMessage.attachments.length !== 1 ||
        !fs.existsSync(sentCopy.path)
      ) {
        throw new Error('Échec du contrôle de la copie des messages envoyés.');
      }
      removeLocalMessage(sentCopy.id);
      fs.rmSync(sentAttachmentPath, { force: true });
      const smokeTodo = saveTodo({
        title: 'TODO partagée', category: 'Test', description: 'Description issue d’une idée',
        sourceIdeaId: '11111111-1111-4111-8111-111111111111'
      }, smokeAccount.localDirectory);
      if (
        Object.hasOwn(smokeTodo, 'priority') ||
        smokeTodo.description !== 'Description issue d’une idée' ||
        smokeTodo.sourceIdeaId !== '11111111-1111-4111-8111-111111111111' ||
        !listTodos(smokeAccount.localDirectory).some((todo) => todo.id === smokeTodo.id) ||
        !fs.existsSync(path.join(smokeAccount.localDirectory, 'todos.json')) ||
        !fs.existsSync(path.join(smokeAccount.localDirectory, 'TODO.md'))
      ) {
        throw new Error('Échec du contrôle de stockage de la TODO dans le dossier local du compte.');
      }
      deleteTodo(smokeTodo.id, smokeAccount.localDirectory);
      if (listTodos(smokeAccount.localDirectory).some((todo) => todo.id === smokeTodo.id)) {
        throw new Error('Échec du contrôle de suppression définitive d’une tâche TODO.');
      }
      deleteAccountMessages(smokeAccount.id);
      deleteAccount(smokeAccount.id);
      if (listAccounts().some((account) => account.id === smokeAccount.id)) {
        throw new Error('Échec du contrôle de suppression du compte.');
      }
      const oauthAccount = await saveAccount({
        name: 'OAuth test', email: 'oauth@example.test', protocol: 'imap', authType: 'oauth2', oauthProvider: 'google',
        oauthClientId: 'client-test', oauthTenant: '', accessToken: 'access-test', refreshToken: 'refresh-test', expiresAt: Date.now() + 3600000,
        incomingHost: 'imap.gmail.com', incomingPort: 993, incomingSecure: true,
        outgoingHost: 'smtp.gmail.com', outgoingPort: 465, outgoingSecure: true, username: 'oauth@example.test'
      });
      const oauthCredentials = await getAccountWithPassword(oauthAccount.id);
      if (oauthCredentials.accessToken !== 'access-test' || listAccounts().find((account) => account.id === oauthAccount.id)?.accessToken) throw new Error('Échec du stockage chiffré OAuth2.');
      deleteAccount(oauthAccount.id);
      storeMessage({ accountId: '__conversation__', remoteId: 'one', folder: 'INBOX', subject: 'Sujet commun', text: 'Premier' });
      storeMessage({ accountId: '__conversation__', remoteId: 'two', folder: 'INBOX', subject: 'Re: Sujet commun', text: 'Réponse' });
      const conversationMessages = listMessages('__conversation__', 'INBOX');
      if (conversationMessages.length !== 2 || conversationMessages[0].conversationKey !== conversationMessages[1].conversationKey) throw new Error('Échec du regroupement par conversation.');
      deleteAccountMessages('__conversation__');
      storeMessage({
        accountId: '__migration__', remoteId: 'test', folder: 'INBOX',
        subject: 'Migration', text: 'Conserver ce message'
      });
      const migrationFolder = createLocalFolder('Migration locale');
      copyMessageToLocal('__migration__:test', migrationFolder.id);
      const migration = changeDataDirectory(path.join(app.getPath('userData'), 'stockage-test'));
      const smokeAppearanceDirectory = path.join(app.getPath('userData'), 'appearance');
      fs.mkdirSync(smokeAppearanceDirectory, { recursive: true });
      fs.writeFileSync(path.join(smokeAppearanceDirectory, 'background.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'));
      saveSettings({ autoSyncMinutes: 5, notificationsEnabled: false, fontSize: 14, interfaceSkin: 'graphite', interfaceColor: '#d04f85', cornerRadius: 22, backgroundImage: 'background.png', backgroundDim: 35, minimizeToTray: true, groupConversations: false, toolbarShortcuts: ['compose', 'sent', 'contacts'], autoUpdateEnabled: false });
      const legacySettings = { ...getSettings(), interfaceSkin: 'steel' };
      delete legacySettings.interfaceLayout;
      fs.writeFileSync(path.join(app.getPath('userData'), 'settings.json'), JSON.stringify(legacySettings), 'utf8');
      if (getSettings().interfaceLayout !== 'compact') throw new Error('Échec de la migration de la disposition Bleu acier.');
      const compactGraphite = saveSettings({ interfaceSkin: 'graphite' });
      if (compactGraphite.interfaceLayout !== 'compact' || compactGraphite.interfaceSkin !== 'graphite') {
        throw new Error('Échec de la sauvegarde indépendante de la palette.');
      }
      const standardSteel = saveSettings({ interfaceLayout: 'standard', interfaceSkin: 'steel' });
      if (standardSteel.interfaceLayout !== 'standard' || standardSteel.interfaceSkin !== 'steel') {
        throw new Error('Échec de la sauvegarde indépendante de la disposition.');
      }
      saveSettings({ interfaceSkin: 'graphite' });
      fs.writeFileSync(path.join(app.getPath('userData'), 'folder-colors-preset.json'), JSON.stringify({
        id: 'smoke-palette',
        requiredRoots: ['Groupe test', 'Projets test'],
        rules: [
          { path: [], color: 'green' },
          { path: ['Groupe test'], color: 'blue', descendants: true },
          { path: ['Groupe test', 'Sous groupe'], color: 'pink', descendants: true },
          { path: ['Projets test'], color: 'gray' },
          { path: ['Autre'], color: 'navy' }
        ]
      }), 'utf8');
      if (getFolderColorPreset()?.id !== 'smoke-palette') throw new Error('Échec du chargement de la palette locale.');
      const externalEmlPath = path.join(getLocalFolderPath(migrationFolder.id), 'message-externe.eml');
      fs.writeFileSync(
        externalEmlPath,
        'From: externe@example.test\r\nTo: test@example.test\r\nSubject: Message externe\r\n\r\nImport Windows',
        'utf8'
      );
      await refreshLocalEmlFiles();
      if (
        !migration.changed ||
        listMessages('__migration__', 'INBOX').length !== 1 ||
        !fs.existsSync(migrationFolder.path) ||
        listMessages('__local__', `local:${migrationFolder.id}`).length !== 2 ||
        getSettings().autoSyncMinutes !== 5 ||
        getSettings().notificationsEnabled !== false ||
        getSettings().fontSize !== 14 ||
        getSettings().interfaceSkin !== 'graphite' ||
        getSettings().interfaceColor !== '#d04f85' ||
        getSettings().cornerRadius !== 22 ||
        getSettings().backgroundImage !== 'background.png' ||
        getSettings().backgroundDim !== 35 ||
        getSettings().minimizeToTray !== true ||
        getSettings().groupConversations !== false ||
        getSettings().toolbarShortcuts.join(',') !== 'compose,sent,contacts' ||
        getSettings().autoUpdateEnabled !== false
      ) {
        throw new Error('Échec du contrôle de migration des paramètres et du stockage.');
      }
      fs.rmSync(externalEmlPath, { force: true });
      checkpointDatabase();
      saveTodo({ title: 'Sauvegarde TODO', category: 'Test' });
      const smokeBackup = createBackup(app.getPath('userData'));
      if (
        !fs.existsSync(path.join(smokeBackup.path, 'manifest.json')) ||
        !fs.existsSync(path.join(smokeBackup.path, 'donnees', 'messages.sqlite')) ||
        !fs.existsSync(path.join(smokeBackup.path, 'profil', 'appearance', 'background.png')) ||
        !fs.existsSync(path.join(smokeBackup.path, 'profil', 'folder-colors-preset.json')) ||
        !fs.existsSync(path.join(smokeBackup.path, 'profil', 'todos.json')) ||
        !fs.existsSync(path.join(smokeBackup.path, 'profil', 'TODO.md'))
      ) throw new Error('Échec de la sauvegarde complète.');
      fs.rmSync(smokeBackup.path, { recursive: true, force: true });
      listLocalFolders();
      if (listMessages('__local__', `local:${migrationFolder.id}`).length !== 1) {
        throw new Error('Échec du contrôle de suppression d’un fichier EML depuis Windows.');
      }
    } catch (error) {
      console.error(error);
      process.exitCode = 1;
      app.quit();
      return;
    }
  }
  ipcMain.handle('accounts:list', () => listAccounts());
  ipcMain.handle('accounts:save', (_event, account) => saveAccount(account));
  ipcMain.handle('accounts:test', async (_event, account) => {
    const needsStoredCredentials = account.id && (
      (account.authType !== 'oauth2' && !String(account.password || '').length) ||
      (account.authType === 'oauth2' && !String(account.accessToken || '').length)
    );
    const storedAccount = needsStoredCredentials ? await getAccountWithPassword(account.id) : null;
    const testedAccount = storedAccount ? {
      ...storedAccount,
      ...account,
      password: account.password || storedAccount.password,
      accessToken: account.accessToken || storedAccount.accessToken
    } : account;
    validateAccount(testedAccount);
    return testConfiguration(testedAccount);
  });
  ipcMain.handle('oauth2:authorize', (_event, values) => authorizeOAuth(values));
  ipcMain.handle('accounts:delete', async (_event, accountId) => {
    const account = await getAccountWithPassword(accountId);
    const removedMessages = deleteAccountMessages(account.id);
    deleteAccount(account.id);
    updateUnreadBadge();
    return { deleted: true, removedMessages };
  });
  ipcMain.handle('contacts:list', () => listContacts());
  ipcMain.handle('google:state', () => googleState());
  ipcMain.handle('google:cloud', (_event, page) => shell.openExternal(page === 'people'
    ? 'https://console.cloud.google.com/apis/library/people.googleapis.com'
    : 'https://console.cloud.google.com/'));
  ipcMain.handle('google:connect', (event, values) => googleConnect(values, BrowserWindow.fromWebContents(event.sender)));
  ipcMain.handle('google:disconnect', () => googleDisconnect());
  ipcMain.handle('google:calendars', () => listCalendars());
  ipcMain.handle('google:events', (_event, calendarId, from, to) => listCalendarEvents(calendarId, from, to));
  ipcMain.handle('google:create-event', (_event, values) => createCalendarEvent(values));
  ipcMain.handle('google:sync-contacts', (_event, upload) => syncGoogleContacts(upload === true));
  ipcMain.handle('contacts:save', (_event, contact) => saveContact(contact));
  ipcMain.handle('contacts:delete', (_event, contactId) => deleteContact(contactId));
  ipcMain.handle('contact-groups:list', () => listContactGroups());
  ipcMain.handle('contact-groups:save', (_event, name, contactIds, groupId) => saveContactGroup(name, contactIds, groupId));
  ipcMain.handle('contact-groups:delete', (_event, groupId) => deleteContactGroup(groupId));
  ipcMain.handle('contacts:merge-duplicates', () => mergeDuplicateContacts());
  ipcMain.handle('contacts:export', async (event, format = 'csv') => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const useVcard = format === 'vcf';
    const result = await dialog.showSaveDialog(owner, {
      title: 'Exporter les contacts',
      defaultPath: `contacts-monmail.${useVcard ? 'vcf' : 'csv'}`,
      filters: [{ name: useVcard ? 'vCard' : 'CSV', extensions: [useVcard ? 'vcf' : 'csv'] }]
    });
    if (result.canceled || !result.filePath) return { exported: false };
    const contacts = listContacts();
    const groups = listContactGroups();
    fs.writeFileSync(result.filePath, useVcard ? contactsToVcard(contacts, groups) : contactsToCsv(contacts, groups), 'utf8');
    return { exported: true, count: contacts.length, groupCount: groups.length, path: result.filePath };
  });
  ipcMain.handle('contacts:import', async (event) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, {
      title: 'Importer des contacts', properties: ['openFile'],
      filters: [{ name: 'Contacts CSV ou vCard', extensions: ['csv', 'vcf'] }]
    });
    if (result.canceled || !result.filePaths[0]) return { imported: false, count: 0 };
    const imported = parseContactFile(result.filePaths[0]);
    const existing = new Map(listContacts().map((contact) => [contact.email.toLocaleLowerCase('fr'), contact]));
    const groupMembers = new Map();
    let count = 0;
    for (const contact of imported) {
      const previous = existing.get(contact.email.toLocaleLowerCase('fr'));
      const saved = saveContact({
        ...previous, ...contact,
        id: previous?.id || '',
        name: contact.name || previous?.name || contact.email,
        phone: contact.phone || previous?.phone || '',
        company: contact.company || previous?.company || '',
        notes: contact.notes || previous?.notes || ''
      });
      existing.set(saved.email.toLocaleLowerCase('fr'), saved);
      for (const groupName of contact.groups || []) {
        const key = groupName.toLocaleLowerCase('fr');
        if (!groupMembers.has(key)) groupMembers.set(key, { name: groupName, ids: new Set() });
        groupMembers.get(key).ids.add(saved.id);
      }
      count += 1;
    }
    const existingGroups = new Map(listContactGroups().map((group) => [group.name.toLocaleLowerCase('fr'), group]));
    let groupCount = 0;
    for (const [key, importedGroup] of groupMembers) {
      const previous = existingGroups.get(key);
      const contactIds = new Set([...(previous?.members || []).map((member) => member.id), ...importedGroup.ids]);
      if (contactIds.size < 2) continue;
      saveContactGroup(previous?.name || importedGroup.name, [...contactIds], previous?.id || null);
      groupCount += 1;
    }
    return { imported: true, count, groupCount };
  });
  const todoDirectoryForAccount = (accountId) => listAccounts().find((account) => account.id === String(accountId || ''))?.localDirectory || '';
  ipcMain.handle('todos:list', (_event, accountId) => listTodos(todoDirectoryForAccount(accountId)));
  ipcMain.handle('todos:save', (_event, accountId, todo) => saveTodo(todo, todoDirectoryForAccount(accountId)));
  ipcMain.handle('todos:delete', (_event, accountId, todoId) => deleteTodo(todoId, todoDirectoryForAccount(accountId)));
  ipcMain.handle('ideas:list', (_event, owned) => listIdeas(owned));
  ipcMain.handle('ideas:create', (_event, idea) => createIdea(idea));
  ipcMain.handle('ideas:can-admin', () => canAdministerIdeas());
  ipcMain.handle('ideas:admin-state', () => ideasAdminState());
  ipcMain.handle('ideas:admin-login', (_event, password) => loginIdeasAdmin(password));
  ipcMain.handle('ideas:admin-logout', () => logoutIdeasAdmin());
  ipcMain.handle('ideas:admin-password', (_event, password) => configureIdeasAdminPassword(password));
  ipcMain.handle('ideas:update', (_event, ideaId, status) => updateIdea(ideaId, status));
  ipcMain.handle('ideas:delete', (_event, ideaId) => deleteIdea(ideaId));
  ipcMain.handle('mail-rules:list', () => listMailRules());
  ipcMain.handle('mail-rules:save', (_event, rule) => saveMailRule(rule));
  ipcMain.handle('mail-rules:delete', (_event, ruleId) => deleteMailRule(ruleId));
  ipcMain.handle('drafts:list', () => listDrafts());
  ipcMain.handle('drafts:get', (_event, draftId) => getDraft(draftId));
  ipcMain.handle('drafts:save', (_event, draft) => saveDraft(draft));
  ipcMain.handle('drafts:delete', (_event, draftId) => deleteDraft(draftId));
  ipcMain.handle('composer:get-data', (_event, accountId) => getComposerData(accountId));
  ipcMain.handle('composer:open', (_event, prefill = {}) => {
    const values = prefill && typeof prefill === 'object' ? prefill : {};
    const safePrefill = {
      accountId: String(values.accountId || '').slice(0, 200),
      to: String(values.to || '').slice(0, 4000),
      cc: String(values.cc || '').slice(0, 4000),
      subject: String(values.subject || '').slice(0, 1000),
      body: String(values.body || '').slice(0, 500000)
    };
    showMainWindow();
    const sendComposerRequest = () => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('composer:open', safePrefill);
    };
    if (mainWindow.webContents.isLoading()) mainWindow.webContents.once('did-finish-load', sendComposerRequest);
    else sendComposerRequest();
    return { opened: true };
  });
  ipcMain.handle('composer:save-signature', (_event, accountId, html) => saveSignature(accountId, html));
  ipcMain.handle('composer:delete-signature', (_event, accountId, signatureId) => deleteSignature(accountId, signatureId));
  ipcMain.handle('composer:save-template', (_event, template) => saveTemplate(template));
  ipcMain.handle('composer:delete-template', (_event, templateId) => deleteTemplate(templateId));
  ipcMain.handle('performance:get-startup', () => ({ ...startupMetrics }));
  ipcMain.handle('updates:check', () => checkForUpdates());
  ipcMain.handle('updates:download', async () => {
    if (!updateAvailable) throw new Error('Aucune mise à jour disponible.');
    await autoUpdater.downloadUpdate();
    return { downloading: true };
  });
  ipcMain.handle('updates:install', () => {
    return installDownloadedUpdate();
  });
  ipcMain.handle('folders:list', async (_event, accountId) => {
    const account = await getAccountWithPassword(accountId);
    return listFolders(account);
  });
  ipcMain.handle('folders:create', async (_event, accountId, folderPath) => {
    const account = await getAccountWithPassword(accountId);
    return createRemoteFolder(account, folderPath);
  });
  ipcMain.handle('folders:rename', async (_event, accountId, folderPath, newPath, delimiter) => {
    const account = await getAccountWithPassword(accountId);
    const result = await renameRemoteFolder(account, folderPath, newPath);
    renameAccountFolderMessages(account.id, folderPath, newPath, delimiter);
    return result;
  });
  ipcMain.handle('folders:delete', async (_event, accountId, folderPath, delimiter) => {
    const account = await getAccountWithPassword(accountId);
    const separator = String(delimiter || '/');
    const prefix = `${folderPath}${separator}`;
    const remoteFolders = await listFolders(account);
    const paths = remoteFolders
      .filter((folder) => folder.path === folderPath || folder.path.startsWith(prefix))
      .map((folder) => folder.path)
      .sort((left, right) => right.length - left.length);
    if (!paths.includes(folderPath)) paths.push(folderPath);
    for (const pathToDelete of paths) await deleteRemoteFolder(account, pathToDelete);
    deleteAccountFolderMessages(account.id, folderPath, delimiter);
    updateUnreadBadge();
    return { deleted: true, folderCount: paths.length };
  });
  ipcMain.handle('local-folders:list', (event, accountId) => {
    const account = listAccounts().find((item) => item.id === String(accountId || ''));
    if (!account) return [];
    const folders = listLocalFolders(account.id, account.email, account.localDirectory);
    scheduleLocalEmlRefresh(event.sender, account.id, account.email, account.localDirectory);
    return folders;
  });
  ipcMain.handle('local-folders:create', (_event, accountId, name, parentId) => {
    const account = listAccounts().find((item) => item.id === String(accountId || ''));
    if (!account) throw new Error('Sélectionnez un compte avant de créer un dossier local.');
    return createLocalFolder(name, parentId, account.id, account.email, account.localDirectory);
  });
  ipcMain.handle('local-folders:delete', (_event, localFolderId) => deleteLocalFolder(localFolderId));
  ipcMain.handle('local-folders:delete-tree', (_event, localFolderId) => deleteLocalFolderTree(localFolderId));
  ipcMain.handle('local-folders:cancel-copy', (event) => {
    const job = folderCopyJobs.get(event.sender.id);
    if (job) job.cancelled = true;
    return { cancelled: Boolean(job) };
  });
  ipcMain.handle('local-folders:move', (_event, localFolderId, targetParentId) => moveLocalFolder(localFolderId, targetParentId));
  ipcMain.handle('local-folders:rename', (_event, localFolderId, name) => renameLocalFolder(localFolderId, name));
  ipcMain.handle('local-folders:duplicate', (_event, localFolderId) => duplicateLocalFolderTree(localFolderId));
  ipcMain.handle('local-folders:set-color', (_event, localFolderId, color) => setLocalFolderColor(localFolderId, color));
  ipcMain.handle('local-folders:open', async (_event, localFolderId) => {
    const folderPath = getLocalFolderPath(localFolderId);
    const error = await shell.openPath(folderPath);
    if (error) throw new Error(error);
    return { opened: true, path: folderPath };
  });
  ipcMain.handle('local-folders:copy-message', (_event, messageId, localFolderId) => {
    return copyMessageToLocal(messageId, localFolderId);
  });
  ipcMain.handle('local-folders:copy-remote-folder', async (event, accountId, folderPath, folderName) => {
    const job = { cancelled: false };
    folderCopyJobs.set(event.sender.id, job);
    const ownerWindow = BrowserWindow.fromWebContents(event.sender);
    const reportProgress = (progress, taskbarValue = null) => {
      if (!event.sender.isDestroyed()) event.sender.send('local-folders:copy-progress', progress);
      if (ownerWindow && !ownerWindow.isDestroyed() && taskbarValue !== null) ownerWindow.setProgressBar(taskbarValue);
    };
    reportProgress({ label: String(folderName || folderPath), detail: 'Lecture de l’arborescence du serveur…' }, 2);
    try {
      const account = await getAccountWithPassword(accountId);
      if (job.cancelled) throw new Error('Copie annulée.');
      const sourcePath = String(folderPath);
      const remoteFolders = await listFolders(account);
      const sourceFolder = remoteFolders.find((folder) => folder.path === sourcePath);
      const delimiter = sourceFolder?.delimiter || '/';
      const prefix = `${sourcePath}${delimiter}`;
      const descendants = remoteFolders.filter((folder) => folder.path === sourcePath || folder.path.startsWith(prefix));
      if (!descendants.some((folder) => folder.path === sourcePath)) {
        descendants.unshift({ path: sourcePath, name: folderName || sourcePath, delimiter, selectable: true });
      }

      const remoteByPath = new Map(descendants.map((folder) => [folder.path, folder]));
      const descriptorByPath = new Map();
      descriptorByPath.set(sourcePath, {
        sourcePath,
        parentSourcePath: null,
        name: String(folderName || sourceFolder?.name || sourcePath)
      });
      const orderedRemoteFolders = [...descendants].sort((left, right) => left.path.length - right.path.length);
      for (const remoteFolder of orderedRemoteFolders) {
        if (remoteFolder.path === sourcePath) continue;
        const relativeParts = remoteFolder.path.slice(prefix.length).split(delimiter).filter(Boolean);
        let parentSourcePath = sourcePath;
        for (const part of relativeParts) {
          const currentPath = `${parentSourcePath}${delimiter}${part}`;
          if (!descriptorByPath.has(currentPath)) {
            const exactFolder = remoteByPath.get(currentPath);
            descriptorByPath.set(currentPath, {
              sourcePath: currentPath,
              parentSourcePath,
              name: String(exactFolder?.name || part)
            });
          }
          parentSourcePath = currentPath;
        }
      }

      const foldersToSync = descendants.filter((folder) => folder.selectable !== false);
      let serverTotal = 0;
      for (const [index, remoteFolder] of foldersToSync.entries()) {
        if (job.cancelled) throw new Error('Copie annulée.');
        reportProgress({
          label: String(folderName || sourceFolder?.name || sourcePath),
          detail: `Téléchargement de « ${remoteFolder.name || remoteFolder.path} » — ${serverTotal} message${serverTotal > 1 ? 's' : ''}`,
          current: index,
          total: foldersToSync.length
        }, foldersToSync.length ? index / foldersToSync.length : 0);
        const syncResult = await syncAccount(account, remoteFolder.path, true);
        serverTotal += Number(syncResult.total || 0);
      }
      if (job.cancelled) throw new Error('Copie annulée.');
      reportProgress({
        label: String(folderName || sourceFolder?.name || sourcePath),
        detail: `Création de ${descriptorByPath.size} dossier${descriptorByPath.size > 1 ? 's' : ''} dans le stockage local…`,
        current: foldersToSync.length,
        total: foldersToSync.length || 1
      }, 1);
      const result = copyStoredFolderTreeToLocal(account.id, [...descriptorByPath.values()], account.email, account.localDirectory);
      reportProgress({
        label: String(folderName || sourceFolder?.name || sourcePath),
        detail: `Copie terminée — ${result.totalMessages} message${result.totalMessages > 1 ? 's' : ''}`,
        current: 1,
        total: 1
      }, 1);
      return { ...result, serverTotal };
    } finally {
      folderCopyJobs.delete(event.sender.id);
      if (ownerWindow && !ownerWindow.isDestroyed()) ownerWindow.setProgressBar(-1);
      updateUnreadBadge();
    }
  });
  ipcMain.handle('messages:list', (_event, accountId, folder, all = false) => listMessages(accountId, folder, all === true ? null : 100));
  ipcMain.handle('messages:select-folder-all', async (_event, accountId, folder) => {
    if (typeof accountId !== 'string' || typeof folder !== 'string' || !folder.trim()) {
      throw new Error('Dossier invalide.');
    }
    if (accountId !== '__local__') {
      const account = await getAccountWithPassword(accountId);
      if (account.protocol === 'imap') {
        await syncAccount(account, folder, true);
        updateUnreadBadge();
      }
    }
    return listMessages(accountId, folder, null);
  });
  ipcMain.handle('messages:empty-trash', async (event, accountId, folder) => {
    if (typeof accountId !== 'string' || typeof folder !== 'string' || !folder.trim()) {
      throw new Error('Corbeille invalide.');
    }
    const account = await getAccountWithPassword(accountId);
    if (account.protocol !== 'imap') throw new Error('Cette opération nécessite un compte IMAP.');
    const confirmation = await dialog.showMessageBox(BrowserWindow.fromWebContents(event.sender), {
      type: 'warning',
      title: 'Vider la corbeille',
      message: `Supprimer définitivement tous les messages de la corbeille de ${account.email} ?`,
      detail: 'Tous les messages du dossier sur le serveur seront concernés, y compris ceux non affichés. Cette action est irréversible.',
      buttons: ['Annuler', 'Vider la corbeille'],
      defaultId: 0,
      cancelId: 0
    });
    if (confirmation.response !== 1) return { canceled: true };
    try {
      return await emptyRemoteTrash(account, folder);
    } finally {
      updateUnreadBadge();
    }
  });
  ipcMain.handle('messages:reply-all', (_event, messageId, preferredAccountId) => prepareReplyAll(messageId, preferredAccountId));
  ipcMain.handle('messages:search', (_event, criteria) => searchMessages(criteria));
  ipcMain.handle('messages:unread-count', () => countUnreadMessages());
  ipcMain.handle('messages:get', (_event, messageId) =>
    getMessage(messageId, { loadRemoteImages: getSettings().loadRemoteImages === true }));
  ipcMain.handle('messages:open-window', (_event, messageId) => openMessageWindow(messageId));
  ipcMain.handle('messages:read-state', async (_event, messageId, isRead) => {
    const reference = getMessageReference(messageId);
    if (reference.accountId === '__local__') {
      setMessageRead(messageId, Boolean(isRead));
      updateUnreadBadge();
      return { updated: true, localOnly: true };
    }
    const account = await getAccountWithPassword(reference.accountId);
    await setRemoteReadState(account, reference, Boolean(isRead));
    setMessageRead(messageId, Boolean(isRead));
    updateUnreadBadge();
    return { updated: true };
  });
  ipcMain.handle('messages:delete-local', (_event, messageId) => {
    const reference = getMessageReference(messageId);
    if (reference.accountId !== '__local__') throw new Error('Ce message n’est pas une copie locale.');
    const result = removeLocalMessage(messageId);
    updateUnreadBadge();
    return result;
  });
  ipcMain.handle('messages:move', async (_event, messageId, destination) => {
    const reference = getMessageReference(messageId);
    const account = await getAccountWithPassword(reference.accountId);
    await moveRemoteMessage(account, reference, destination);
    removeLocalMessage(messageId);
    updateUnreadBadge();
    return { moved: true };
  });
  ipcMain.handle('messages:copy-remote', async (_event, messageId, destination) => {
    const reference = getMessageReference(messageId);
    const account = await getAccountWithPassword(reference.accountId);
    return copyRemoteMessage(account, reference, destination);
  });
  ipcMain.handle('messages:transfer', async (event, ids, destination, move = false) => {
    if (!Array.isArray(ids) || !ids.length || ids.some(id => typeof id !== 'string') ||
        typeof destination?.accountId !== 'string' || typeof destination?.folder !== 'string' || !destination.folder.trim() ||
        typeof move !== 'boolean') throw new Error('Transfert invalide.');
    if (transferInProgress) throw new Error('Un transfert est déjà en cours.');
    transferInProgress = true;
    let appender;
    try {
      const references = [...new Set(ids)].map(getMessageReference);
      if (references.some(ref => ref.accountId === destination.accountId && ref.folder === destination.folder)) throw new Error('Choisissez un autre dossier.');
      const local = destination.accountId === '__local__';
      const target = local ? null : await getAccountWithPassword(destination.accountId);
      if (!local && target.protocol !== 'imap') throw new Error('Le compte de destination doit utiliser IMAP.');
      if (local && !/^local:\d+$/.test(destination.folder)) throw new Error('Dossier local invalide.');
      const sources = new Map();
      if (move) {
        for (const ref of references) {
          if (ref.accountId !== '__local__' && !sources.has(ref.accountId)) sources.set(ref.accountId, await getAccountWithPassword(ref.accountId));
        }
        if ([...sources.values()].some(account => account.protocol !== 'imap')) throw new Error('Les messages POP3 peuvent être copiés.');
        const confirmation = await dialog.showMessageBox(BrowserWindow.fromWebContents(event.sender), {
          type: 'question', message: `Déplacer ${references.length} message(s) ?`,
          detail: 'La source sera retirée après confirmation de la copie.',
          buttons: ['Annuler', 'Déplacer'], defaultId: 0, cancelId: 0
        });
        if (confirmation.response !== 1) return { canceled: true, transferred: 0 };
      }
      let transferred = 0;
      let copiedOnly = 0;
      let error = '';
      for (const ref of references) {
        let copied = false;
        try {
          if (!local && ref.accountId === destination.accountId) {
            if (move) await moveRemoteMessage(target, ref, destination.folder);
            else await copyRemoteMessage(target, ref, destination.folder);
          } else {
            if (local) copyMessageToLocal(ref.id, Number(destination.folder.slice(6)));
            else {
              if (!appender) appender = await openRemoteAppender(target);
              await appender.append(destination.folder, getTransferMessage(ref.id));
            }
            copied = true;
            if (move && ref.accountId !== '__local__') await deleteRemoteMessage(sources.get(ref.accountId), ref);
          }
          if (move) removeLocalMessage(ref.id);
          transferred++;
          if (!event.sender.isDestroyed()) event.sender.send('messages:transfer-progress', { transferred, total: references.length });
        } catch (failure) {
          if (copied && move) copiedOnly++;
          error = failure.message;
          break;
        }
      }
      updateUnreadBadge();
      return { transferred, copiedOnly, error };
    } finally {
      if (appender) await appender.close();
      transferInProgress = false;
    }
  });
  ipcMain.handle('messages:delete-remote', async (_event, messageId) => {
    const reference = getMessageReference(messageId);
    if (reference.accountId === '__local__') throw new Error('Ce message est une copie locale.');
    const account = await getAccountWithPassword(reference.accountId);
    await deleteRemoteMessage(account, reference);
    removeLocalMessage(messageId);
    updateUnreadBadge();
    return { deleted: true };
  });
  ipcMain.handle('messages:trash-batch', async (event, accountId, messageIds, trashPath, permanent) => {
    if (typeof accountId !== 'string' || !accountId || accountId === '__local__' ||
        typeof trashPath !== 'string' || !trashPath.trim() || typeof permanent !== 'boolean' ||
        !Array.isArray(messageIds) || !messageIds.length || messageIds.length > 500 ||
        messageIds.some((id) => typeof id !== 'string' || !id)) {
      throw new Error('Sélection de messages ou corbeille invalide.');
    }
    const groups = new Map();
    for (const id of new Set(messageIds)) {
      const reference = getMessageReference(id);
      if (reference.accountId !== accountId || (reference.folder === trashPath) !== permanent) {
        throw new Error('La sélection a changé. Vérifiez le compte et le dossier des messages.');
      }
      if (!groups.has(reference.folder)) groups.set(reference.folder, []);
      groups.get(reference.folder).push(reference);
    }
    const account = await getAccountWithPassword(accountId);
    const processedIds = [];
    const errors = [];
    const reversibleMoves = [];
    for (const references of groups.values()) {
      try {
        const result = await applyRemoteMessageBatch(account, references, permanent ? null : trashPath);
        if (!permanent && result.uidValidity && result.movedUids?.length) {
          reversibleMoves.push({ destination: references[0].folder, uidValidity: result.uidValidity, uids: result.movedUids });
        }
      } catch (error) {
        errors.push(error.message);
        continue;
      }
      for (const { id } of references) {
        processedIds.push(id);
        try {
          removeLocalMessage(id);
        } catch (error) {
          errors.push(`Message traité sur le serveur, mais cache local non actualisé : ${error.message}`);
        }
      }
    }
    if (processedIds.length) updateUnreadBadge();
    const undoCount = reversibleMoves.reduce((count, group) => count + group.uids.length, 0);
    const undoToken = undoCount ? crypto.randomUUID() : null;
    if (undoToken) {
      trashUndoRequests.set(undoToken, { senderId: event.sender.id, accountId, trashPath, reversibleMoves });
      setTimeout(() => trashUndoRequests.delete(undoToken), trashUndoDuration).unref();
    }
    return { processedIds, errors, undoToken, undoCount, undoDuration: trashUndoDuration };
  });
  ipcMain.handle('messages:undo-trash', async (event, tokens) => {
    if (!Array.isArray(tokens) || tokens.some(token => typeof token !== 'string')) throw new Error('Annulation invalide.');
    const requests = [...new Set(tokens)].map(token => [token, trashUndoRequests.get(token)]);
    let restored = 0;
    const errors = [];
    for (const [token, request] of requests) {
      if (!request || request.senderId !== event.sender.id || !trashUndoRequests.delete(token)) {
        errors.push('Le délai d’annulation est écoulé.');
        continue;
      }
      const { accountId, trashPath, reversibleMoves } = request;
      try {
        const account = await getAccountWithPassword(accountId);
        const affected = new Set();
        for (const group of reversibleMoves) {
          try {
            const references = group.uids.map(uid => ({ folder: trashPath, remoteId: `imap-${trashPath}-${uid}` }));
            await applyRemoteMessageBatch(account, references, group.destination, group.uidValidity);
            restored += group.uids.length;
            affected.add(group.destination);
            affected.add(trashPath);
          } catch (error) { errors.push(error.message); }
        }
        for (const folder of affected) {
          try { await syncAccount(account, folder); }
          catch (error) { errors.push(`Actualisation du dossier impossible : ${error.message}`); }
        }
      } catch (error) { errors.push(error.message); }
    }
    updateUnreadBadge();
    return { restored, errors };
  });
  ipcMain.handle('attachments:choose', async (event) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, {
      title: 'Choisir les pièces jointes',
      properties: ['openFile', 'multiSelections']
    });
    if (result.canceled) return [];
    return result.filePaths.map((filePath) => {
      const stats = fs.statSync(filePath);
      return { path: filePath, name: path.basename(filePath), size: stats.size };
    });
  });
  ipcMain.handle('attachments:inspect-paths', (_event, candidates) => {
    const attachments = [];
    const seen = new Set();
    for (const candidate of Array.isArray(candidates) ? candidates.slice(0, 100) : []) {
      try {
        const filePath = path.resolve(String(candidate || ''));
        const key = filePath.toLocaleLowerCase('en');
        if (!candidate || seen.has(key)) continue;
        const stats = fs.statSync(filePath);
        if (!stats.isFile()) continue;
        seen.add(key);
        attachments.push({ path: filePath, name: path.basename(filePath), size: stats.size });
      } catch {
        // Un fichier retiré pendant le dépôt ou un dossier n'est pas ajouté.
      }
    }
    return attachments;
  });
  ipcMain.handle('composer:choose-inline-image', async (event) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, {
      title: 'Insérer une image', properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'] }]
    });
    if (result.canceled || !result.filePaths[0]) return null;
    const filePath = result.filePaths[0];
    const stats = fs.statSync(filePath);
    if (stats.size > 5 * 1024 * 1024) throw new Error('L’image dépasse la limite de 5 Mo.');
    const extension = path.extname(filePath).slice(1).toLowerCase();
    const mime = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' }[extension];
    if (!mime) throw new Error('Format d’image non pris en charge.');
    return { name: path.basename(filePath), dataUrl: `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}` };
  });
  ipcMain.handle('attachments:save', async (event, messageId, attachmentIndex) => {
    const attachment = getAttachment(messageId, attachmentIndex);
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showSaveDialog(owner, {
      title: 'Enregistrer la pièce jointe',
      defaultPath: attachmentDownloadPath(attachment.filename)
    });
    if (result.canceled || !result.filePath) return { saved: false };
    fs.writeFileSync(result.filePath, attachment.content);
    return { saved: true, path: result.filePath };
  });
  ipcMain.handle('attachments:open', async (_event, messageId, attachmentIndex) => {
    const attachment = getAttachment(messageId, attachmentIndex);
    const safeName = safeAttachmentFilename(attachment.filename);
    const messageKey = crypto.createHash('sha256').update(String(messageId)).digest('hex').slice(0, 16);
    const attachmentDirectory = path.join(app.getPath('temp'), 'GestionMail', 'pieces-jointes', messageKey);
    const filePath = path.join(attachmentDirectory, `${Number(attachmentIndex)}-${safeName}`);
    fs.mkdirSync(attachmentDirectory, { recursive: true });
    fs.writeFileSync(filePath, attachment.content);
    const error = await shell.openPath(filePath);
    if (error) throw new Error(`Windows ne peut pas ouvrir ce fichier : ${error}`);
    return { opened: true, path: filePath };
  });
  ipcMain.handle('attachments:preview-pdf', async (event, messageId, attachmentIndex) => {
    const attachment = getAttachment(messageId, attachmentIndex);
    if (!Buffer.from(attachment.content).subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
      throw new Error('Cette pièce jointe n’est pas un PDF valide.');
    }
    const directory = fs.mkdtempSync(path.join(app.getPath('temp'), 'monmail-pdf-'));
    const safeName = safeAttachmentFilename(attachment.filename);
    const filename = path.join(directory, /\.pdf$/i.test(safeName) ? safeName : `${safeName}.pdf`);
    fs.writeFileSync(filename, attachment.content);
    const preview = new BrowserWindow({
      parent: BrowserWindow.fromWebContents(event.sender) || undefined,
      show: !isSmokeTest,
      width: 900, height: 760, title: safeAttachmentFilename(attachment.filename),
      autoHideMenuBar: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, plugins: true, partition: 'monmail-pdf-preview' }
    });
    preview.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    preview.webContents.on('will-navigate', navigation => navigation.preventDefault());
    preview.webContents.session.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
    preview.webContents.session.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (_details, callback) => callback({ cancel: true }));
    preview.once('closed', () => {
      try { fs.unlinkSync(filename); fs.rmdirSync(directory); } catch { /* Le lecteur peut encore libérer le fichier. */ }
    });
    try { await preview.loadFile(filename); }
    catch (error) { if (!preview.isDestroyed()) preview.destroy(); throw error; }
    return { opened: true };
  });
  ipcMain.handle('notifications:show', (_event, title, body) => {
    if (!Notification.isSupported()) return { shown: false };
    const notification = new Notification({
      title: String(title || 'Monmail').slice(0, 120),
      body: String(body || '').slice(0, 300),
      silent: false
    });
    notification.on('click', () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    });
    notification.show();
    return { shown: true };
  });
  ipcMain.handle('editor:command', (event, command) => {
    const allowed = new Set(['undo', 'redo', 'cut', 'copy', 'paste', 'selectAll']);
    if (!allowed.has(command) || typeof event.sender[command] !== 'function') throw new Error('Commande d’édition inconnue.');
    event.sender[command]();
    return { executed: true };
  });
  ipcMain.handle('language:grammar', (_event, text) => checkGrammar(text, getSettings().grammarEndpoint));
  ipcMain.handle('language:translate', (_event, text, target) => translateText(text, target, getSettings().translationEndpoint));
  ipcMain.handle('language:save-key', (_event, value) => saveTranslationKey(value, getSettings().translationEndpoint));
  ipcMain.handle('settings:get', () => settingsForRenderer());
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('backup:create', async (event) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, { title: 'Choisir où créer la sauvegarde Monmail', properties: ['openDirectory', 'createDirectory'] });
    if (result.canceled || !result.filePaths[0]) return { created: false };
    checkpointDatabase();
    return createBackup(result.filePaths[0]);
  });
  ipcMain.handle('backup:restore', async (event) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, { title: 'Choisir une sauvegarde Monmail', properties: ['openDirectory'] });
    if (result.canceled || !result.filePaths[0]) return { scheduled: false };
    const scheduled = scheduleRestore(result.filePaths[0]);
    setTimeout(() => { isQuitting = true; app.relaunch(); app.quit(); }, 300);
    return scheduled;
  });
  ipcMain.handle('accounts:choose-local-directory', async (event, currentPath) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, {
      title: 'Choisir le dossier local de ce compte',
      defaultPath: String(currentPath || app.getPath('documents')),
      properties: ['openDirectory', 'createDirectory']
    });
    return result.canceled ? null : result.filePaths[0];
  });
  ipcMain.handle('settings:choose-directory', async (event) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, {
      title: 'Choisir le dossier de stockage Monmail',
      defaultPath: getSettings().dataDirectory,
      properties: ['openDirectory', 'createDirectory']
    });
    return result.canceled ? null : result.filePaths[0];
  });
  ipcMain.handle('settings:choose-background', async (event) => {
    const owner = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(owner, {
      title: 'Choisir un fond d’écran pour Monmail',
      defaultPath: app.getPath('pictures'),
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }]
    });
    if (result.canceled || !result.filePaths[0]) return null;
    const source = result.filePaths[0];
    const extension = path.extname(source).toLowerCase();
    if (!['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(extension)) throw new Error('Format d’image non pris en charge.');
    const appearanceDirectory = path.join(app.getPath('userData'), 'appearance');
    fs.mkdirSync(appearanceDirectory, { recursive: true });
    const filename = `background${extension}`;
    const target = path.join(appearanceDirectory, filename);
    if (path.resolve(source) !== path.resolve(target)) fs.copyFileSync(source, target);
    return { filename, url: pathToFileURL(target).href };
  });
  ipcMain.handle('settings:save', (_event, values) => {
    const current = getSettings();
    let migration = { changed: false, backupPath: null };
    if (values.dataDirectory && path.resolve(values.dataDirectory) !== path.resolve(current.dataDirectory)) {
      migration = changeDataDirectory(values.dataDirectory);
    }
    const settings = saveSettings({
      autoSyncMinutes: values.autoSyncMinutes,
      notificationsEnabled: values.notificationsEnabled,
      fontSize: values.fontSize,
      interfaceLayout: values.interfaceLayout,
      interfaceSkin: values.interfaceSkin,
      interfaceColor: values.interfaceColor,
      cornerRadius: values.cornerRadius,
      backgroundImage: values.backgroundImage,
      backgroundDim: values.backgroundDim,
      minimizeToTray: values.minimizeToTray,
      groupConversations: values.groupConversations,
      loadRemoteImages: values.loadRemoteImages,
      grammarEndpoint: values.grammarEndpoint,
      translationEndpoint: values.translationEndpoint,
      toolbarShortcuts: values.toolbarShortcuts,
      autoUpdateEnabled: values.autoUpdateEnabled,
      dataDirectory: migration.dataDirectory || current.dataDirectory
    });
    const rendererSettings = settingsForRenderer(settings);
    for (const window of BrowserWindow.getAllWindows()) {
      if (!window.isDestroyed()) window.webContents.send('settings:changed', rendererSettings);
    }
    return { settings: rendererSettings, migration };
  });
  ipcMain.handle('messages:sync', async (_event, accountId, folder) => {
    const account = await getAccountWithPassword(accountId);
    const result = await syncAccount(account, folder);
    const rules = listMailRules().filter((rule) => rule.enabled && rule.accountId === account.id);
    let sorted = 0;
    for (const message of listRuleCandidateMessages(account.id, folder)) {
      for (const rule of rules) {
        if (isMailRuleApplied(rule.id, message.id)) continue;
        const actual = String(message[rule.matchField] || '').toLocaleLowerCase('fr');
        const expected = rule.matchValue.toLocaleLowerCase('fr');
        const matches = rule.matchType === 'equals' ? actual === expected
          : rule.matchType === 'startsWith' ? actual.startsWith(expected)
            : rule.matchType === 'endsWith' ? actual.endsWith(expected)
              : actual.includes(expected);
        if (!matches) continue;
        if (rule.targetType === 'local') {
          copyMessageToLocal(message.id, Number(rule.targetValue));
        } else {
          if (account.protocol !== 'imap') continue;
          await moveRemoteMessage(account, message, rule.targetValue);
          removeLocalMessage(message.id);
        }
        markMailRuleApplied(rule.id, message.id);
        sorted += 1;
        break;
      }
    }
    updateUnreadBadge();
    return { ...result, sorted, messages: listMessages(accountId, folder) };
  });
  ipcMain.handle('messages:send', async (_event, accountId, message) => {
    const account = await getAccountWithPassword(accountId);
    const result = await sendMessage(account, message);
    try {
      const localCopy = storeSentMessage(account, message);
      return { ...result, localCopy, copyError: '' };
    } catch (error) {
      console.error(`Message accepté par SMTP mais copie locale impossible : ${error.message}`);
      return { ...result, localCopy: null, copyError: String(error.message || 'Erreur de stockage inconnue.') };
    }
  });
  createWindow();
  await createTray();
  if (!isSmokeTest && getSettings().autoUpdateEnabled) {
    setTimeout(() => checkForUpdates(true).catch((error) => broadcastUpdate({ state: 'error', message: updateErrorMessage(error) })), 5000);
  }

  app.on('activate', () => {
    showMainWindow();
  });
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

