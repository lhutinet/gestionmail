const container = document.querySelector('#standalone-message');
const groupDialog = document.querySelector('#group-dialog');
const groupForm = document.querySelector('#group-form');
const groupName = document.querySelector('#group-name');
const groupSummary = document.querySelector('#group-summary');
const groupError = document.querySelector('#group-error');
let pendingGroupContactIds = [];
let activeContextMenu = null;

function closeContextMenu() {
  activeContextMenu?.remove();
  activeContextMenu = null;
}

function showContextMenu(event, items) {
  event.preventDefault();
  event.stopPropagation();
  closeContextMenu();
  const visibleItems = items.filter((item) => !item.hidden);
  if (!visibleItems.length) return;
  const menu = document.createElement('div');
  menu.className = 'context-menu';
  menu.setAttribute('role', 'menu');
  for (const item of visibleItems) {
    if (item.separator) {
      const separator = document.createElement('div');
      separator.className = 'context-menu-separator';
      menu.append(separator);
      continue;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.label;
    button.disabled = Boolean(item.disabled);
    button.addEventListener('click', () => {
      closeContextMenu();
      item.action?.();
    });
    menu.append(button);
  }
  document.body.append(menu);
  const margin = 8;
  const bounds = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(margin, Math.min(event.clientX, window.innerWidth - bounds.width - margin))}px`;
  menu.style.top = `${Math.max(margin, Math.min(event.clientY, window.innerHeight - bounds.height - margin))}px`;
  activeContextMenu = menu;
}

document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.context-menu')) closeContextMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeContextMenu();
});
window.addEventListener('blur', closeContextMenu);
window.addEventListener('resize', closeContextMenu);
document.addEventListener('scroll', closeContextMenu, true);

function formatSize(size) {
  const bytes = Number(size) || 0;
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function readableError(error) {
  return error?.message || String(error || 'Erreur inconnue');
}

function extractEmail(value) {
  const match = String(value || '').match(/<([^>]+)>|([^\s<>]+@[^\s<>]+)/);
  return String(match?.[1] || match?.[2] || value || '').trim();
}

function prefixedSubject(prefix, subject) {
  const value = String(subject || '').trim();
  return new RegExp(`^${prefix}\s*:`, 'i').test(value) ? value : `${prefix}: ${value || '(Sans objet)'}`;
}

function quotedMessageBody(message, heading) {
  return `\n\n--- ${heading} ---\nDe : ${message.sender || ''}\nÀ : ${message.recipients || ''}\nDate : ${message.receivedAt ? new Date(message.receivedAt).toLocaleString('fr-FR') : ''}\nObjet : ${message.subject || ''}\n\n${message.textBody || ''}`;
}

function extractAddresses(value) {
  const addresses = [];
  const seen = new Set();
  const pattern = /(?:"([^"]*)"|([^,<"]+?))?\s*<\s*([^<>\s,]+@[^<>\s,]+)\s*>|([\w.!#$%&'*+/=?^`{|}~-]+@[\w.-]+\.[A-Za-z]{2,})/g;
  for (const match of String(value || '').matchAll(pattern)) {
    const email = String(match[3] || match[4] || '').trim();
    const key = email.toLocaleLowerCase('en');
    if (!email || seen.has(key)) continue;
    seen.add(key);
    const rawName = String(match[1] || match[2] || '').trim().replace(/^['"]|['"]$/g, '');
    addresses.push({ name: rawName || email.split('@')[0], email });
  }
  return addresses;
}

function createAddressLine(labelText, value, selected, updateActions) {
  const line = document.createElement('div');
  line.className = 'message-address-line';
  const label = document.createElement('span');
  label.className = 'message-address-label';
  label.textContent = `${labelText} :`;
  const values = document.createElement('div');
  values.className = 'message-addresses';
  for (const address of extractAddresses(value)) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'address-chip';
    chip.textContent = address.name !== address.email ? `${address.name} <${address.email}>` : address.email;
    chip.addEventListener('click', () => {
      const key = address.email.toLocaleLowerCase('en');
      if (selected.has(key)) {
        selected.delete(key);
        chip.classList.remove('selected');
      } else {
        selected.set(key, address);
        chip.classList.add('selected');
      }
      updateActions();
    });
    chip.addEventListener('contextmenu', (event) => {
      const key = address.email.toLocaleLowerCase('en');
      showContextMenu(event, [
        { label: selected.has(key) ? 'Désélectionner cette adresse' : 'Sélectionner cette adresse', action: () => chip.click() },
        {
          label: 'Ajouter aux contacts',
          action: async () => {
            try {
              await ensureContacts([address]);
              window.alert(`${address.email} a été ajouté aux contacts.`);
            } catch (error) {
              window.alert(`Ajout impossible : ${readableError(error)}`);
            }
          }
        }
      ]);
    });
    values.append(chip);
  }
  line.append(label, previewMessageItems(values, labelText === 'De' ? 'Expéditeurs' : 'Destinataires'));
  return line;
}

