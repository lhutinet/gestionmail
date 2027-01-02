const { ImapFlow } = require('imapflow');
const nodemailer = require('nodemailer');
const { simpleParser } = require('mailparser');
const sanitizeHtml = require('sanitize-html');
const { Pop3Client } = require('./pop3-client');
const { reconcileRemoteFolderMessages, storeMessage } = require('./message-store');

function imapOptions(account) {
  return {
    host: account.incomingHost,
    port: Number(account.incomingPort),
    secure: Boolean(account.incomingSecure),
    auth: account.authType === 'oauth2'
      ? { user: account.username, accessToken: account.accessToken }
      : { user: account.username, pass: account.password },
    logger: false,
    tls: { rejectUnauthorized: true },
    socketTimeout: 30000
  };
}

function imapClient(account) {
  const client = new ImapFlow(imapOptions(account));
  // ImapFlow rejette les opérations en cours, mais peut aussi émettre une erreur
  // tardive lorsque le serveur coupe le socket. Sans listener, Node transforme cet
  // événement réseau en exception non interceptée dans le processus principal.
  client.on('error', () => undefined);
  return client;
}

function smtpTransport(account) {
  return nodemailer.createTransport({
    host: account.outgoingHost,
    port: Number(account.outgoingPort),
    secure: Boolean(account.outgoingSecure),
    auth: account.authType === 'oauth2'
      ? { type: 'OAuth2', user: account.username, accessToken: account.accessToken }
      : { user: account.username, pass: account.password },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
    tls: { rejectUnauthorized: true }
  });
}

async function withPop3(account, action) {
  const client = new Pop3Client({
    host: account.incomingHost,
    port: Number(account.incomingPort),
    secure: Boolean(account.incomingSecure)
  });
  await client.connect();
  try {
    await client.login(account.username, account.password);
    return await action(client);
  } finally {
    await client.close();
  }
}

async function testConfiguration(account) {
  if (account.protocol === 'pop3') {
    await withPop3(account, async () => undefined);
  } else {
    const client = imapClient(account);
    await client.connect();
    await client.logout();
  }
  const transport = smtpTransport(account);
  await transport.verify();
  transport.close();
  return { incoming: true, outgoing: true };
}

async function listFolders(account) {
  if (account.protocol === 'pop3') {
    return [{ path: 'INBOX', name: 'Boîte de réception', specialUse: '\\Inbox' }];
  }
  const client = imapClient(account);
  await client.connect();
  try {
    const folders = await client.list();
    return folders
      .map((folder) => ({
        path: folder.path,
        name: folder.path.toUpperCase() === 'INBOX' ? 'Boîte de réception' : folder.name || folder.path,
        specialUse: folder.specialUse || '',
        delimiter: folder.delimiter || '/',
        selectable: !folder.flags?.has('\\Noselect')
      }))
      .sort((left, right) => {
        if (left.path.toUpperCase() === 'INBOX') return -1;
        if (right.path.toUpperCase() === 'INBOX') return 1;
        return left.name.localeCompare(right.name, 'fr');
      });
  } finally {
    await client.logout().catch(() => undefined);
  }
}

function imapRemoteId(folder, uid) {
  return folder.toUpperCase() === 'INBOX' ? `imap-${uid}` : `imap-${folder}-${uid}`;
}

async function storeImapMessage(account, folder, item) {
  const parsed = await simpleParser(item.source);
  storeMessage({
    accountId: account.id,
    folder,
    remoteId: imapRemoteId(folder, item.uid),
    subject: parsed.subject,
    from: parsed.from,
    to: parsed.to,
    date: parsed.date || item.internalDate,
    text: parsed.text,
    html: parsed.html,
    attachments: parsed.attachments,
    raw: item.source,
    isRead: item.flags?.has('\\Seen')
  });
}

async function syncImap(account, folder, fetchAll = false) {
  const client = imapClient(account);
  await client.connect();
  let imported = 0;
  let lock;
  try {
    lock = await client.getMailboxLock(folder);
    const total = client.mailbox.exists;
    const serverUids = await client.search({ all: true }, { uid: true });
    const activeRemoteIds = Array.isArray(serverUids) ? serverUids.map(uid => imapRemoteId(folder, uid)) : null;
    if (!total) {
      const reconciliation = activeRemoteIds ? reconcileRemoteFolderMessages(account.id, folder, activeRemoteIds) : { removed: 0 };
      return { imported: 0, total: 0, removed: reconciliation.removed };
    }
    const start = fetchAll ? 1 : Math.max(1, total - 49);
    for await (const item of client.fetch(`${start}:*`, {
      uid: true,
      flags: true,
      internalDate: true,
      source: true
    })) {
      await storeImapMessage(account, folder, item);
      imported += 1;
    }
    const reconciliation = activeRemoteIds ? reconcileRemoteFolderMessages(account.id, folder, activeRemoteIds) : { removed: 0 };
    return { imported, total, removed: reconciliation.removed };
  } finally {
    if (lock) lock.release();
    await client.logout().catch(() => undefined);
  }
}

async function syncPop3(account, fetchAll = false) {
  return withPop3(account, async (client) => {
    const uidLines = await client.command('UIDL', true);
    const entries = uidLines.map((line) => {
      const [number, uid] = line.split(/\s+/, 2);
      return { number: Number(number), uid };
    }).filter((entry) => entry.number && entry.uid);
    const selected = fetchAll ? entries : entries.slice(-50);
    for (const entry of selected) {
      const lines = await client.command(`RETR ${entry.number}`, true);
      const raw = Buffer.from(`${lines.join('\r\n')}\r\n`, 'latin1');
      const parsed = await simpleParser(raw);
      storeMessage({
        accountId: account.id,
        folder: 'INBOX',
        remoteId: `pop3-${entry.uid}`,
        subject: parsed.subject,
        from: parsed.from,
        to: parsed.to,
        date: parsed.date,
        text: parsed.text,
        html: parsed.html,
        attachments: parsed.attachments,
        raw,
        isRead: false,
        preserveRead: true
      });
    }
    return { imported: selected.length, total: entries.length };
  });
}

async function syncAccount(account, folder = 'INBOX', fetchAll = false) {
  return account.protocol === 'pop3' ? syncPop3(account, fetchAll) : syncImap(account, folder, fetchAll);
}

function imapUid(reference) {
  const match = String(reference.remoteId || '').match(/-(\d+)$/);
  if (!match) throw new Error('Identifiant IMAP du message invalide.');
  return Number(match[1]);
}

async function setRemoteReadState(account, reference, isRead) {
  if (account.protocol !== 'imap') return { updated: false, localOnly: true };
  const client = imapClient(account);
  await client.connect();
  let lock;
  try {
    lock = await client.getMailboxLock(reference.folder);
    const uid = imapUid(reference);
    if (isRead) await client.messageFlagsAdd(uid, ['\\Seen'], { uid: true });
    else await client.messageFlagsRemove(uid, ['\\Seen'], { uid: true });
    return { updated: true };
  } finally {
    if (lock) lock.release();
    await client.logout().catch(() => undefined);
  }
}

async function moveRemoteMessage(account, reference, destination) {
  if (!String(destination || '').trim()) throw new Error('Dossier de destination introuvable.');
  return applyRemoteMessageBatch(account, [reference], destination);
}

async function applyRemoteMessageBatch(account, references, destination = null, expectedUidValidity = '') {
  if (account.protocol !== 'imap') throw new Error('Cette opération nécessite un compte IMAP.');
  const folder = references[0]?.folder;
  if (!folder || references.some((reference) => reference.folder !== folder)) {
    throw new Error('Les messages doivent appartenir au même dossier.');
  }
  const uidSet = references.map(imapUid).join(',');
  const client = imapClient(account);
  await client.connect();
  let lock;
  try {
    lock = await client.getMailboxLock(folder);
    if (expectedUidValidity && String(client.mailbox?.uidValidity) !== expectedUidValidity) {
      throw new Error('Le dossier a changé sur le serveur. Annulation impossible.');
    }
    if (destination !== null) {
      const moved = await client.messageMove(uidSet, destination, { uid: true });
      if (!moved) throw new Error('Le serveur a refusé le déplacement des messages.');
      return {
        moved: true,
        uidValidity: moved.uidValidity ? String(moved.uidValidity) : '',
        movedUids: moved.uidMap instanceof Map
          ? references.map(reference => moved.uidMap.get(imapUid(reference))).filter(uid => Number.isSafeInteger(uid) && uid > 0)
          : []
      };
    }
    const deleted = await client.messageDelete(uidSet, { uid: true });
    if (!deleted) throw new Error('Le serveur a refusé la suppression définitive des messages.');
    return { deleted: true };
  } finally {
    if (lock) lock.release();
    await client.logout().catch(() => undefined);
  }
}