async function ensureContacts(addresses) {
  const existing = await window.gestionMail.listContacts();
  const result = [];
  for (const address of addresses) {
    let contact = existing.find((item) => item.email.toLocaleLowerCase('en') === address.email.toLocaleLowerCase('en'));
    if (!contact) {
      contact = await window.gestionMail.saveContact(address);
      existing.push(contact);
    }
    result.push(contact);
  }
  return result;
}

function closeGroupDialog() {
  pendingGroupContactIds = [];
  groupError.textContent = '';
  if (groupDialog.open) groupDialog.close();
}

function openGroupDialog(contactIds) {
  const ids = [...new Set(contactIds.map(String).filter(Boolean))];
  if (ids.length < 2) return;
  pendingGroupContactIds = ids;
  groupForm.reset();
  groupError.textContent = '';
  groupSummary.textContent = `${ids.length} contacts sélectionnés`;
  groupDialog.showModal();
  groupName.focus();
}

document.querySelector('#close-group').addEventListener('click', closeGroupDialog);
document.querySelector('#cancel-group').addEventListener('click', closeGroupDialog);
groupDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeGroupDialog();
});
groupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = groupName.value.trim();
  if (!name) {
    groupError.textContent = 'Indiquez le nom du groupe.';
    groupName.focus();
    return;
  }
  const submitButton = groupForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  groupError.textContent = 'Création en cours…';
  try {
    await window.gestionMail.saveContactGroup(name, pendingGroupContactIds);
    closeGroupDialog();
    window.alert(`Le groupe « ${name} » a été créé.`);
  } catch (error) {
    groupError.textContent = `Création impossible : ${readableError(error)}`;
  } finally {
    submitButton.disabled = false;
  }
});