async function copyRemoteMessage(account, reference, destination) {
  if (account.protocol !== 'imap') throw new Error('La copie entre dossiers nécessite un compte IMAP.');
  if (!String(destination || '').trim()) throw new Error('Dossier de destination introuvable.');
  const client = imapClient(account);
  await client.connect();
  let lock;
  try {
    lock = await client.getMailboxLock(reference.folder);
    const copied = await client.messageCopy(imapUid(reference), destination, { uid: true });
    if (!copied) throw new Error('Le serveur a refusé la copie du message.');
    return { copied: true };
  } finally {
    if (lock) lock.release();
    await client.logout().catch(() => undefined);
  }
}

async function deleteRemoteMessage(account, reference) {
  return applyRemoteMessageBatch(account, [reference]);
}

async function openRemoteAppender(account) {
  if (account.protocol !== 'imap') throw new Error('Le compte de destination doit utiliser IMAP.');
  const client = imapClient(account);
  await client.connect();
  return {
    async append(folder, message) {
      const received = message.receivedAt ? new Date(message.receivedAt) : undefined;
      const date = received && Number.isFinite(received.getTime()) ? received : undefined;
      const appended = await client.append(folder, message.raw, message.isRead ? ['\\Seen'] : [], date);
      if (!appended) throw new Error('Le serveur n’a pas confirmé le transfert.');
      return appended;
    },
    close: () => client.logout().catch(() => undefined)
  };
}

async function emptyRemoteTrash(account, folderPath) {
  if (account.protocol !== 'imap') throw new Error('La corbeille serveur nécessite un compte IMAP.');
  const client = imapClient(account);
  await client.connect();
  let lock;
  try {
    const mailboxes = await client.list();
    const trash = mailboxes.find((folder) => String(folder.specialUse || '').toLowerCase() === '\\trash') ||
      mailboxes.find((folder) => !folder.specialUse && /^(corbeille|trash|deleted items)$/i.test(folder.name || folder.path));
    if (!trash || trash.path !== folderPath || trash.flags?.has('\\Noselect') || trash.path.toUpperCase() === 'INBOX') {
      throw new Error('Le dossier sélectionné n’est pas la corbeille du compte.');
    }
    lock = await client.getMailboxLock(trash.path);
    const uids = await client.search({ all: true }, { uid: true });
    if (!Array.isArray(uids)) throw new Error('Impossible de lister les messages de la corbeille.');
    let failure = null;
    for (let offset = 0; offset < uids.length; offset += 500) {
      try {
        const deleted = await client.messageDelete(uids.slice(offset, offset + 500).join(','), { uid: true });
        if (!deleted) throw new Error('Le serveur a refusé la suppression.');
      } catch (error) {
        failure = error;
        break;
      }
    }
    const remaining = await client.search({ all: true }, { uid: true });
    if (!Array.isArray(remaining)) throw new Error('Impossible de vérifier le contenu restant de la corbeille.');
    reconcileRemoteFolderMessages(account.id, trash.path, remaining.map((uid) => `imap-${trash.path}-${uid}`));
    const remainingSet = new Set(remaining);
    const deleted = uids.filter((uid) => !remainingSet.has(uid)).length;
    if (failure || deleted !== uids.length) {
      throw new Error(`${deleted} message(s) supprimé(s). ${failure?.message || 'Des messages restent dans la corbeille.'}`);
    }
    return { deleted, remaining: remaining.length };
  } finally {
    if (lock) lock.release();
    await client.logout().catch(() => undefined);
  }
}

async function createRemoteFolder(account, folderPath) {
  if (account.protocol !== 'imap') throw new Error('La création de dossiers nécessite un compte IMAP.');
  const target = String(folderPath || '').trim();
  if (!target) throw new Error('Le nom du dossier est obligatoire.');
  const client = imapClient(account);
  await client.connect();
  try {
    await client.mailboxCreate(target);
    return { created: true, path: target };
  } finally {
    await client.logout().catch(() => undefined);
  }
}

async function renameRemoteFolder(account, folderPath, newPath) {
  if (account.protocol !== 'imap') throw new Error('Le renommage de dossiers nécessite un compte IMAP.');
  const source = String(folderPath || '').trim();
  const target = String(newPath || '').trim();
  if (!source || !target) throw new Error('Le nom du dossier est obligatoire.');
  if (source.toUpperCase() === 'INBOX') throw new Error('La boîte de réception ne peut pas être renommée.');
  const client = imapClient(account);
  await client.connect();
  try {
    await client.mailboxRename(source, target);
    return { renamed: true, path: target };
  } finally {
    await client.logout().catch(() => undefined);
  }
}

async function deleteRemoteFolder(account, folderPath) {
  if (account.protocol !== 'imap') throw new Error('La suppression de dossiers nécessite un compte IMAP.');
  const target = String(folderPath || '').trim();
  if (!target) throw new Error('Dossier introuvable.');
  if (target.toUpperCase() === 'INBOX') throw new Error('La boîte de réception ne peut pas être supprimée.');
  const client = imapClient(account);
  await client.connect();
  try {
    await client.mailboxDelete(target);
    return { deleted: true };
  } finally {
    await client.logout().catch(() => undefined);
  }
}

async function saveSentCopy(account, messageId, raw) {
  const client = imapClient(account);
  let step = 'Connexion IMAP';
  let connected = false;
  let lock;
  try {
    await client.connect();
    connected = true;
    step = 'Liste des dossiers IMAP';
    const selectable = (await client.list()).filter(folder => !folder.flags?.has('\\Noselect'));
    const designated = selectable.filter(folder => folder.specialUse === '\\Sent');
    const candidates = designated.length ? designated : selectable.filter(folder =>
      /^(sent|sent items|sent messages|envoy[ée]s|messages envoy[ée]s|[ée]l[ée]ments envoy[ée]s)$/i.test(folder.name || folder.path));
    if (candidates.length !== 1) throw new Error('Dossier Envoyés IMAP introuvable ou ambigu.');
    const folder = candidates[0].path;
    step = `Ouverture de « ${folder} »`;
    lock = await client.getMailboxLock(folder);
    step = `Recherche du message dans « ${folder} »`;
    const matches = await client.search({ header: { 'Message-ID': messageId } }, { uid: true });
    if (!Array.isArray(matches)) throw new Error('Impossible de vérifier si le message est déjà dans les Envoyés.');
    const result = { serverCopy: matches.length ? 'existing' : 'saved', serverCopyFolder: folder };
    let uid = matches.at(-1);
    if (!uid) {
      step = `Copie dans « ${folder} »`;
      const appended = await client.append(folder, raw, ['\\Seen']);
      if (!appended) throw new Error('Le fournisseur n’a pas confirmé le classement.');
      uid = appended.uid;
    }
    // Une erreur de rafraîchissement ne remet pas en cause la copie déjà confirmée.
    try {
      if (!uid) {
        const refreshed = await client.search({ header: { 'Message-ID': messageId } }, { uid: true });
        if (Array.isArray(refreshed)) uid = refreshed.at(-1);
      }
      if (uid) {
        const item = await client.fetchOne(uid, { uid: true, source: true, flags: true, internalDate: true }, { uid: true });
        if (item?.source) {
          await storeImapMessage(account, folder, item);
          result.serverCopyCached = true;
        }
      }
    } catch (error) {
      console.warn('Copie IMAP confirmée, actualisation du cache impossible.', error.code || '');
    }
    return result;
  } catch (error) {
    const response = typeof error.responseText === 'string'
      ? error.responseText.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 240)
      : '';
    throw new Error(`${step} — ${response || error.message || 'Erreur IMAP inconnue.'}`);
  } finally {
    if (lock) lock.release();
    if (connected) await client.logout().catch(() => undefined);
  }
}