async function loadMessage() {
  const messageId = new URLSearchParams(window.location.search).get('id');
  if (!messageId) throw new Error('Identifiant du message manquant.');
  const message = await window.gestionMail.getMessage(messageId);
  document.title = message.subject || '(Sans objet)';
  container.replaceChildren();

  const title = document.createElement('h1');
  title.textContent = message.subject || '(Sans objet)';
  const selectedAddresses = new Map();
  const contactActions = document.createElement('div');
  contactActions.className = 'standalone-contact-actions';
  const reply = document.createElement('button');
  reply.type = 'button';
  reply.textContent = '↩ Répondre';
  reply.title = 'Répondre';
  reply.addEventListener('click', async () => {
    try {
      await window.gestionMail.requestComposer({
        accountId: message.accountId === '__local__' ? '' : message.accountId,
        to: extractEmail(message.sender),
        subject: prefixedSubject('Re', message.subject),
        body: quotedMessageBody(message, 'Message d’origine')
      });
    } catch (error) {
      window.alert(`Impossible de répondre : ${readableError(error)}`);
    }
  });
  const forward = document.createElement('button');
  forward.type = 'button';
  forward.textContent = '→ Transférer';
  forward.title = 'Transférer';
  forward.addEventListener('click', async () => {
    try {
      await window.gestionMail.requestComposer({
        accountId: message.accountId === '__local__' ? '' : message.accountId,
        subject: prefixedSubject('Tr', message.subject),
        body: quotedMessageBody(message, 'Message transféré')
      });
    } catch (error) {
      window.alert(`Impossible de transférer : ${readableError(error)}`);
    }
  });
  const replyAll = document.createElement('button');
  replyAll.type = 'button';
  replyAll.textContent = '↩ Répondre à tous';
  replyAll.title = 'Répondre à tous';
  replyAll.addEventListener('click', async () => {
    try {
      const prefill = await window.gestionMail.prepareReplyAll(message.id);
      await window.gestionMail.requestComposer(prefill);
    } catch (error) {
      window.alert(`Impossible de répondre à tous : ${readableError(error)}`);
    }
  });
  const addContacts = document.createElement('button');
  addContacts.type = 'button';
  addContacts.className = 'icon-action';
  addContacts.hidden = true;
  const createGroup = document.createElement('button');
  createGroup.type = 'button';
  createGroup.className = 'icon-action';
  createGroup.hidden = true;
  const updateActions = () => {
    const count = selectedAddresses.size;
    addContacts.hidden = count === 0;
    addContacts.textContent = `♙＋${count}`;
    addContacts.title = `Ajouter ${count} adresse${count > 1 ? 's' : ''} aux contacts`;
    addContacts.setAttribute('aria-label', addContacts.title);
    createGroup.hidden = count < 2;
    createGroup.textContent = `♟＋${count}`;
    createGroup.title = `Créer un groupe avec ${count} adresse${count > 1 ? 's' : ''}`;
    createGroup.setAttribute('aria-label', createGroup.title);
  };
  addContacts.addEventListener('click', async () => {
    try {
      await ensureContacts([...selectedAddresses.values()]);
      window.alert('Les adresses sélectionnées ont été ajoutées aux contacts.');
    } catch (error) {
      window.alert(`Ajout impossible : ${readableError(error)}`);
    }
  });
  createGroup.addEventListener('click', async () => {
    try {
      createGroup.disabled = true;
      const contacts = await ensureContacts([...selectedAddresses.values()]);
      openGroupDialog(contacts.map((contact) => contact.id));
    } catch (error) {
      window.alert(`Création impossible : ${readableError(error)}`);
    } finally {
      createGroup.disabled = false;
    }
  });
  const more = document.createElement('details');
  more.className = 'reader-more';
  const moreLabel = document.createElement('summary');
  moreLabel.textContent = 'Plus';
  const moreActions = document.createElement('div');
  moreActions.className = 'reader-more-actions';
  moreActions.append(replyAll);
  more.append(moreLabel, moreActions);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = 'Supprimer';
  const removalStatus = document.createElement('div');
  removalStatus.setAttribute('role', 'status');
  remove.addEventListener('click', async () => {
    remove.disabled = true;
    let removed = false;
    try {
      if (message.accountId === '__local__') {
        if (!window.confirm('Supprimer définitivement la copie locale ?')) return;
        await window.gestionMail.deleteLocalMessage(message.id);
        removed = true;
        removalStatus.textContent = 'Copie locale supprimée.';
        return;
      }
      const folders = await window.gestionMail.listFolders(message.accountId);
      const trash = folders.find(folder => folder.specialUse === '\\Trash') ||
        folders.find(folder => /^(corbeille|trash|deleted items)$/i.test(folder.name || folder.path));
      if (!trash) throw new Error('Aucun dossier Corbeille détecté.');
      const permanent = message.folder === trash.path;
      if (permanent && !window.confirm('Supprimer définitivement le mail de la Corbeille ?')) return;
      const result = await window.gestionMail.trashRemoteMessages(message.accountId, [message.id], trash.path, permanent);
      removed = result.processedIds.includes(message.id);
      if (!removed) throw new Error(result.errors[0] || 'La suppression a échoué.');
      removalStatus.textContent = permanent ? 'Mail supprimé.' : 'Mail déplacé dans la Corbeille.';
      if (result.undoToken) {
        const undo = document.createElement('button');
        undo.type = 'button';
        undo.textContent = 'Annuler';
        undo.addEventListener('click', async () => {
          undo.remove();
          try {
            const restored = await window.gestionMail.undoTrash([result.undoToken]);
            removalStatus.textContent = restored.restored ? 'Mail restauré. Rouvrez-le depuis sa liste de messages.' : restored.errors[0];
          } catch (error) { removalStatus.textContent = readableError(error); }
        });
        removalStatus.append(' ', undo);
        setTimeout(() => undo.remove(), result.undoDuration);
      }
    } catch (error) { removalStatus.textContent = readableError(error); }
    finally { remove.disabled = removed; }
  });
  contactActions.append(reply, forward, remove, more, addContacts, createGroup);
  const headers = document.createElement('div');
  headers.className = 'message-headers';
  const sender = createAddressLine('De', message.sender, selectedAddresses, updateActions);
  const recipients = createAddressLine('À', message.recipients, selectedAddresses, updateActions);
  const date = document.createElement('div');
  date.textContent = message.receivedAt ? new Date(message.receivedAt).toLocaleString('fr-FR') : '';
  headers.append(sender, recipients, date);

  const body = document.createElement('div');
  body.className = 'message-body';
  if (message.htmlBody) {
    body.classList.add('message-html');
    body.innerHTML = message.htmlBody;
  } else {
    body.textContent = message.textBody || 'Ce message ne contient pas de contenu affichable.';
  }
  container.append(title, contactActions, removalStatus, headers);
  const remoteImages = body.querySelectorAll('img[data-remote-src]');
  if (remoteImages.length) {
    const notice = document.createElement('div');
    notice.className = 'remote-images-notice';
    const warning = document.createElement('span');
    warning.textContent = `${remoteImages.length} image${remoteImages.length > 1 ? 's' : ''} Internet bloquée${remoteImages.length > 1 ? 's' : ''} pour protéger votre vie privée.`;
    const show = document.createElement('button');
    show.type = 'button';
    show.className = 'remote-images-button';
    show.textContent = 'Afficher les images distantes';
    show.addEventListener('click', () => {
      for (const image of remoteImages) {
        image.src = image.dataset.remoteSrc;
        image.removeAttribute('data-remote-src');
      }
      notice.remove();
    });
    notice.append(warning, show);
    container.append(notice);
  }
  container.append(body);
  const translation = translationButton(message.textBody || body.innerText);
  moreActions.append(translation, calendarMessageButton(message));

  if (message.attachments?.length) {
    const attachments = document.createElement('div');
    attachments.className = 'message-attachment-list';
    for (const attachment of message.attachments) {
      const item = document.createElement('div');
      item.className = 'attachment-item';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'attachment-button';
      const info = document.createElement('span');
      info.className = 'attachment-info';
      info.textContent = `${attachment.filename} · ${attachment.contentType || 'Fichier'} · ${formatSize(attachment.size)}`;
      button.textContent = 'Ouvrir';
      button.title = 'Ouvrir avec l’application Windows par défaut';
      button.addEventListener('click', async () => {
        try {
          await window.gestionMail.openAttachment(message.id, attachment.attachmentIndex);
        } catch (error) {
          window.alert(`Impossible d’ouvrir la pièce jointe : ${readableError(error)}`);
        }
      });
      const save = document.createElement('button');
      save.type = 'button';
      save.className = 'attachment-save-button';
      save.textContent = 'Télécharger';
      save.title = 'Enregistrer la pièce jointe dans un dossier';
      save.addEventListener('click', async () => {
        try {
          await window.gestionMail.saveAttachment(message.id, attachment.attachmentIndex);
        } catch (error) {
          window.alert(`Impossible d’enregistrer la pièce jointe : ${readableError(error)}`);
        }
      });
      item.addEventListener('contextmenu', (event) => showContextMenu(event, [
        { label: `Ouvrir ${attachment.filename}`, action: () => button.click() },
        { label: 'Enregistrer dans Téléchargements', action: () => save.click() }
      ]));
      item.append(info, button, save);
      if (/\.pdf$/i.test(attachment.filename) || attachment.contentType === 'application/pdf') {
        const preview = document.createElement('button');
        preview.type = 'button';
        preview.className = 'attachment-button';
        preview.textContent = 'Aperçu PDF';
        preview.addEventListener('click', async () => {
          try { await window.gestionMail.previewPdf(message.id, attachment.attachmentIndex); }
          catch (error) { window.alert(readableError(error)); }
        });
        item.append(preview);
      }
      attachments.append(item);
    }
    const attachmentPreview = previewMessageItems(attachments, 'Pièces jointes');
    attachmentPreview.classList.add('received-attachments');
    title.after(attachmentPreview);
  }
  if (!message.isRead) {
    try {
      await window.gestionMail.setMessageRead(message.id, true);
    } catch (error) {
      console.warn('Impossible de mettre à jour l’état lu du message.', error);
    }
  }
}

document.addEventListener('contextmenu', (event) => {
  if (event.defaultPrevented) return;
  const button = event.target.closest('button');
  if (button && !button.disabled && !button.closest('.context-menu')) {
    showContextMenu(event, [{
      label: String(button.title || button.getAttribute('aria-label') || button.textContent || 'Exécuter').trim(),
      action: () => button.click()
    }]);
    return;
  }
  const selection = window.getSelection();
  if (selection?.isCollapsed === false) {
    showContextMenu(event, [{ label: 'Copier', action: () => window.gestionMail.editorCommand('copy') }]);
  }
});

function applyInterfaceColor(value) {
  const color = /^#[0-9a-f]{6}$/i.test(String(value || '')) ? String(value).toLowerCase() : '#6ee7d2';
  const rgb = [1, 3, 5].map((index) => Number.parseInt(color.slice(index, index + 2), 16));
  const toHex = (channels) => `#${channels.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
  const mix = (target, amount) => toHex(rgb.map((channel, index) => channel + (target[index] - channel) * amount));
  const linear = rgb.map((channel) => {
    const normalized = channel / 255;
    return normalized <= .04045 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4;
  });
  const luminance = .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
  const root = document.documentElement.style;
  const darkSkin = ['graphite', 'neon'].includes(document.documentElement.dataset.skin);
  root.setProperty('--accent-color', color);
  root.setProperty('--accent-contrast', (luminance + .05) / .064 >= 1.05 / (luminance + .05) ? '#102033' : '#ffffff');
  root.setProperty('--accent-strong', mix(darkSkin ? [255, 255, 255] : [0, 0, 0], .38));
  root.setProperty('--accent-mid', mix([255, 255, 255], darkSkin ? .28 : .38));
  root.setProperty('--accent-soft', mix(darkSkin ? [18, 22, 28] : [255, 255, 255], .82));
  root.setProperty('--accent-ring', `${color}38`);
  root.setProperty('--accent-ink', mix(darkSkin ? [255, 255, 255] : [16, 32, 51], darkSkin ? .75 : .68));
}

function applyWindowSettings(settings) {
  const fontSize = [13, 14, 15, 16, 17].includes(Number(settings.fontSize)) ? Number(settings.fontSize) : 15;
  document.documentElement.style.setProperty('--ui-font-size', `${fontSize - 2}px`);
  document.documentElement.dataset.skin = ['classic', 'ocean', 'graphite', 'sand', 'neon', 'candy', 'forest', 'steel'].includes(String(settings.interfaceSkin))
    ? String(settings.interfaceSkin)
    : 'classic';
  document.documentElement.dataset.layout = (settings.interfaceLayout ?? (settings.interfaceSkin === 'steel' ? 'compact' : 'standard')) === 'compact'
    ? 'compact' : 'standard';
  const radius = Math.min(28, Math.max(4, Number(settings.cornerRadius) || 9));
  const dim = Math.min(70, Math.max(0, Number(settings.backgroundDim) || 0));
  const backgroundUrl = String(settings.backgroundImageUrl || '');
  document.documentElement.style.setProperty('--ui-radius', `${radius}px`);
  document.documentElement.style.setProperty('--wallpaper-dim', String(dim / 100));
  document.documentElement.style.setProperty('--custom-background-image', backgroundUrl ? `url(${JSON.stringify(backgroundUrl)})` : 'none');
  document.documentElement.classList.toggle('has-wallpaper', Boolean(backgroundUrl));
  applyInterfaceColor(settings.interfaceColor);
}

window.gestionMail.onSettingsChanged(applyWindowSettings);

async function initialiseMessageWindow() {
  const settings = await window.gestionMail.getSettings();
  applyWindowSettings(settings);
  await loadMessage();
}

initialiseMessageWindow().catch((error) => {
  container.replaceChildren();
  const failure = document.createElement('div');
  failure.className = 'error';
  failure.textContent = `Impossible d’ouvrir ce message : ${readableError(error)}`;
  container.append(failure);
});