async function sendMessage(account, message) {
  if (!String(message.to || '').trim()) throw new Error('Le destinataire est obligatoire.');
  const attachments = [];
  let totalAttachmentSize = 0;
  for (const candidate of Array.isArray(message.attachments) ? message.attachments : []) {
    if (!candidate || typeof candidate.path !== 'string') continue;
    const stats = require('node:fs').statSync(candidate.path);
    if (!stats.isFile()) throw new Error('Une pièce jointe sélectionnée n’est plus disponible.');
    totalAttachmentSize += stats.size;
    attachments.push({ filename: require('node:path').basename(candidate.path), path: candidate.path });
  }
  if (totalAttachmentSize > 25 * 1024 * 1024) {
    throw new Error('Le total des pièces jointes dépasse la limite de 25 Mo.');
  }
  const transport = smtpTransport(account);
  const html = sanitizeHtml(String(message.htmlBody || ''), {
    allowedTags: ['p', 'div', 'span', 'br', 'hr', 'b', 'strong', 'i', 'em', 'u', 's', 'blockquote', 'pre', 'code', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'a', 'img'],
    allowedAttributes: { '*': ['style'], a: ['href', 'title'], img: ['src', 'alt', 'width', 'height'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['data'] },
    allowedStyles: {
      '*': {
        color: [/^#[0-9a-f]{3,8}$/i, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i],
        'background-color': [/^#[0-9a-f]{3,8}$/i, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i],
        'font-family': [/^[a-z0-9 ,'-]{1,80}$/i],
        'font-size': [/^(?:xx-small|x-small|small|medium|large|x-large|xx-large|\d+(?:\.\d+)?(?:px|pt|em|rem|%))$/i],
        'font-weight': [/^(?:normal|bold|[1-9]00)$/i],
        'font-style': [/^(?:normal|italic|oblique)$/i],
        'text-decoration': [/^(?:none|underline|line-through)(?:\s+solid)?$/i],
        'text-align': [/^(?:left|center|right|justify)$/i]
      }
    },
    disallowedTagsMode: 'discard'
  });
  try {
    const mail = {
      from: { name: account.name, address: account.email },
      to: String(message.to).trim(),
      cc: String(message.cc || '').trim() || undefined,
      bcc: String(message.bcc || '').trim() || undefined,
      subject: String(message.subject || '').trim() || '(Sans objet)',
      text: String(message.body || ''),
      html: html || undefined,
      attachments
    };
    const mime = account.protocol === 'imap' && account.saveSentOnServer === true
      ? await nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'windows' }).sendMail(mail)
      : null;
    if (mime) {
      // Le transport de génération conserve Cci. Le destinataire reste dans l’enveloppe SMTP.
      const separator = mime.message.indexOf('\r\n\r\n');
      if (separator < 0) throw new Error('En-têtes du message MIME invalides.');
      const headers = mime.message.subarray(0, separator + 2).toString('latin1')
        .replace(/^Bcc:[^\r\n]*\r\n(?:[ \t][^\r\n]*\r\n)*/gim, '');
      mime.message = Buffer.concat([Buffer.from(headers, 'latin1'), mime.message.subarray(separator + 2)]);
    }
    const result = await transport.sendMail(mime ? { raw: mime.message, envelope: mime.envelope, messageId: mime.messageId } : mail);
    const accepted = (Array.isArray(result.accepted) ? result.accepted : []).map((address) => String(address));
    const rejected = (Array.isArray(result.rejected) ? result.rejected : []).map((address) => String(address));
    if (!accepted.length) throw new Error('Le serveur SMTP n’a accepté aucun destinataire.');
    const outcome = { messageId: String(mime?.messageId || result.messageId || ''), accepted, rejected };
    if (mime) {
      try {
        Object.assign(outcome, await saveSentCopy(account, mime.messageId, mime.message));
      } catch (error) {
        outcome.serverCopyError = String(error.message || 'Erreur IMAP inconnue.');
      }
    } else {
      outcome.serverCopySkipped = account.protocol === 'imap' ? 'disabled' : 'pop3';
    }
    return outcome;
  } finally {
    transport.close();
  }
}

module.exports = {
  openRemoteAppender,
  copyRemoteMessage,
  createRemoteFolder,
  deleteRemoteFolder,
  deleteRemoteMessage,
  applyRemoteMessageBatch,
  emptyRemoteTrash,
  listFolders,
  moveRemoteMessage,
  renameRemoteFolder,
  sendMessage,
  setRemoteReadState,
  syncAccount,
  testConfiguration
};

