const accountDialog = document.querySelector('#account-dialog');
const accountForm = document.querySelector('#account-form');
const accountError = document.querySelector('#form-error');
const accountList = document.querySelector('#account-list');
const accountSelector = document.querySelector('#account-selector');
const folderList = document.querySelector('#folder-list');
const favoriteList = document.querySelector('#favorite-list');
const localFolderList = document.querySelector('#local-folder-list');
const mailToolbarShortcuts = document.querySelector('#mail-toolbar-shortcuts');
const localSidebar = document.querySelector('.local-sidebar');
const localSidebarToggle = document.querySelector('#toggle-local-sidebar');
const steelLocalResizer = document.querySelector('#steel-local-resizer');
const steelFavoritesResizer = document.querySelector('#steel-favorites-resizer');
const steelMailResizer = document.querySelector('#steel-mail-resizer');
const steelReaderLayoutSelect = document.querySelector('#steel-reader-layout');
const accountSidebar = document.querySelector('.sidebar');
const localSidebarAccount = document.querySelector('#local-sidebar-account');
const folderCopyProgress = document.querySelector('#folder-copy-progress');
const folderCopyProgressLabel = document.querySelector('#folder-copy-progress-label');
const folderCopyProgressBar = document.querySelector('#folder-copy-progress-bar');
const folderCopyProgressDetail = document.querySelector('#folder-copy-progress-detail');
const saveAccountButton = document.querySelector('#save-account');
const deleteAccountButton = document.querySelector('#delete-account');
const statusLine = document.querySelector('#status-line');
const sendReport = document.querySelector('#send-report');
const sendReportText = document.querySelector('#send-report-text');
const sendReportOpen = document.querySelector('#send-report-open');
let sentReportDestination = null;
document.querySelector('#send-report-close').addEventListener('click', () => { sendReport.hidden = true; });
const welcome = document.querySelector('#welcome');
const mailView = document.querySelector('#mail-view');
const messageList = document.querySelector('#message-list');
const messageContent = document.querySelector('#message-content');
const syncButton = document.querySelector('#sync-button');
const composeButton = document.querySelector('#new-message');
const trashFolderButton = document.querySelector('#trash-folder-button');
const composeDialog = document.querySelector('#compose-dialog');
const composeDragHandle = composeDialog.querySelector('.compose-drag-handle');
const composeForm = document.querySelector('#compose-form');
const composeError = document.querySelector('#compose-error');
const sendButton = document.querySelector('#send-message');
const saveDraftButton = document.querySelector('#save-draft');
const composeDraftStatus = document.querySelector('#compose-draft-status');
const searchInput = document.querySelector('#message-search');
const searchScope = document.querySelector('#search-scope');
const bulkActions = document.querySelector('#bulk-actions');
const bulkCount = document.querySelector('#bulk-count');
const bulkTarget = document.querySelector('#bulk-target');
const autoSyncSelect = document.querySelector('#auto-sync');
const selectedAttachments = document.querySelector('#selected-attachments');
const composeAttachmentsDropzone = document.querySelector('#compose-attachments-dropzone');
const composeBodyEditor = document.querySelector('#compose-body-editor');
const composeToolbar = document.querySelector('#compose-toolbar');
const composeFormat = document.querySelector('#compose-format');
const composeFontSize = document.querySelector('#compose-font-size');
const composeFontFamily = document.querySelector('#compose-font-family');
const composeTextColor = document.querySelector('#compose-text-color');
const composeBackgroundColor = document.querySelector('#compose-background-color');
const composeLinkUrl = document.querySelector('#compose-link-url');
const composeTemplate = document.querySelector('#compose-template');
const signatureDialog = document.querySelector('#signature-dialog');
const signatureForm = document.querySelector('#signature-form');
const signatureText = document.querySelector('#signature-text');
const signatureError = document.querySelector('#signature-error');
const recipientEditors = {
  to: document.querySelector('#compose-to-editor'),
  cc: document.querySelector('#compose-cc-editor'),
  bcc: document.querySelector('#compose-bcc-editor')
};
const recipientTokenContainers = {
  to: document.querySelector('#compose-to-tokens'),
  cc: document.querySelector('#compose-cc-tokens'),
  bcc: document.querySelector('#compose-bcc-tokens')
};
const recipientDropZones = {
  to: document.querySelector('[data-recipient-type="to"]'),
  cc: document.querySelector('[data-recipient-type="cc"]'),
  bcc: document.querySelector('[data-recipient-type="bcc"]')
};
const copyLocalDialog = document.querySelector('#copy-local-dialog');
const copyLocalForm = document.querySelector('#copy-local-form');
const copyLocalTarget = document.querySelector('#copy-local-target');
const copyLocalError = document.querySelector('#copy-local-error');
const localFolderDialog = document.querySelector('#local-folder-dialog');
const localFolderForm = document.querySelector('#local-folder-form');
const localFolderName = document.querySelector('#local-folder-name');
const localFolderError = document.querySelector('#local-folder-error');
const serverFolderDialog = document.querySelector('#server-folder-dialog');
const serverFolderForm = document.querySelector('#server-folder-form');
const serverFolderName = document.querySelector('#server-folder-name');
const serverFolderError = document.querySelector('#server-folder-error');
const settingsDialog = document.querySelector('#settings-dialog');
const settingsForm = document.querySelector('#settings-form');
const settingsError = document.querySelector('#settings-error');
const saveSettingsButton = document.querySelector('#save-settings');
const todoButton = document.querySelector('#todo-button');
const todoDialog = document.querySelector('#todo-dialog');
const todoForm = document.querySelector('#todo-form');
const todoList = document.querySelector('#todo-list');
const todoError = document.querySelector('#todo-error');
const todoCount = document.querySelector('#todo-count');
const ideasDialog = document.querySelector('#ideas-dialog');
const ideaForm = document.querySelector('#idea-form');
const ideaList = document.querySelector('#idea-list');
const ideaError = document.querySelector('#idea-error');
const ideasAdminDialog = document.querySelector('#ideas-admin-dialog');
const ideasAdminForm = document.querySelector('#ideas-admin-form');
const ideasAdminTitle = document.querySelector('#ideas-admin-title');
const ideasAdminHelp = document.querySelector('#ideas-admin-help');
const ideasAdminConfirmField = document.querySelector('#ideas-admin-confirm-field');
const ideasAdminError = document.querySelector('#ideas-admin-error');
const ideasAdminButton = document.querySelector('#ideas-admin-button');
const ideasAdminPasswordButton = document.querySelector('#ideas-admin-password-button');
const submitIdeasAdmin = document.querySelector('#submit-ideas-admin');
const advancedSearchDialog = document.querySelector('#advanced-search-dialog');
const advancedSearchForm = document.querySelector('#advanced-search-form');
const advancedSearchError = document.querySelector('#advanced-search-error');
const rulesDialog = document.querySelector('#rules-dialog');
const ruleForm = document.querySelector('#rule-form');
const ruleList = document.querySelector('#rule-list');
const ruleError = document.querySelector('#rule-error');
const ruleAccount = document.querySelector('#rule-account');
const ruleTargetType = document.querySelector('#rule-target-type');
const ruleTargetValue = document.querySelector('#rule-target-value');
const draftsDialog = document.querySelector('#drafts-dialog');
const draftList = document.querySelector('#draft-list');
const draftError = document.querySelector('#draft-error');
const draftCount = document.querySelector('#draft-count');
const contactsDialog = document.querySelector('#contacts-dialog');
const contactForm = document.querySelector('#contact-form');
const contactList = document.querySelector('#contact-list');
const contactSearch = document.querySelector('#contact-search');
const contactError = document.querySelector('#contact-error');
const deleteContactButton = document.querySelector('#delete-contact');
const writeContactButton = document.querySelector('#write-contact');
const contactEmails = document.querySelector('#contact-emails');
const contactGroupList = document.querySelector('#contact-group-list');
const createContactGroupButton = document.querySelector('#create-contact-group');
const recipientPickerDialog = document.querySelector('#recipient-picker-dialog');
const recipientPickerForm = document.querySelector('#recipient-picker-form');
const recipientPickerList = document.querySelector('#recipient-picker-list');
const recipientPickerTitle = document.querySelector('#recipient-picker-title');
const recipientPickerError = document.querySelector('#recipient-picker-error');
const contactGroupDialog = document.querySelector('#contact-group-dialog');
const contactGroupForm = document.querySelector('#contact-group-form');
const contactGroupName = document.querySelector('#contact-group-name');
const contactGroupSummary = document.querySelector('#contact-group-summary');
const contactGroupError = document.querySelector('#contact-group-error');

let accounts = [];
let selectedAccountId = null;
let selectedFolder = 'INBOX';
let folders = [];
let localFolders = [];
let messages = [];
const selectedMessageIds = new Set();
let openedMessageId = null;
const expandedConversationKeys = new Set();
let globalSearchTimer = null;
let advancedSearchActive = false;
let advancedSearchCriteria = null;
let searchGeneration = 0;
const unreadFilter = document.querySelector('#filter-unread');
const selectVisibleButton = document.querySelector('#select-visible-messages');
const clearMessageSearch = document.querySelector('#clear-message-search');
const syncState = document.querySelector('#sync-state');
let syncingFolderKey = '';
let pendingOAuthTokens = null;
let composeAttachments = [];
const composeRecipients = { to: [], cc: [], bcc: [] };
let autoSyncTimer = null;
let composeSelectionRange = null;
let lastAppliedComposeColor = null;
let lastAppliedComposeBackground = null;
let composerData = { signature: '', templates: [] };
let syncInProgress = false;
let trashInProgress = false;
let fullFolderLoading = false;
let showAllFolderMessages = false;
let viewingLocal = false;
let messageToCopy = null;
let localFolderResolver = null;
let localFolderParentId = null;
let serverFolderParent = null;
let folderCopyInProgress = false;
let contacts = [];
let contactGroups = [];
let todos = [];
let ideas = [];
let canAdministerIdeas = false;
let canConfigureIdeasAdminPassword = false;
let todoFilter = 'open';
let mailRules = [];
let ruleServerFolders = [];
let drafts = [];
let currentDraftId = null;
let draftSaveTimer = null;
let suspendDraftAutosave = false;
const selectedContactIds = new Set();
let recipientTarget = 'to';
const ownedIdeasStorageKey = 'gestionmail.ideas.owned.v1';

function readOwnedIdeas() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ownedIdeasStorageKey) || '[]');
    return (Array.isArray(parsed) ? parsed : [])
      .filter((item) => /^[0-9a-f-]{36}$/i.test(String(item?.id || '')) && /^[0-9a-f]{64}$/i.test(String(item?.viewToken || '')))
      .slice(0, 50);
  } catch {
    return [];
  }
}

function saveOwnedIdeas(owned) {
  localStorage.setItem(ownedIdeasStorageKey, JSON.stringify(owned.slice(0, 50)));
}

function rememberOwnedIdea(id, viewToken) {
  const current = readOwnedIdeas().filter((item) => item.id !== id);
  saveOwnedIdeas([{ id, viewToken }, ...current]);
}

function pruneOwnedIdeas(visibleIdeas) {
  const visibleIds = new Set(visibleIdeas.map((idea) => idea.id));
  saveOwnedIdeas(readOwnedIdeas().filter((item) => visibleIds.has(item.id)));
}
let pendingGroupContactIds = [];
let contactGroupCreatedMessage = '';
let pendingGroupId = null;
const collapsedFolders = new Set();
const collapsedLocalFolders = new Set();
let currentSettings = {
  autoSyncMinutes: 0,
  notificationsEnabled: true,
  fontSize: 15,
  interfaceSkin: 'classic',
  interfaceLayout: 'standard',
  interfaceColor: '#6ee7d2',
  cornerRadius: 9,
  backgroundImage: '',
  backgroundImageUrl: '',
  backgroundDim: 20,
  minimizeToTray: false,
  groupConversations: true,
  toolbarShortcuts: ['inbox', 'compose', 'sent'],
  autoUpdateEnabled: true,
  dataDirectory: ''
};
let pendingBackgroundImage = '';
let pendingBackgroundImageUrl = '';
const lastAccountStorageKey = 'gestionmail.lastAccountId';
const columnWidthsStorageKey = 'gestionmail.columnWidths';
const steelColumnWidthsStorageKey = 'gestionmail.columnWidths.steel';
const localSidebarCollapsedStorageKey = 'gestionmail.localSidebarCollapsed';
const steelLocalSidebarCollapsedStorageKey = 'gestionmail.localSidebarCollapsed.steel';
const steelLocalHeightStorageKey = 'gestionmail.localHeight.steel';
const steelReaderLayoutStorageKey = 'gestionmail.readerLayout.steel';
const composeGeometryStorageKey = 'gestionmail.composeGeometry';
const defaultColumnWidths = { local: 190, accounts: 250, messages: 360 };
const steelColumnWidths = { local: 155, accounts: 175, messages: 610 };
let columnLayout = 'standard';
let columnWidths = { ...defaultColumnWidths };
let steelLocalHeight = Number(localStorage.getItem(steelLocalHeightStorageKey)) || null;
let steelReaderLayout = localStorage.getItem(steelReaderLayoutStorageKey) === 'stacked' ? 'stacked' : 'side';
const steelPaneHeights = {
  favorites: {
    panel: favoriteList,
    separator: steelFavoritesResizer,
    key: 'gestionmail.favoritesHeight.steel',
    variable: '--steel-favorites-height',
    min: 24,
    max: () => Math.max(24, accountSidebar.clientHeight - 160),
    defaultHeight: () => null,
    visible: () => columnLayout === 'steel'
  },
  messages: {
    panel: messageList,
    separator: steelMailResizer,
    key: 'gestionmail.messagesHeight.steel',
    variable: '--steel-messages-height',
    min: 100,
    max: () => Math.max(100, mailView.clientHeight - 125),
    defaultHeight: () => Math.round((mailView.clientHeight - 5) / 2),
    visible: () => columnLayout === 'steel' && steelReaderLayout === 'stacked' && !mailView.hidden
  }
};
for (const pane of Object.values(steelPaneHeights)) {
  pane.height = Number(localStorage.getItem(pane.key)) || null;
}

function applyInterfaceFontSize(value) {
  const size = [13, 14, 15, 16, 17].includes(Number(value)) ? Number(value) : 15;
  document.documentElement.style.setProperty('--ui-font-size', `${size - 2}px`);
}

function constrainComposeDialog() {
  if (!composeDialog.open || !composeDialog.style.left) return;
  const rect = composeDialog.getBoundingClientRect();
  const width = Math.min(Math.round(rect.width), Math.max(320, window.innerWidth - 16));
  const height = Math.min(Math.round(rect.height), Math.max(320, window.innerHeight - 16));
  const left = Math.min(Math.max(8, Math.round(rect.left)), Math.max(8, window.innerWidth - width - 8));
  const top = Math.min(Math.max(8, Math.round(rect.top)), Math.max(8, window.innerHeight - height - 8));
  Object.assign(composeDialog.style, {
    position: 'fixed', left: `${left}px`, top: `${top}px`, right: 'auto', bottom: 'auto',
    width: `${width}px`, height: `${height}px`, margin: '0'
  });
}

function saveComposeDialogGeometry() {
  if (!composeDialog.open) return;
  if (!composeDialog.style.left) {
    const initialRect = composeDialog.getBoundingClientRect();
    Object.assign(composeDialog.style, {
      position: 'fixed', left: `${initialRect.left}px`, top: `${initialRect.top}px`, right: 'auto', bottom: 'auto',
      width: `${initialRect.width}px`, height: `${initialRect.height}px`, margin: '0'
    });
  }
  constrainComposeDialog();
  const rect = composeDialog.getBoundingClientRect();
  localStorage.setItem(composeGeometryStorageKey, JSON.stringify({
    left: Math.round(rect.left), top: Math.round(rect.top),
    width: Math.round(rect.width), height: Math.round(rect.height)
  }));
}

function applyComposeDialogGeometry() {
  try {
    const geometry = JSON.parse(localStorage.getItem(composeGeometryStorageKey) || 'null');
    if (!geometry || ![geometry.left, geometry.top, geometry.width, geometry.height].every(Number.isFinite)) return;
    Object.assign(composeDialog.style, {
      position: 'fixed', left: `${geometry.left}px`, top: `${geometry.top}px`, right: 'auto', bottom: 'auto',
      width: `${geometry.width}px`, height: `${geometry.height}px`, margin: '0'
    });
    constrainComposeDialog();
  } catch {
    localStorage.removeItem(composeGeometryStorageKey);
  }
}

function resetComposeDialogGeometry() {
  localStorage.removeItem(composeGeometryStorageKey);
  for (const property of ['position', 'left', 'top', 'right', 'bottom', 'width', 'height', 'margin']) {
    composeDialog.style.removeProperty(property);
  }
}

let composeDrag = null;
composeDragHandle.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || event.target.closest('button, input, select, textarea')) return;
  const rect = composeDialog.getBoundingClientRect();
  Object.assign(composeDialog.style, {
    position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`, right: 'auto', bottom: 'auto',
    width: `${rect.width}px`, height: `${rect.height}px`, margin: '0'
  });
  composeDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
  composeDragHandle.setPointerCapture(event.pointerId);
  event.preventDefault();
});
composeDragHandle.addEventListener('pointermove', (event) => {
  if (!composeDrag || composeDrag.pointerId !== event.pointerId) return;
  const rect = composeDialog.getBoundingClientRect();
  const left = Math.min(Math.max(8, composeDrag.left + event.clientX - composeDrag.x), Math.max(8, window.innerWidth - rect.width - 8));
  const top = Math.min(Math.max(8, composeDrag.top + event.clientY - composeDrag.y), Math.max(8, window.innerHeight - rect.height - 8));
  composeDialog.style.left = `${left}px`;
  composeDialog.style.top = `${top}px`;
});
composeDragHandle.addEventListener('pointerup', (event) => {
  if (!composeDrag || composeDrag.pointerId !== event.pointerId) return;
  composeDrag = null;
  if (composeDragHandle.hasPointerCapture(event.pointerId)) composeDragHandle.releasePointerCapture(event.pointerId);
  saveComposeDialogGeometry();
});
composeDragHandle.addEventListener('pointercancel', () => { composeDrag = null; });
composeDragHandle.addEventListener('dblclick', (event) => {
  if (event.target.closest('button, input, select, textarea')) return;
  resetComposeDialogGeometry();
});

let composeResizeFrame = null;
new ResizeObserver(() => {
  if (!composeDialog.open || composeDrag) return;
  cancelAnimationFrame(composeResizeFrame);
  composeResizeFrame = requestAnimationFrame(saveComposeDialogGeometry);
}).observe(composeDialog);
window.addEventListener('resize', () => {
  if (composeDialog.open && composeDialog.style.left) saveComposeDialogGeometry();
});

function applyInterfaceSkin(value) {
  const skin = ['classic', 'ocean', 'graphite', 'sand', 'neon', 'candy', 'forest', 'steel'].includes(String(value)) ? String(value) : 'classic';
  document.documentElement.dataset.skin = skin;
}

function applyInterfaceLayout(value) {
  const compact = value === 'compact';
  document.documentElement.dataset.layout = compact ? 'compact' : 'standard';
  const layout = compact ? 'steel' : 'standard';
  if (layout !== columnLayout) {
    columnLayout = layout;
    loadColumnWidths();
    applyColumnWidths();
    loadLocalSidebarCollapsed();
  }
  applySteelReaderLayout();
  renderMailToolbarShortcuts();
}

function applyInterfaceAppearance(settings) {
  applyInterfaceSkin(settings.interfaceSkin);
  applyInterfaceLayout(settings.interfaceLayout ?? (settings.interfaceSkin === 'steel' ? 'compact' : 'standard'));
  const radius = Math.min(28, Math.max(4, Number(settings.cornerRadius) || 9));
  const dim = Math.min(70, Math.max(0, Number(settings.backgroundDim) || 0));
  const backgroundUrl = String(settings.backgroundImageUrl || '');
  const root = document.documentElement;
  root.style.setProperty('--ui-radius', `${radius}px`);
  root.style.setProperty('--wallpaper-dim', String(dim / 100));
  root.style.setProperty('--custom-background-image', backgroundUrl ? `url(${JSON.stringify(backgroundUrl)})` : 'none');
  root.classList.toggle('has-wallpaper', Boolean(backgroundUrl));
}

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
  const darkContrast = (luminance + .05) / (.014 + .05);
  const lightContrast = 1.05 / (luminance + .05);
  const root = document.documentElement.style;
  const darkSkin = ['graphite', 'neon'].includes(document.documentElement.dataset.skin);
  root.setProperty('--accent-color', color);
  root.setProperty('--accent-contrast', darkContrast >= lightContrast ? '#102033' : '#ffffff');
  root.setProperty('--accent-strong', mix(darkSkin ? [255, 255, 255] : [0, 0, 0], .38));
  root.setProperty('--accent-mid', mix([255, 255, 255], darkSkin ? .28 : .38));
  root.setProperty('--accent-soft', mix(darkSkin ? [18, 22, 28] : [255, 255, 255], .82));
  root.setProperty('--accent-softer', mix(darkSkin ? [18, 22, 28] : [255, 255, 255], .9));
  root.setProperty('--accent-ring', `${color}38`);
  root.setProperty('--accent-ink', mix(darkSkin ? [255, 255, 255] : [16, 32, 51], darkSkin ? .75 : .68));
}

let contextMenu = null;

function closeContextMenu() {
  contextMenu?.remove();
  contextMenu = null;
}

function showContextMenu(event, items) {
  event.preventDefault();
  event.stopPropagation();
  closeContextMenu();
  const available = items.filter((item) => item && (!item.hidden));
  if (!available.length) return;
  const menu = document.createElement('div');
  menu.className = 'context-menu';
  menu.setAttribute('role', 'menu');
  for (const item of available) {
    if (item.separator) {
      const separator = document.createElement('div');
      separator.className = 'context-menu-separator';
      menu.append(separator);
      continue;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = item.danger ? 'danger' : '';
    button.textContent = item.label;
    button.disabled = Boolean(item.disabled);
    button.setAttribute('role', 'menuitem');
    button.addEventListener('pointerdown', (pointerEvent) => pointerEvent.preventDefault());
    button.addEventListener('click', async () => {
      closeContextMenu();
      try {
        await item.action?.();
      } catch (error) {
        statusLine.textContent = readableError(error);
      }
    });
    menu.append(button);
  }
  document.body.append(menu);
  const bounds = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(6, Math.min(event.clientX, window.innerWidth - bounds.width - 6))}px`;
  menu.style.top = `${Math.max(6, Math.min(event.clientY, window.innerHeight - bounds.height - 6))}px`;
  contextMenu = menu;
}

document.addEventListener('pointerdown', (event) => {
  if (contextMenu && !contextMenu.contains(event.target)) closeContextMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeContextMenu();
  if (event.key !== 'Delete' || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  const target = event.target;
  const messageCheckbox = target?.matches?.('#message-list .message-select-controls input[type="checkbox"]');
  if (document.querySelector('dialog[open]') ||
      (!messageCheckbox && target?.closest?.('input, textarea, select, [contenteditable="true"]'))) return;
  const ids = selectedMessageIds.size ? [...selectedMessageIds] : (openedMessageId ? [openedMessageId] : []);
  if (!ids.length) return;
  event.preventDefault();
  moveMessagesToTrash(ids).catch((error) => {
    statusLine.textContent = `Suppression impossible : ${readableError(error)}`;
  });
});
window.addEventListener('blur', closeContextMenu);
window.addEventListener('resize', closeContextMenu);
document.addEventListener('scroll', (event) => {
  if (!contextMenu?.contains(event.target)) closeContextMenu();
}, true);

function contextualItemsForButton(button) {
  const label = String(button.title || button.getAttribute('aria-label') || button.textContent || 'Exécuter').trim();
  const related = {
    'new-message': [
      { label: 'Ouvrir les brouillons', action: () => document.querySelector('#drafts-button').click() },
      { label: 'Ouvrir les contacts', action: () => document.querySelector('#contacts-button').click() }
    ],
    'drafts-button': [{ label: 'Créer un nouveau message', disabled: !selectedAccountId, action: () => composeButton.click() }],
    'contacts-button': [{ label: 'Créer un nouveau message', disabled: !selectedAccountId, action: () => composeButton.click() }],
    'todo-button': [{ label: 'Ouvrir la boîte à idées', action: () => document.querySelector('#ideas-button').click() }],
    'ideas-button': [{ label: 'Ouvrir la TODO', hidden: !canAdministerIdeas, action: () => document.querySelector('#todo-button').click() }],
    'settings-button': [{
      label: 'Rechercher les mises à jour',
      action: async () => {
        await openSettingsDialog('updates');
        document.querySelector('#check-updates').click();
      }
    }],
    'sync-button': [{ label: 'Recherche avancée', action: () => document.querySelector('#advanced-search-button').click() }],
    'advanced-search-button': [{ label: 'Actualiser le dossier', disabled: syncButton.disabled, action: () => syncButton.click() }],
    'choose-attachments': [{ label: 'Enregistrer le brouillon', action: () => saveDraftButton.click() }],
    'save-draft': [{ label: 'Ajouter des pièces jointes', action: () => document.querySelector('#choose-attachments').click() }],
    'send-message': [{ label: 'Enregistrer sans envoyer', action: () => saveDraftButton.click() }],
    'import-contacts': [{ label: 'Exporter contacts et groupes', action: () => document.querySelector('#export-contacts').click() }],
    'export-contacts': [{ label: 'Importer contacts et groupes', action: () => document.querySelector('#import-contacts').click() }]
  }[button.id] || [];
  const items = [{ label, action: () => button.click() }];
  if (related.some((item) => !item.hidden)) items.push({ separator: true }, ...related);
  if (button.classList.contains('mail-toolbar-shortcut')) {
    items.push({ separator: true }, { label: 'Personnaliser cette barre…', action: () => openSettingsDialog('mail') });
  }
  return items;
}

document.addEventListener('contextmenu', (event) => {
  if (event.defaultPrevented) return;
  const button = event.target.closest('button');
  if (button && !button.disabled && !button.closest('.context-menu')) {
    showContextMenu(event, contextualItemsForButton(button));
    return;
  }
  const editable = event.target.closest('input, textarea, [contenteditable="true"]');
  const selection = window.getSelection();
  if (!editable && selection?.isCollapsed !== false) return;
  const items = [];
  if (editable) {
    items.push(
      { label: 'Annuler', action: () => window.gestionMail.editorCommand('undo') },
      { label: 'Rétablir', action: () => window.gestionMail.editorCommand('redo') },
      { separator: true },
      { label: 'Couper', action: () => window.gestionMail.editorCommand('cut') },
      { label: 'Copier', action: () => window.gestionMail.editorCommand('copy') },
      { label: 'Coller', action: () => window.gestionMail.editorCommand('paste') },
      { separator: true },
      { label: 'Tout sélectionner', action: () => window.gestionMail.editorCommand('selectAll') }
    );
    if (editable === composeBodyEditor) {
      items.push(
        { separator: true },
        { label: 'Gras', action: () => runComposeCommand('bold') },
        { label: 'Italique', action: () => runComposeCommand('italic') },
        { label: 'Souligné', action: () => runComposeCommand('underline') },
        { label: 'Liste à puces', action: () => runComposeCommand('insertUnorderedList') },
        { label: 'Effacer la mise en forme', action: () => runComposeCommand('removeFormat') }
      );
    }
  } else {
    items.push({ label: 'Copier', action: () => window.gestionMail.editorCommand('copy') });
  }
  showContextMenu(event, items);
});

function currentColumnDefaults() {
  return columnLayout === 'steel' ? steelColumnWidths : defaultColumnWidths;
}

function currentColumnStorageKey() {
  return columnLayout === 'steel' ? steelColumnWidthsStorageKey : columnWidthsStorageKey;
}

function loadColumnWidths() {
  columnWidths = { ...currentColumnDefaults() };
  try {
    const savedColumnWidths = JSON.parse(localStorage.getItem(currentColumnStorageKey()) || '{}');
    for (const name of Object.keys(columnWidths)) {
      const value = Number(savedColumnWidths[name]);
      if (Number.isFinite(value) && value > 0) columnWidths[name] = value;
    }
  } catch {
    columnWidths = { ...currentColumnDefaults() };
  }
}

loadColumnWidths();

function constrainColumnWidths() {
  const dividerWidth = 10;
  const minimumContentWidth = 480;
  if (columnLayout === 'steel') {
    columnWidths.accounts = Math.max(165, Math.min(columnWidths.accounts, 430, window.innerWidth - minimumContentWidth - dividerWidth));
    const mainWidth = window.innerWidth - columnWidths.accounts - dividerWidth;
    columnWidths.messages = Math.max(240, Math.min(columnWidths.messages, Math.max(240, mainWidth - 280)));
    return;
  }
  columnWidths.local = Math.max(150, Math.min(columnWidths.local, 360));
  columnWidths.accounts = Math.max(190, Math.min(columnWidths.accounts, 430));
  const maximumSidebars = Math.max(340, window.innerWidth - dividerWidth - minimumContentWidth);
  if (columnWidths.local + columnWidths.accounts > maximumSidebars) {
    const overflow = columnWidths.local + columnWidths.accounts - maximumSidebars;
    const accountReduction = Math.min(overflow, columnWidths.accounts - 190);
    columnWidths.accounts -= accountReduction;
    columnWidths.local = Math.max(150, columnWidths.local - (overflow - accountReduction));
  }
  const mainWidth = Math.max(minimumContentWidth, window.innerWidth - columnWidths.local - columnWidths.accounts - dividerWidth);
  columnWidths.messages = Math.max(240, Math.min(columnWidths.messages, Math.max(240, mainWidth - 280)));
}

function applyColumnWidths() {
  constrainColumnWidths();
  const root = document.documentElement;
  root.style.setProperty('--local-sidebar-width', `${Math.round(columnWidths.local)}px`);
  root.style.setProperty('--account-sidebar-width', `${Math.round(columnWidths.accounts)}px`);
  root.style.setProperty('--message-list-width', `${Math.round(columnWidths.messages)}px`);
  for (const separator of document.querySelectorAll('[data-column-resize]')) {
    separator.setAttribute('aria-valuenow', String(Math.round(columnWidths[separator.dataset.columnResize])));
  }
}

function saveColumnWidths() {
  localStorage.setItem(currentColumnStorageKey(), JSON.stringify(columnWidths));
}

function changeColumnWidth(name, value, save = false) {
  columnWidths[name] = Number(value);
  applyColumnWidths();
  if (save) saveColumnWidths();
}

function setLocalSidebarCollapsed(collapsed, save = false) {
  document.body.classList.toggle('local-sidebar-collapsed', collapsed);
  localSidebarToggle.setAttribute('aria-expanded', String(!collapsed));
  document.querySelector('[data-steel-action="local"]').setAttribute('aria-expanded', String(!collapsed));
  localSidebarToggle.title = collapsed ? 'Afficher le stockage local' : 'Réduire le stockage local';
  localSidebarToggle.querySelector('span').textContent = collapsed ? '›' : '‹';
  applySteelLocalHeight();
  if (save) localStorage.setItem(currentLocalSidebarStorageKey(), String(collapsed));
}

function defaultSteelLocalHeight() {
  return Math.round(Math.min(window.innerHeight * .27, 220));
}

function maximumSteelLocalHeight() {
  return Math.max(100, window.innerHeight - 35 - 5 - 180);
}

function applySteelLocalHeight() {
  if (columnLayout !== 'steel') return;
  const maximum = maximumSteelLocalHeight();
  const height = Math.round(Math.max(100, Math.min(steelLocalHeight ?? defaultSteelLocalHeight(), maximum)));
  document.documentElement.style.setProperty('--steel-local-height', `${height}px`);
  const collapsed = document.body.classList.contains('local-sidebar-collapsed');
  steelLocalResizer.setAttribute('aria-valuemin', '100');
  steelLocalResizer.setAttribute('aria-valuemax', String(maximum));
  steelLocalResizer.setAttribute('aria-valuenow', String(height));
  steelLocalResizer.setAttribute('aria-valuetext', collapsed ? 'Stockage local réduit' : `${height} pixels`);
}

function changeSteelLocalHeight(height, save = false) {
  steelLocalHeight = Math.round(Math.max(100, Math.min(height, maximumSteelLocalHeight())));
  applySteelLocalHeight();
  if (save) localStorage.setItem(steelLocalHeightStorageKey, String(steelLocalHeight));
}

function applySteelPaneHeight(pane) {
  if (!pane.visible()) return;
  const maximum = pane.max();
  const desired = pane.height ?? pane.defaultHeight();
  const rootStyle = document.documentElement.style;
  if (pane === steelPaneHeights.favorites) rootStyle.setProperty('--steel-favorites-max', `${maximum}px`);
  if (desired === null) rootStyle.removeProperty(pane.variable);
  else rootStyle.setProperty(pane.variable, `${Math.round(Math.max(pane.min, Math.min(desired, maximum)))}px`);
  const displayed = Math.round(pane.panel.getBoundingClientRect().height);
  pane.separator.setAttribute('aria-valuemin', String(pane.min));
  pane.separator.setAttribute('aria-valuemax', String(maximum));
  pane.separator.setAttribute('aria-valuenow', String(displayed));
  pane.separator.setAttribute('aria-valuetext', `${displayed} pixels`);
}

function changeSteelPaneHeight(pane, height, save = false) {
  pane.height = Math.round(Math.max(pane.min, Math.min(height, pane.max())));
  applySteelPaneHeight(pane);
  if (save) localStorage.setItem(pane.key, String(pane.height));
}

function applySteelReaderLayout() {
  steelReaderLayoutSelect.value = steelReaderLayout;
  mailView.classList.toggle('steel-stacked', columnLayout === 'steel' && steelReaderLayout === 'stacked');
  applySteelPaneHeight(steelPaneHeights.messages);
}

steelReaderLayoutSelect.addEventListener('change', () => {
  steelReaderLayout = steelReaderLayoutSelect.value === 'stacked' ? 'stacked' : 'side';
  localStorage.setItem(steelReaderLayoutStorageKey, steelReaderLayout);
  applySteelReaderLayout();
});

for (const pane of Object.values(steelPaneHeights)) {
  const separator = pane.separator;
  separator.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !pane.visible()) return;
    event.preventDefault();
    separator.focus();
    const startY = event.clientY;
    const startHeight = pane.panel.getBoundingClientRect().height;
    let moved = false;
    separator.setPointerCapture(event.pointerId);
    separator.classList.add('resizing');
    document.body.classList.add('resizing-local-height');
    const onMove = (moveEvent) => {
      if (moveEvent.pointerId !== event.pointerId || !pane.visible()) return;
      const delta = moveEvent.clientY - startY;
      if (!moved && Math.abs(delta) < 3) return;
      moved = true;
      changeSteelPaneHeight(pane, startHeight + delta);
    };
    const onEnd = (endEvent) => {
      if (endEvent.pointerId !== event.pointerId) return;
      separator.removeEventListener('pointermove', onMove);
      separator.removeEventListener('pointerup', onEnd);
      separator.removeEventListener('pointercancel', onEnd);
      separator.removeEventListener('lostpointercapture', onEnd);
      separator.classList.remove('resizing');
      document.body.classList.remove('resizing-local-height');
      if (moved) localStorage.setItem(pane.key, String(pane.height));
    };
    separator.addEventListener('pointermove', onMove);
    separator.addEventListener('pointerup', onEnd);
    separator.addEventListener('pointercancel', onEnd);
    separator.addEventListener('lostpointercapture', onEnd);
  });
  separator.addEventListener('keydown', (event) => {
    if (!pane.visible() || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    changeSteelPaneHeight(pane, pane.panel.getBoundingClientRect().height + direction * (event.shiftKey ? 30 : 10), true);
  });
  separator.addEventListener('dblclick', () => {
    if (!pane.visible()) return;
    pane.height = null;
    localStorage.removeItem(pane.key);
    applySteelPaneHeight(pane);
  });
}

const steelPaneResizeObserver = new ResizeObserver(() => {
  for (const pane of Object.values(steelPaneHeights)) applySteelPaneHeight(pane);
});
steelPaneResizeObserver.observe(accountSidebar);
steelPaneResizeObserver.observe(mailView);

function currentLocalSidebarStorageKey() {
  return columnLayout === 'steel' ? steelLocalSidebarCollapsedStorageKey : localSidebarCollapsedStorageKey;
}

function loadLocalSidebarCollapsed() {
  const saved = localStorage.getItem(currentLocalSidebarStorageKey());
  setLocalSidebarCollapsed(saved === null ? columnLayout === 'steel' : saved === 'true');
}

loadLocalSidebarCollapsed();
localSidebarToggle.addEventListener('click', () => {
  setLocalSidebarCollapsed(!document.body.classList.contains('local-sidebar-collapsed'), true);
});

steelLocalResizer.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || columnLayout !== 'steel') return;
  event.preventDefault();
  steelLocalResizer.focus();
  const startY = event.clientY;
  const startHeight = localSidebar.getBoundingClientRect().height;
  const wasCollapsed = document.body.classList.contains('local-sidebar-collapsed');
  let moved = false;
  steelLocalResizer.setPointerCapture(event.pointerId);
  steelLocalResizer.classList.add('resizing');
  document.body.classList.add('resizing-local-height');
  const onMove = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId || columnLayout !== 'steel') return;
    const delta = startY - moveEvent.clientY;
    if (!moved && (wasCollapsed ? delta < 4 : Math.abs(delta) < 3)) return;
    if (wasCollapsed && !moved) setLocalSidebarCollapsed(false, true);
    moved = true;
    changeSteelLocalHeight(startHeight + delta);
  };
  const onEnd = (endEvent) => {
    if (endEvent.pointerId !== event.pointerId) return;
    steelLocalResizer.removeEventListener('pointermove', onMove);
    steelLocalResizer.removeEventListener('pointerup', onEnd);
    steelLocalResizer.removeEventListener('pointercancel', onEnd);
    steelLocalResizer.removeEventListener('lostpointercapture', onEnd);
    steelLocalResizer.classList.remove('resizing');
    document.body.classList.remove('resizing-local-height');
    if (moved) localStorage.setItem(steelLocalHeightStorageKey, String(steelLocalHeight));
  };
  steelLocalResizer.addEventListener('pointermove', onMove);
  steelLocalResizer.addEventListener('pointerup', onEnd);
  steelLocalResizer.addEventListener('pointercancel', onEnd);
  steelLocalResizer.addEventListener('lostpointercapture', onEnd);
});
steelLocalResizer.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  const collapsed = document.body.classList.contains('local-sidebar-collapsed');
  if (collapsed && event.key === 'ArrowDown') return;
  if (collapsed) setLocalSidebarCollapsed(false, true);
  const direction = event.key === 'ArrowUp' ? 1 : -1;
  changeSteelLocalHeight(localSidebar.getBoundingClientRect().height + direction * (event.shiftKey ? 30 : 10), true);
});
steelLocalResizer.addEventListener('dblclick', () => {
  steelLocalHeight = null;
  localStorage.removeItem(steelLocalHeightStorageKey);
  setLocalSidebarCollapsed(false, true);
});

document.querySelector('.steel-navigation').addEventListener('click', (event) => {
  const action = event.target.closest('[data-steel-action]')?.dataset.steelAction;
  if (action === 'mail') {
    if (selectedAccountId) selectFolder('INBOX').catch((error) => { statusLine.textContent = readableError(error); });
    return;
  }
  if (action === 'local') {
    localSidebarToggle.click();
    return;
  }
  const buttons = { contacts: '#contacts-button', calendar: '#calendar-button', todo: '#todo-button', ideas: '#ideas-button', settings: '#settings-button' };
  if (buttons[action]) document.querySelector(buttons[action]).click();
});

for (const separator of document.querySelectorAll('[data-column-resize]')) {
  const name = separator.dataset.columnResize;
  separator.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = columnWidths[name];
    separator.setPointerCapture(event.pointerId);
    separator.classList.add('resizing');
    document.body.classList.add('resizing-columns');
    const onMove = (moveEvent) => changeColumnWidth(name, startWidth + moveEvent.clientX - startX);
    const onEnd = () => {
      separator.removeEventListener('pointermove', onMove);
      separator.removeEventListener('pointerup', onEnd);
      separator.removeEventListener('pointercancel', onEnd);
      separator.classList.remove('resizing');
      document.body.classList.remove('resizing-columns');
      saveColumnWidths();
    };
    separator.addEventListener('pointermove', onMove);
    separator.addEventListener('pointerup', onEnd);
    separator.addEventListener('pointercancel', onEnd);
  });
  separator.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    changeColumnWidth(name, columnWidths[name] + direction * (event.shiftKey ? 30 : 10), true);
  });
  separator.addEventListener('dblclick', () => changeColumnWidth(name, currentColumnDefaults()[name], true));
}

applyColumnWidths();
window.addEventListener('resize', () => {
  applyColumnWidths();
  saveColumnWidths();
  applySteelLocalHeight();
});

function showFolderCopyProgress(progress = {}) {
  folderCopyProgress.hidden = false;
  folderCopyProgressLabel.textContent = progress.label || 'Copie en cours…';
  folderCopyProgressDetail.textContent = progress.detail || 'Préparation des dossiers';
  const total = Number(progress.total || 0);
  const current = Number(progress.current || 0);
  if (total > 0) {
    folderCopyProgressBar.max = total;
    folderCopyProgressBar.value = Math.min(current, total);
  } else {
    folderCopyProgressBar.removeAttribute('value');
    folderCopyProgressBar.removeAttribute('max');
  }
}

function hideFolderCopyProgress() {
  folderCopyProgress.hidden = true;
  folderCopyProgressBar.removeAttribute('value');
  folderCopyProgressBar.removeAttribute('max');
}

window.gestionMail.onFolderCopyProgress((progress) => {
  showFolderCopyProgress(progress);
  if (progress.detail) statusLine.textContent = progress.detail;
});

window.gestionMail.onLocalFoldersRefreshed(async (result) => {
  if (result?.accountId && result.accountId !== selectedAccountId) return;
  localFolders = Array.isArray(result?.folders) ? result.folders : localFolders;
  renderLocalFolders();
  if (viewingLocal && result?.imported) {
    messages = await window.gestionMail.listMessages('__local__', selectedFolder, showAllFolderMessages);
    renderMessages(searchInput.value);
    statusLine.textContent = `${result.imported} nouveau${result.imported > 1 ? 'x' : ''} fichier${result.imported > 1 ? 's' : ''} .eml indexé${result.imported > 1 ? 's' : ''} en arrière-plan.`;
  }
});

function lastFolderStorageKey(accountId) {
  return `gestionmail.lastFolder.${accountId}`;
}

function folderCacheStorageKey(accountId) {
  return `gestionmail.folders.${accountId}`;
}

function updateTodoCount() {
  const openLocalTodos = todos.filter((todo) => !todo.done).length;
  const copiedIdeaIds = new Set(todos.map((todo) => todo.sourceIdeaId).filter(Boolean));
  const openIdeas = ideas.filter((idea) => idea.status !== 'completed' && !copiedIdeaIds.has(idea.id)).length;
  todoCount.textContent = String(openLocalTodos + openIdeas);
}

function applyIdeasAdminState(state) {
  canAdministerIdeas = state?.authenticated === true;
  canConfigureIdeasAdminPassword = state?.canConfigurePassword === true;
  todoButton.hidden = !canAdministerIdeas;
  if (!canAdministerIdeas && todoDialog.open) todoDialog.close();
  ideasAdminButton.classList.toggle('authenticated', canAdministerIdeas);
  ideasAdminButton.textContent = canAdministerIdeas ? 'Déconnexion administrateur' : 'Connexion administrateur';
  ideasAdminPasswordButton.hidden = !canConfigureIdeasAdminPassword;
  if (todoDialog.open) renderTodos();
}

function openIdeasAdminDialog(configurationMode) {
  ideasAdminForm.reset();
  ideasAdminError.textContent = '';
  ideasAdminConfirmField.hidden = !configurationMode;
  ideasAdminForm.elements.confirmation.required = configurationMode;
  ideasAdminForm.elements.password.autocomplete = configurationMode ? 'new-password' : 'current-password';
  ideasAdminTitle.textContent = configurationMode ? 'Mot de passe administrateur' : 'Connexion administrateur';
  ideasAdminHelp.textContent = configurationMode
    ? 'Définissez le mot de passe qui permettra la connexion depuis vos autres ordinateurs.'
    : 'La session reste active uniquement jusqu’à la fermeture de Monmail.';
  submitIdeasAdmin.textContent = configurationMode ? 'Enregistrer' : 'Se connecter';
  ideasAdminDialog.dataset.mode = configurationMode ? 'configure' : 'login';
  ideasAdminDialog.showModal();
  ideasAdminForm.elements.password.focus();
}

function localTodoForIdea(ideaId) {
  return todos.find((todo) => todo.sourceIdeaId === ideaId);
}

async function addIdeaToLocalTodo(idea, feedback = todoError) {
  const existing = localTodoForIdea(idea.id);
  if (existing) {
    feedback.textContent = `L’idée « ${idea.title} » est déjà dans la TODO locale.`;
    return existing;
  }
  const saved = await window.gestionMail.saveTodo(selectedAccountId, {
    title: idea.title,
    category: idea.category || 'Général',
    description: idea.description || '',
    sourceIdeaId: idea.id,
    done: idea.status === 'completed'
  });
  todos = [saved, ...todos];
  updateTodoCount();
  if (todoDialog.open) renderTodos();
  if (ideasDialog.open) renderIdeas();
  feedback.textContent = `L’idée « ${idea.title} » a été ajoutée à la TODO locale.`;
  return saved;
}

function renderTodos() {
  const copiedIdeaIds = new Set(todos.map((todo) => todo.sourceIdeaId).filter(Boolean));
  const sharedIdeas = ideas.filter((idea) => !copiedIdeaIds.has(idea.id)).map((idea) => ({
    ...idea,
    done: idea.status === 'completed',
    remoteIdea: true
  }));
  const visible = [...sharedIdeas, ...todos]
    .filter((todo) => todoFilter === 'all' || (todoFilter === 'done' ? todo.done : !todo.done));
  todoList.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement('div');
    empty.className = 'contact-empty';
    empty.textContent = todoFilter === 'open' ? 'Aucune tâche ouverte.' : 'Aucune tâche dans cette vue.';
    todoList.append(empty);
  }
  for (const todo of visible) {
    const row = document.createElement('div');
    row.className = `todo-row${todo.done ? ' done' : ''}`;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.disabled = Boolean(todo.remoteIdea && !canAdministerIdeas);
    if (checkbox.disabled) checkbox.title = 'Seul le poste administrateur peut traiter cette idée.';
    checkbox.addEventListener('change', async () => {
      try {
        if (todo.remoteIdea) {
          const saved = await window.gestionMail.updateIdea(todo.id, checkbox.checked ? 'completed' : 'published');
          ideas = ideas.map((idea) => idea.id === saved.id ? saved : idea);
          updateTodoCount();
          renderTodos();
          if (ideasDialog.open) renderIdeas();
          return;
        }
        if (todo.sourceIdeaId && canAdministerIdeas) {
          const savedIdea = await window.gestionMail.updateIdea(todo.sourceIdeaId, checkbox.checked ? 'completed' : 'published');
          ideas = ideas.map((idea) => idea.id === savedIdea.id ? savedIdea : idea);
          if (ideasDialog.open) renderIdeas();
        }
        const saved = await window.gestionMail.saveTodo(selectedAccountId, { ...todo, done: checkbox.checked });
        todos = todos.map((item) => item.id === saved.id ? saved : item);
        updateTodoCount();
        renderTodos();
      } catch (error) {
        todoError.textContent = readableError(error);
      }
    });
    const content = document.createElement('div');
    const title = document.createElement('span');
    title.className = 'todo-title';
    title.textContent = todo.title;
    const meta = document.createElement('span');
    meta.className = 'todo-meta';
    meta.textContent = todo.remoteIdea ? (todo.category === 'Général' ? '' : todo.category) : todo.category;
    content.append(title);
    if (todo.description) {
      const description = document.createElement('span');
      description.className = 'todo-description';
      description.textContent = todo.description;
      content.append(description);
    }
    if (meta.textContent) content.append(meta);
    const actions = document.createElement('div');
    actions.className = 'todo-actions';
    if (todo.remoteIdea && canAdministerIdeas) {
      const addLocal = document.createElement('button');
      addLocal.type = 'button';
      addLocal.className = 'todo-add-local';
      addLocal.textContent = '＋ TODO locale';
      addLocal.title = 'Ajouter cette idée à la TODO locale';
      addLocal.addEventListener('click', async () => {
        try {
          await addIdeaToLocalTodo(todo);
        } catch (error) {
          todoError.textContent = readableError(error);
        }
      });
      actions.append(addLocal);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'todo-delete';
    remove.hidden = Boolean(todo.remoteIdea && !canAdministerIdeas);
    remove.textContent = '×';
    remove.title = 'Supprimer la tâche';
    remove.addEventListener('click', async () => {
      try {
        if (todo.remoteIdea) {
          await window.gestionMail.deleteIdea(todo.id);
          ideas = ideas.filter((idea) => idea.id !== todo.id);
          updateTodoCount();
          renderTodos();
          if (ideasDialog.open) renderIdeas();
          return;
        }
        await window.gestionMail.deleteTodo(selectedAccountId, todo.id);
        todos = todos.filter((item) => item.id !== todo.id);
        updateTodoCount();
        renderTodos();
      } catch (error) {
        todoError.textContent = readableError(error);
      }
    });
    actions.append(remove);
    row.addEventListener('contextmenu', (event) => showContextMenu(event, [
      {
        label: todo.done ? 'Rouvrir la tâche' : 'Marquer comme terminée',
        disabled: checkbox.disabled,
        action: () => {
          checkbox.checked = !todo.done;
          checkbox.dispatchEvent(new Event('change'));
        }
      },
      {
        label: 'Ajouter à la TODO locale',
        hidden: !todo.remoteIdea || !canAdministerIdeas,
        action: () => addIdeaToLocalTodo(todo)
      },
      { separator: true },
      { label: todo.remoteIdea ? 'Supprimer l’idée OVH…' : 'Supprimer la tâche…', hidden: remove.hidden, danger: true, action: () => remove.click() }
    ]));
    row.append(checkbox, content, actions);
    todoList.append(row);
  }
}

async function loadTodos() {
  const [localResult, ideasResult, adminResult] = await Promise.allSettled([
    window.gestionMail.listTodos(selectedAccountId),
    window.gestionMail.listIdeas(readOwnedIdeas()),
    window.gestionMail.ideasAdminState()
  ]);
  if (localResult.status === 'rejected') throw localResult.reason;
  todos = localResult.value;
  ideas = ideasResult.status === 'fulfilled' ? ideasResult.value : [];
  applyIdeasAdminState(adminResult.status === 'fulfilled' ? adminResult.value : {});
  if (ideasResult.status === 'rejected' && todoDialog.open) {
    todoError.textContent = `Idées OVH indisponibles : ${readableError(ideasResult.reason)}`;
  }
  updateTodoCount();
  if (todoDialog.open) renderTodos();
}

function renderIdeas() {
  ideaList.replaceChildren();
  if (!ideas.length) {
    const empty = document.createElement('div');
    empty.className = 'contact-empty';
    empty.textContent = 'Aucune idée publiée pour le moment.';
    ideaList.append(empty);
    return;
  }
  for (const idea of ideas) {
    const row = document.createElement('article');
    row.className = `idea-row${idea.status === 'completed' ? ' completed' : ''}`;
    const heading = document.createElement('div');
    heading.className = 'idea-heading';
    const title = document.createElement('span');
    title.className = 'idea-title';
    title.textContent = idea.title;
    const meta = document.createElement('span');
    meta.className = 'idea-meta';
    const created = idea.createdAt ? new Date(idea.createdAt).toLocaleDateString('fr-FR') : '';
    meta.textContent = [idea.category, idea.status === 'completed' ? 'Réalisée' : '', created].filter(Boolean).join(' · ');
    heading.append(title, meta);
    row.append(heading);
    if (idea.description) {
      const description = document.createElement('p');
      description.className = 'idea-description';
      description.textContent = idea.description;
      row.append(description);
    }
    if (canAdministerIdeas) {
      const actions = document.createElement('div');
      actions.className = 'idea-actions';
      const addLocal = document.createElement('button');
      addLocal.type = 'button';
      addLocal.className = 'secondary compact-action';
      const copied = localTodoForIdea(idea.id);
      addLocal.textContent = copied ? '✓ Dans la TODO locale' : '＋ Ajouter à la TODO locale';
      addLocal.disabled = Boolean(copied);
      addLocal.addEventListener('click', async () => {
        try {
          await addIdeaToLocalTodo(idea, ideaError);
        } catch (error) {
          ideaError.textContent = readableError(error);
        }
      });
      actions.append(addLocal);
      row.append(actions);
      row.addEventListener('contextmenu', (event) => showContextMenu(event, [
        { label: copied ? 'Déjà dans la TODO locale' : 'Ajouter à la TODO locale', disabled: Boolean(copied), action: () => addIdeaToLocalTodo(idea, ideaError) },
        {
          label: idea.status === 'completed' ? 'Rouvrir l’idée' : 'Marquer comme réalisée',
          action: async () => {
            const saved = await window.gestionMail.updateIdea(idea.id, idea.status === 'completed' ? 'published' : 'completed');
            ideas = ideas.map((item) => item.id === saved.id ? saved : item);
            updateTodoCount();
            renderIdeas();
            if (todoDialog.open) renderTodos();
          }
        },
        { separator: true },
        { label: 'Supprimer l’idée OVH…', danger: true, action: async () => {
          if (!window.confirm(`Supprimer l’idée « ${idea.title} » ?`)) return;
          await window.gestionMail.deleteIdea(idea.id);
          ideas = ideas.filter((item) => item.id !== idea.id);
          updateTodoCount();
          renderIdeas();
          if (todoDialog.open) renderTodos();
        } }
      ]));
    }
    ideaList.append(row);
  }
}

async function loadIdeas() {
  const adminState = await window.gestionMail.ideasAdminState();
  applyIdeasAdminState(adminState);
  ideas = await window.gestionMail.listIdeas(readOwnedIdeas());
  if (!adminState.authenticated) pruneOwnedIdeas(ideas);
  updateTodoCount();
  if (todoDialog.open) renderTodos();
  renderIdeas();
}

async function loadDrafts() {
  drafts = await window.gestionMail.listDrafts();
  draftCount.textContent = String(drafts.length);
  if (draftsDialog.open) renderDrafts();
}

function renderDrafts() {
  draftList.replaceChildren();
  if (!drafts.length) {
    const empty = document.createElement('div');
    empty.className = 'contact-empty';
    empty.textContent = 'Aucun brouillon.';
    draftList.append(empty);
    return;
  }
  for (const draft of drafts) {
    const row = document.createElement('div');
    row.className = 'draft-row';
    const main = document.createElement('button');
    main.type = 'button';
    main.className = 'draft-main';
    const title = document.createElement('strong');
    title.textContent = draft.subject || '(Sans objet)';
    const detail = document.createElement('span');
    detail.textContent = `${draft.recipientsTo || 'Aucun destinataire'} — ${new Date(draft.updatedAt).toLocaleString('fr-FR')}`;
    main.append(title, detail);
    main.addEventListener('click', async () => {
      try {
        const complete = await window.gestionMail.getDraft(draft.id);
        if (complete.accountId && complete.accountId !== selectedAccountId) await selectAccount(complete.accountId);
        draftsDialog.close();
        openComposer({
          draftId: complete.id,
          to: complete.recipientsTo,
          cc: complete.recipientsCc,
          bcc: complete.recipientsBcc,
          subject: complete.subject,
          body: complete.textBody,
          htmlBody: complete.htmlBody,
          attachments: complete.attachments
        });
      } catch (error) {
        draftError.textContent = readableError(error);
      }
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'todo-delete';
    remove.textContent = '×';
    remove.title = 'Supprimer le brouillon';
    remove.addEventListener('click', async () => {
      try {
        await window.gestionMail.deleteDraft(draft.id);
        await loadDrafts();
      } catch (error) {
        draftError.textContent = readableError(error);
      }
    });
    row.addEventListener('contextmenu', (event) => showContextMenu(event, [
      { label: 'Ouvrir le brouillon', action: () => main.click() },
      { label: 'Créer un nouveau message', disabled: !selectedAccountId, action: () => {
        draftsDialog.close();
        openComposer();
      } },
      { separator: true },
      { label: 'Supprimer le brouillon', danger: true, action: () => remove.click() }
    ]));
    row.append(main, remove);
    draftList.append(row);
  }
}

function draftPayload() {
  return {
    id: currentDraftId,
    accountId: selectedAccountId,
    to: composeRecipients.to.join(', '),
    cc: composeRecipients.cc.join(', '),
    bcc: composeRecipients.bcc.join(', '),
    subject: composeForm.elements.subject.value,
    body: composeBodyEditor.innerText.replace(/\u00a0/g, ' ').trimEnd(),
    htmlBody: composeBodyEditor.innerHTML.trim(),
    attachments: composeAttachments
  };
}

async function saveCurrentDraft() {
  if (suspendDraftAutosave || !composeDialog.open || !selectedAccountId) return null;
  const draft = draftPayload();
  const isAutomaticSignatureOnly = Boolean(composerData.signature) && draft.htmlBody === signatureHtml();
  const hasContent = draft.to || draft.cc || draft.bcc || draft.subject.trim() || (!isAutomaticSignatureOnly && draft.body.trim()) || draft.attachments.length;
  if (!hasContent && !currentDraftId) return null;
  const saved = await window.gestionMail.saveDraft(draft);
  currentDraftId = saved.id;
  await loadDrafts();
  return saved;
}

function queueDraftSave() {
  if (suspendDraftAutosave || !composeDialog.open) return;
  composeDraftStatus.textContent = '';
  clearTimeout(draftSaveTimer);
  draftSaveTimer = setTimeout(() => {
    saveCurrentDraft().catch((error) => {
      composeError.textContent = `Brouillon non enregistré : ${readableError(error)}`;
    });
  }, 800);
}

function resetRuleForm() {
  ruleForm.reset();
  ruleForm.elements.id.value = '';
  ruleForm.elements.enabled.checked = true;
  ruleAccount.value = selectedAccountId || accounts[0]?.id || '';
  ruleError.textContent = '';
  renderRuleTargets();
}

function renderRuleTargets() {
  ruleTargetValue.replaceChildren();
  const candidates = ruleTargetType.value === 'local'
    ? localFolders.map((folder) => ({ value: String(folder.id), label: folder.name }))
    : ruleServerFolders.filter((folder) => folder.selectable !== false).map((folder) => ({ value: folder.path, label: folder.name || folder.path }));
  for (const candidate of candidates) {
    const option = document.createElement('option');
    option.value = candidate.value;
    option.textContent = candidate.label;
    ruleTargetValue.append(option);
  }
  if (!candidates.length) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Aucun dossier disponible';
    ruleTargetValue.append(option);
  }
}

async function selectRule(rule) {
  for (const [name, value] of Object.entries(rule)) {
    if (ruleForm.elements[name] && name !== 'enabled') ruleForm.elements[name].value = value;
  }
  ruleForm.elements.enabled.checked = rule.enabled;
  if (rule.accountId !== selectedAccountId) ruleServerFolders = await window.gestionMail.listFolders(rule.accountId);
  else ruleServerFolders = folders;
  ruleTargetType.value = rule.targetType;
  renderRuleTargets();
  ruleTargetValue.value = rule.targetValue;
}

function renderRules() {
  ruleList.replaceChildren();
  if (!mailRules.length) {
    const empty = document.createElement('div');
    empty.className = 'contact-empty';
    empty.textContent = 'Aucune règle de tri.';
    ruleList.append(empty);
    return;
  }
  for (const rule of mailRules) {
    const row = document.createElement('div');
    row.className = `rule-row${rule.enabled ? '' : ' disabled'}`;
    const main = document.createElement('button');
    main.type = 'button';
    main.className = 'rule-main';
    const title = document.createElement('strong');
    title.textContent = rule.name;
    const detail = document.createElement('small');
    detail.textContent = `${rule.matchField} ${rule.matchType} « ${rule.matchValue} » → ${rule.targetValue}`;
    main.append(title, detail);
    main.addEventListener('click', () => selectRule(rule).catch((error) => {
      ruleError.textContent = readableError(error);
    }));
    const kind = document.createElement('span');
    kind.className = 'rule-target-kind';
    kind.textContent = rule.targetType === 'local' ? 'Local' : 'Serveur';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'todo-delete';
    remove.textContent = '×';
    remove.title = 'Supprimer la règle';
    remove.addEventListener('click', async () => {
      try {
        await window.gestionMail.deleteMailRule(rule.id);
        mailRules = mailRules.filter((item) => item.id !== rule.id);
        renderRules();
      } catch (error) {
        ruleError.textContent = readableError(error);
      }
    });
    row.addEventListener('contextmenu', (event) => showContextMenu(event, [
      { label: 'Modifier la règle', action: () => selectRule(rule) },
      { label: rule.enabled ? 'Désactiver la règle' : 'Activer la règle', action: async () => {
        const saved = await window.gestionMail.saveMailRule({ ...rule, enabled: !rule.enabled });
        mailRules = mailRules.map((item) => item.id === saved.id ? saved : item);
        renderRules();
      } },
      { separator: true },
      { label: 'Supprimer la règle', danger: true, action: () => remove.click() }
    ]));
    row.append(main, kind, remove);
    ruleList.append(row);
  }
}

async function openRulesDialog() {
  await Promise.all([loadLocalFolders(), loadContacts()]);
  mailRules = await window.gestionMail.listMailRules();
  ruleAccount.replaceChildren();
  for (const account of accounts) {
    const option = document.createElement('option');
    option.value = account.id;
    option.textContent = `${account.name} — ${account.email}`;
    ruleAccount.append(option);
  }
  resetRuleForm();
  ruleServerFolders = ruleAccount.value === selectedAccountId ? folders : await window.gestionMail.listFolders(ruleAccount.value);
  renderRuleTargets();
  renderRules();
  settingsDialog.close();
  rulesDialog.showModal();
}

function readableError(error) {
  const value = String(error?.message || error || 'Erreur inconnue');
  return value.replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
}

function accountPayload() {
  const data = new FormData(accountForm);
  const account = Object.fromEntries(data.entries());
  account.protocol = accountForm.elements.protocol.value;
  account.incomingSecure = data.has('incomingSecure');
  account.outgoingSecure = data.has('outgoingSecure');
  account.saveSentOnServer = account.protocol === 'imap' && data.has('saveSentOnServer');
  if (account.authType === 'oauth2' && pendingOAuthTokens) Object.assign(account, pendingOAuthTokens);
  return account;
}

function updateSaveSentOnServerField() {
  const available = accountForm.elements.protocol.value === 'imap';
  document.querySelector('#save-sent-on-server').hidden = !available;
  document.querySelector('#save-sent-on-server-help').hidden = !available;
  accountForm.elements.saveSentOnServer.disabled = !available;
}

function updateAccountAuthFields() {
  const oauth = accountForm.elements.authType.value === 'oauth2';
  document.querySelector('#oauth-fields').hidden = !oauth;
  document.querySelector('#password-field').hidden = oauth;
  accountForm.elements.password.required = !oauth && !accountForm.elements.id.value;
  accountForm.elements.oauthClientId.required = oauth;
  accountForm.elements.protocol.disabled = oauth;
  if (oauth) accountForm.elements.protocol.value = 'imap';
  updateSaveSentOnServerField();
  document.querySelector('#oauth-tenant-field').hidden = !oauth || accountForm.elements.oauthProvider.value !== 'microsoft';
}

function applyOAuthProviderDefaults(force = false) {
  const provider = accountForm.elements.oauthProvider.value;
  const values = provider === 'microsoft'
    ? { incomingHost: 'outlook.office365.com', incomingPort: '993', outgoingHost: 'smtp.office365.com', outgoingPort: '587', outgoingSecure: false }
    : { incomingHost: 'imap.gmail.com', incomingPort: '993', outgoingHost: 'smtp.gmail.com', outgoingPort: '465', outgoingSecure: true };
  for (const field of ['incomingHost', 'incomingPort', 'outgoingHost', 'outgoingPort']) {
    if (force || !accountForm.elements[field].value) accountForm.elements[field].value = values[field];
  }
  accountForm.elements.incomingSecure.checked = true;
  accountForm.elements.outgoingSecure.checked = values.outgoingSecure;
  updateAccountAuthFields();
}

function openAccountDialog(account = null) {
  accountForm.reset();
  accountForm.elements.incomingPort.value = '993';
  accountForm.elements.outgoingPort.value = '465';
  pendingOAuthTokens = null;
  accountForm.elements.password.required = !account;
  deleteAccountButton.hidden = !account;
  document.querySelector('#account-dialog-title').textContent = account ? 'Modifier le compte' : 'Ajouter un compte';
  document.querySelector('#password-help').textContent = account
    ? 'Laissez vide pour conserver le mot de passe actuel.'
    : 'Il sera chiffré avec la protection de votre session Windows.';
  if (account) {
    for (const field of ['id', 'name', 'email', 'localDirectory', 'protocol', 'authType', 'oauthProvider', 'oauthClientId', 'oauthTenant', 'incomingHost', 'incomingPort', 'outgoingHost', 'outgoingPort', 'username']) {
      accountForm.elements[field].value = account[field] ?? '';
    }
    accountForm.elements.incomingSecure.checked = Boolean(account.incomingSecure);
    accountForm.elements.outgoingSecure.checked = Boolean(account.outgoingSecure);
    accountForm.elements.saveSentOnServer.checked = account.saveSentOnServer === true;
  }
  if (!accountForm.elements.authType.value) accountForm.elements.authType.value = 'password';
  if (!accountForm.elements.oauthProvider.value) accountForm.elements.oauthProvider.value = 'google';
  updateAccountAuthFields();
  accountError.textContent = '';
  accountDialog.showModal();
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    ...(date.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {})
  }).format(date);
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function renderComposeAttachments() {
  selectedAttachments.replaceChildren();
  composeAttachments.forEach((attachment, index) => {
    const row = document.createElement('div');
    row.className = 'selected-file';
    const label = document.createElement('span');
    label.textContent = `${attachment.name} (${formatSize(attachment.size)})`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-file';
    remove.setAttribute('aria-label', `Retirer ${attachment.name}`);
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      composeAttachments.splice(index, 1);
      renderComposeAttachments();
      queueDraftSave();
    });
    row.addEventListener('contextmenu', (event) => showContextMenu(event, [
      { label: 'Ajouter d’autres fichiers…', action: () => document.querySelector('#choose-attachments').click() },
      { label: 'Enregistrer le brouillon', action: () => saveDraftButton.click() },
      { separator: true },
      { label: `Retirer ${attachment.name}`, danger: true, action: () => remove.click() }
    ]));
    row.append(label, remove);
    selectedAttachments.append(row);
  });
}

function addComposeAttachments(attachments) {
  const existing = new Set(composeAttachments.map((item) => String(item.path || '').toLocaleLowerCase('en')));
  let added = 0;
  for (const attachment of Array.isArray(attachments) ? attachments : []) {
    const key = String(attachment?.path || '').toLocaleLowerCase('en');
    if (!key || existing.has(key)) continue;
    existing.add(key);
    composeAttachments.push(attachment);
    added += 1;
  }
  if (added) {
    renderComposeAttachments();
    queueDraftSave();
  }
  return added;
}

function extractEmail(value) {
  const bracketed = String(value || '').match(/<([^<>]+@[^<>]+)>/);
  if (bracketed) return bracketed[1];
  const plain = String(value || '').match(/[\w.!#$%&'*+/=?^`{|}~-]+@[\w.-]+\.[A-Za-z]{2,}/);
  return plain ? plain[0] : String(value || '');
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

function createAddressLine(label, value, selectedAddresses, onSelectionChange) {
  const line = document.createElement('div');
  line.className = 'message-address-line';
  const caption = document.createElement('span');
  caption.className = 'message-address-label';
  caption.textContent = `${label} :`;
  const values = document.createElement('div');
  values.className = 'message-addresses';
  const addresses = extractAddresses(value);
  if (!addresses.length) {
    values.textContent = String(value || '');
  } else {
    for (const address of addresses) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'address-chip';
      chip.textContent = address.name && address.name !== address.email
        ? `${address.name} <${address.email}>`
        : address.email;
      chip.title = 'Sélectionner cette adresse';
      chip.addEventListener('click', () => {
        const key = address.email.toLocaleLowerCase('en');
        if (selectedAddresses.has(key)) {
          selectedAddresses.delete(key);
          chip.classList.remove('selected');
        } else {
          selectedAddresses.set(key, address);
          chip.classList.add('selected');
        }
        onSelectionChange();
      });
      chip.addEventListener('contextmenu', (event) => {
        const key = address.email.toLocaleLowerCase('en');
        showContextMenu(event, [
          { label: selectedAddresses.has(key) ? 'Désélectionner cette adresse' : 'Sélectionner cette adresse', action: () => chip.click() },
          {
            label: 'Ajouter aux contacts',
            action: async () => {
              await ensureAddressesInContacts([address]);
              statusLine.textContent = `${address.email} a été ajouté aux contacts.`;
            }
          }
        ]);
      });
      values.append(chip);
    }
  }
  line.append(caption, previewMessageItems(values, label === 'De' ? 'Expéditeurs' : 'Destinataires'));
  return line;
}

async function ensureAddressesInContacts(addresses) {
  await loadContacts();
  const savedContacts = [];
  for (const address of addresses) {
    let contact = contacts.find((item) => item.email.toLocaleLowerCase('en') === address.email.toLocaleLowerCase('en'));
    if (!contact) {
      contact = await window.gestionMail.saveContact({ name: address.name, email: address.email });
      contacts.push(contact);
    }
    savedContacts.push(contact);
  }
  await loadContacts();
  return savedContacts;
}

function prefixedSubject(prefix, subject) {
  const value = String(subject || '(Sans objet)');
  return new RegExp(`^${prefix}:`, 'i').test(value) ? value : `${prefix}: ${value}`;
}

function renderContactOptions() {
  contactEmails.replaceChildren();
  for (const contact of contacts) {
    const option = document.createElement('option');
    option.value = contact.email;
    option.label = contact.name;
    contactEmails.append(option);
  }
}

function resetContactForm() {
  contactForm.reset();
  contactForm.elements.id.value = '';
  contactError.textContent = '';
  deleteContactButton.hidden = true;
  writeContactButton.disabled = true;
  document.querySelectorAll('.contact-row').forEach((row) => row.classList.remove('active'));
  contactForm.elements.name.focus();
}

function updateGroupCreationState() {
  createContactGroupButton.disabled = selectedContactIds.size < 2;
  createContactGroupButton.textContent = selectedContactIds.size ? `♟＋${selectedContactIds.size}` : '♟＋';
  createContactGroupButton.title = selectedContactIds.size
    ? `Créer un groupe avec ${selectedContactIds.size} contacts`
    : 'Créer un groupe';
  createContactGroupButton.setAttribute('aria-label', createContactGroupButton.title);
}

function closeContactGroupDialog() {
  pendingGroupContactIds = [];
  contactGroupCreatedMessage = '';
  pendingGroupId = null;
  contactGroupError.textContent = '';
  if (contactGroupDialog.open) contactGroupDialog.close();
}

function openContactGroupDialog(contactIds, createdMessage = '', groupId = null, groupName = '') {
  const ids = [...new Set(contactIds.map(String).filter(Boolean))];
  if (ids.length < 2) {
    contactError.textContent = 'Sélectionnez au moins deux contacts.';
    return;
  }
  pendingGroupContactIds = ids;
  contactGroupCreatedMessage = createdMessage;
  pendingGroupId = groupId;
  contactGroupForm.reset();
  contactGroupName.value = groupName;
  contactGroupError.textContent = '';
  contactGroupSummary.textContent = `${ids.length} contacts sélectionnés`;
  contactGroupDialog.showModal();
  contactGroupName.focus();
}

function selectContact(contact, row = null) {
  contactForm.elements.id.value = contact.id;
  contactForm.elements.name.value = contact.name;
  contactForm.elements.email.value = contact.email;
  contactForm.elements.phone.value = contact.phone || '';
  contactForm.elements.company.value = contact.company || '';
  contactForm.elements.notes.value = contact.notes || '';
  contactError.textContent = '';
  deleteContactButton.hidden = false;
  writeContactButton.disabled = false;
  document.querySelectorAll('.contact-row').forEach((item) => item.classList.remove('active'));
  if (row) row.classList.add('active');
}

function renderContacts(filter = '', selectedId = '') {
  const query = filter.trim().toLocaleLowerCase('fr');
  const visible = query
    ? contacts.filter((contact) => `${contact.name} ${contact.email} ${contact.phone} ${contact.company}`.toLocaleLowerCase('fr').includes(query))
    : contacts;
  contactList.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement('div');
    empty.className = 'contact-empty';
    empty.textContent = query ? 'Aucun contact trouvé.' : 'Aucun contact enregistré.';
    contactList.append(empty);
    return;
  }
  for (const contact of visible) {
    const wrapper = document.createElement('div');
    wrapper.className = 'contact-select-row';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = selectedContactIds.has(contact.id);
    checkbox.title = `Sélectionner ${contact.name} pour un groupe`;
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selectedContactIds.add(contact.id);
      else selectedContactIds.delete(contact.id);
      updateGroupCreationState();
    });
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `contact-row${contact.id === selectedId ? ' active' : ''}`;
    const name = document.createElement('strong');
    name.textContent = contact.name;
    const details = document.createElement('span');
    details.textContent = contact.company ? `${contact.email} — ${contact.company}` : contact.email;
    row.append(name, details);
    row.addEventListener('click', () => selectContact(contact, row));
    row.addEventListener('dblclick', () => {
      contactsDialog.close();
      openComposer({ to: contact.email });
    });
    row.addEventListener('contextmenu', (event) => showContextMenu(event, [
      { label: 'Écrire un message', disabled: !selectedAccountId, action: () => {
        contactsDialog.close();
        openComposer({ to: contact.email });
      } },
      { label: 'Modifier le contact', action: () => selectContact(contact, row) },
      {
        label: selectedContactIds.has(contact.id) ? 'Retirer de la sélection de groupe' : 'Sélectionner pour un groupe',
        action: () => {
          if (selectedContactIds.has(contact.id)) selectedContactIds.delete(contact.id);
          else selectedContactIds.add(contact.id);
          renderContacts(contactSearch.value, contactForm.elements.id.value);
        }
      },
      { separator: true },
      { label: 'Supprimer le contact…', danger: true, action: async () => {
        if (!window.confirm(`Supprimer le contact « ${contact.name} » ?`)) return;
        await window.gestionMail.deleteContact(contact.id);
        selectedContactIds.delete(contact.id);
        await loadContacts();
        renderContacts(contactSearch.value);
        resetContactForm();
      } }
    ]));
    wrapper.append(checkbox, row);
    contactList.append(wrapper);
  }
  updateGroupCreationState();
}

function renderContactGroups() {
  contactGroupList.replaceChildren();
  if (!contactGroups.length) {
    const empty = document.createElement('div');
    empty.className = 'contact-empty compact';
    empty.textContent = 'Aucun groupe';
    contactGroupList.append(empty);
    return;
  }
  for (const group of contactGroups) {
    const row = document.createElement('div');
    row.className = 'contact-group-row';
    const select = document.createElement('button');
    select.type = 'button';
    select.className = 'contact-group-button';
    select.textContent = `👥 ${group.name} (${group.members.length})`;
    select.addEventListener('click', () => {
      selectedContactIds.clear();
      for (const member of group.members) selectedContactIds.add(member.id);
      renderContacts(contactSearch.value, contactForm.elements.id.value);
    });
    select.addEventListener('contextmenu', (event) => showContextMenu(event, [
      { label: 'Écrire au groupe', disabled: !selectedAccountId || !group.members.length, action: () => {
        contactsDialog.close();
        openComposer({ to: group.members.map((member) => member.email).join(', ') });
      } },
      { label: 'Sélectionner les membres', action: () => {
        selectedContactIds.clear();
        for (const member of group.members) selectedContactIds.add(member.id);
        renderContacts(contactSearch.value, contactForm.elements.id.value);
      } },
      { label: 'Modifier le groupe…', action: () => openContactGroupDialog(group.members.map((member) => member.id), '', group.id, group.name) },
      { separator: true },
      { label: 'Supprimer le groupe…', danger: true, action: async () => {
        if (!window.confirm(`Supprimer le groupe « ${group.name} » ? Les contacts seront conservés.`)) return;
        await window.gestionMail.deleteContactGroup(group.id);
        await loadContacts();
      } }
    ]));
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'contact-group-edit';
    edit.textContent = '✎';
    edit.title = `Modifier le groupe ${group.name}`;
    edit.addEventListener('click', () => {
      selectedContactIds.clear();
      for (const member of group.members) selectedContactIds.add(member.id);
      renderContacts(contactSearch.value, contactForm.elements.id.value);
      openContactGroupDialog(group.members.map((member) => member.id), '', group.id, group.name);
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'contact-group-delete';
    remove.textContent = '×';
    remove.title = `Supprimer le groupe ${group.name}`;
    remove.addEventListener('click', async () => {
      if (!window.confirm(`Supprimer le groupe « ${group.name} » ? Les contacts seront conservés.`)) return;
      try {
        await window.gestionMail.deleteContactGroup(group.id);
        await loadContacts();
      } catch (error) {
        contactError.textContent = readableError(error);
      }
    });
    row.append(select, edit, remove);
    contactGroupList.append(row);
  }
}

async function loadContacts() {
  [contacts, contactGroups] = await Promise.all([
    window.gestionMail.listContacts(),
    window.gestionMail.listContactGroups()
  ]);
  for (const contactId of [...selectedContactIds]) {
    if (!contacts.some((contact) => contact.id === contactId)) selectedContactIds.delete(contactId);
  }
  renderContactOptions();
  renderContactGroups();
  if (contactsDialog.open) renderContacts(contactSearch.value, contactForm.elements.id.value);
}

async function openContactsDialog() {
  try {
    await loadContacts();
    selectedContactIds.clear();
    contactSearch.value = '';
    renderContacts();
    resetContactForm();
    contactsDialog.showModal();
  } catch (error) {
    statusLine.textContent = `Impossible d’ouvrir les contacts : ${readableError(error)}`;
  }
}

function displayNameFromAddress(value) {
  const email = extractEmail(value);
  const name = String(value || '').replace(`<${email}>`, '').replace(/^['"]|['"]$/g, '').trim();
  return name && name !== email ? name : email.split('@')[0];
}

async function openContactFromAddress(address) {
  const email = extractEmail(address);
  if (!email || !email.includes('@')) return;
  await openContactsDialog();
  const existing = contacts.find((contact) => contact.email.toLocaleLowerCase('en') === email.toLocaleLowerCase('en'));
  if (existing) {
    selectContact(existing);
    renderContacts('', existing.id);
  } else {
    resetContactForm();
    contactForm.elements.name.value = displayNameFromAddress(address);
    contactForm.elements.email.value = email;
  }
}

function renderRecipientPicker() {
  recipientPickerList.replaceChildren();
  const groupTitle = document.createElement('div');
  groupTitle.className = 'recipient-picker-section';
  groupTitle.textContent = 'GROUPES';
  recipientPickerList.append(groupTitle);
  for (const group of contactGroups) {
    const label = document.createElement('label');
    label.className = 'recipient-picker-item';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = `group:${group.id}`;
    const text = document.createElement('span');
    text.textContent = `${group.name} — ${group.members.length} contact${group.members.length > 1 ? 's' : ''}`;
    label.append(checkbox, text);
    recipientPickerList.append(label);
  }
  const contactTitle = document.createElement('div');
  contactTitle.className = 'recipient-picker-section';
  contactTitle.textContent = 'CONTACTS';
  recipientPickerList.append(contactTitle);
  for (const contact of contacts) {
    const label = document.createElement('label');
    label.className = 'recipient-picker-item';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = `contact:${contact.id}`;
    const text = document.createElement('span');
    text.textContent = `${contact.name} — ${contact.email}`;
    label.append(checkbox, text);
    recipientPickerList.append(label);
  }
}

async function openRecipientPicker(target) {
  await loadContacts();
  recipientTarget = target;
  recipientPickerTitle.textContent = target === 'bcc' ? 'Ajouter des contacts en Cci'
    : target === 'cc' ? 'Ajouter des contacts en Cc' : 'Choisir les destinataires';
  recipientPickerError.textContent = '';
  renderRecipientPicker();
  recipientPickerDialog.showModal();
}

function recipientLabel(email) {
  const contact = contacts.find((item) => item.email.toLocaleLowerCase('en') === email.toLocaleLowerCase('en'));
  return contact?.name && contact.name !== email ? `${contact.name} <${email}>` : email;
}

function syncRecipientValue(target) {
  composeForm.elements[target].value = composeRecipients[target].join(', ');
}

function removeRecipient(target, email) {
  composeRecipients[target] = composeRecipients[target].filter((item) => item !== email);
  renderRecipientTokens(target);
}

function renderRecipientTokens(target) {
  const container = recipientTokenContainers[target];
  container.replaceChildren();
  for (const email of composeRecipients[target]) {
    const token = document.createElement('span');
    token.className = 'recipient-token';
    token.draggable = true;
    token.title = 'Glisser vers À, Cc ou Cci';
    const text = document.createElement('span');
    text.className = 'recipient-token-text';
    text.textContent = recipientLabel(email);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'recipient-token-remove';
    remove.setAttribute('aria-label', `Retirer ${email}`);
    remove.textContent = '×';
    remove.addEventListener('click', () => removeRecipient(target, email));
    token.addEventListener('dragstart', (event) => {
      token.classList.add('dragging');
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('application/x-gestionmail-recipient', JSON.stringify({ source: target, email }));
    });
    token.addEventListener('dragend', () => token.classList.remove('dragging'));
    token.append(text, remove);
    container.append(token);
  }
  syncRecipientValue(target);
  queueDraftSave();
}

function addRecipientValues(target, value) {
  const parsed = Array.isArray(value)
    ? value.flatMap((item) => extractAddresses(item))
    : extractAddresses(value);
  if (!parsed.length) return false;
  const existing = new Set(composeRecipients[target].map((email) => email.toLocaleLowerCase('en')));
  for (const address of parsed) {
    const key = address.email.toLocaleLowerCase('en');
    if (!existing.has(key)) {
      composeRecipients[target].push(address.email);
      existing.add(key);
    }
  }
  renderRecipientTokens(target);
  return true;
}

function commitRecipientEditor(target) {
  const editor = recipientEditors[target];
  const value = editor.value.trim().replace(/[,;]+$/, '').trim();
  if (!value) return true;
  const entries = value.split(/[,;](?=(?:[^"]*"[^"]*")*[^"]*$)/).map(part => part.trim()).filter(Boolean);
  const invalid = entries.find(part => {
    const addresses = extractAddresses(part);
    if (addresses.length !== 1) return true;
    const address = part.match(/^(?:"[^"]*"|[^"<>]*)\s*<\s*([^<>]+?)\s*>$/)?.[1] || part;
    return address !== addresses[0].email || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address);
  });
  if (invalid || !addRecipientValues(target, value)) {
    composeError.textContent = `Adresse incorrecte : ${invalid || value}`;
    editor.setAttribute('aria-invalid', 'true');
    return false;
  }
  editor.value = '';
  editor.removeAttribute('aria-invalid');
  composeError.textContent = '';
  return true;
}

const copyRecipients = document.querySelector('#copy-recipients');
const toggleCopyRecipients = document.querySelector('#toggle-copy-recipients');
function showCopyRecipients(visible) {
  const count = composeRecipients.cc.length + composeRecipients.bcc.length;
  copyRecipients.hidden = !visible;
  toggleCopyRecipients.setAttribute('aria-expanded', String(visible));
  toggleCopyRecipients.textContent = visible ? 'Replier Cc et Cci' : `Afficher Cc et Cci${count ? ` (${count})` : ''}`;
}
toggleCopyRecipients.addEventListener('click', () => showCopyRecipients(copyRecipients.hidden));

function resetComposeRecipients(prefill = {}) {
  for (const target of Object.keys(recipientEditors)) {
    composeRecipients[target] = [];
    recipientEditors[target].value = '';
    recipientEditors[target].removeAttribute('aria-invalid');
    if (!prefill[target] || !addRecipientValues(target, String(prefill[target]))) renderRecipientTokens(target);
  }
  showCopyRecipients(Boolean(prefill.cc || prefill.bcc));
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function plainTextToHtml(value) {
  return escapeHtml(value).replace(/\r?\n/g, '<br>');
}

function rememberComposeSelection() {
  const selection = window.getSelection();
  if (!selection?.rangeCount) return;
  const range = selection.getRangeAt(0);
  if (composeBodyEditor.contains(range.commonAncestorContainer)) composeSelectionRange = range.cloneRange();
}

function restoreComposeSelection() {
  composeBodyEditor.focus();
  if (!composeSelectionRange) return;
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(composeSelectionRange);
}

function runComposeCommand(command, value = null) {
  restoreComposeSelection();
  document.execCommand('styleWithCSS', false, true);
  document.execCommand(command, false, value);
  rememberComposeSelection();
}

function applyComposeTextColor(color) {
  if (!composeSelectionRange || !composeBodyEditor.contains(composeSelectionRange.commonAncestorContainer)) {
    composeBodyEditor.focus();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand('foreColor', false, color);
    rememberComposeSelection();
    return;
  }
  const range = composeSelectionRange.cloneRange();
  if (range.collapsed) {
    restoreComposeSelection();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand('foreColor', false, color);
    rememberComposeSelection();
    return;
  }
  const span = document.createElement('span');
  span.style.color = color;
  span.append(range.extractContents());
  range.insertNode(span);
  const coloredRange = document.createRange();
  coloredRange.selectNodeContents(span);
  composeSelectionRange = coloredRange.cloneRange();
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(coloredRange);
  composeBodyEditor.focus();
  queueDraftSave();
}

function applyComposeBackgroundColor(color) {
  if (!composeSelectionRange || !composeBodyEditor.contains(composeSelectionRange.commonAncestorContainer)) {
    runComposeCommand('hiliteColor', color);
    return;
  }
  const range = composeSelectionRange.cloneRange();
  if (range.collapsed) {
    runComposeCommand('hiliteColor', color);
    return;
  }
  const span = document.createElement('span');
  span.style.backgroundColor = color;
  span.append(range.extractContents());
  range.insertNode(span);
  const highlightedRange = document.createRange();
  highlightedRange.selectNodeContents(span);
  composeSelectionRange = highlightedRange.cloneRange();
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(highlightedRange);
  composeBodyEditor.focus();
  queueDraftSave();
}

function resetComposeBody(value = '', htmlValue = '') {
  composeBodyEditor.innerHTML = htmlValue || (value ? plainTextToHtml(value) : '');
  composeSelectionRange = null;
  composeLinkUrl.value = '';
  composeFormat.value = 'p';
  composeFontSize.value = '3';
  composeFontFamily.value = '';
  composeTextColor.value = '#263243';
  composeBackgroundColor.value = '#fff2a8';
}

function renderComposeTemplates() {
  composeTemplate.replaceChildren();
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Modèles…';
  composeTemplate.append(placeholder);
  for (const template of composerData.templates) {
    const option = document.createElement('option');
    option.value = template.id;
    option.textContent = template.name;
    composeTemplate.append(option);
  }
}

function insertComposeHtml(html) {
  restoreComposeSelection();
  document.execCommand('insertHTML', false, html);
  rememberComposeSelection();
  queueDraftSave();
}

function signatureHtml(html = composerData.signature) {
  return html ? `<div class="gestionmail-signature"><br>${html}</div>` : '';
}

const signatureSelect = document.querySelector('#compose-signature');
const signatureEditSelect = document.querySelector('#signature-edit-select');
function renderSignatures() {
  signatureSelect.replaceChildren(new Option('Signatures…', ''));
  signatureEditSelect.replaceChildren(new Option('Nouvelle signature', ''));
  for (const signature of composerData.signatures || []) {
    signatureSelect.add(new Option(signature.name, signature.id));
    signatureEditSelect.add(new Option(signature.name, signature.id));
  }
  signatureSelect.value = composerData.defaultSignatureId || '';
}

function showSignatureEditor(id = '') {
  signatureEditSelect.value = id;
  const signature = (composerData.signatures || []).find(item => item.id === id);
  const temporary = document.createElement('div');
  temporary.innerHTML = signature?.html || '';
  document.querySelector('#signature-name').value = signature?.name || '';
  signatureText.value = temporary.innerText;
  document.querySelector('#signature-default').checked = signature?.id === composerData.defaultSignatureId || !composerData.signatures?.length;
  document.querySelector('#delete-signature').disabled = !signature;
  signatureError.textContent = '';
}
signatureEditSelect.addEventListener('change', () => showSignatureEditor(signatureEditSelect.value));

composeBodyEditor.addEventListener('keyup', rememberComposeSelection);
composeBodyEditor.addEventListener('mouseup', rememberComposeSelection);
composeBodyEditor.addEventListener('input', rememberComposeSelection);
composeToolbar.addEventListener('pointerdown', rememberComposeSelection, true);
composeToolbar.addEventListener('mousedown', (event) => {
  if (event.target.closest('button')) event.preventDefault();
});
composeToolbar.querySelectorAll('button[data-command]').forEach((button) => {
  button.addEventListener('click', () => runComposeCommand(button.dataset.command));
});
composeFormat.addEventListener('change', () => runComposeCommand('formatBlock', composeFormat.value));
composeFontSize.addEventListener('change', () => runComposeCommand('fontSize', composeFontSize.value));
composeFontFamily.addEventListener('change', () => {
  if (composeFontFamily.value) runComposeCommand('fontName', composeFontFamily.value);
});
composeTextColor.addEventListener('pointerdown', () => {
  lastAppliedComposeColor = null;
});
function handleComposeTextColor() {
  if (lastAppliedComposeColor === composeTextColor.value) return;
  lastAppliedComposeColor = composeTextColor.value;
  applyComposeTextColor(composeTextColor.value);
}
composeTextColor.addEventListener('input', handleComposeTextColor);
composeTextColor.addEventListener('change', handleComposeTextColor);
composeBackgroundColor.addEventListener('pointerdown', () => { lastAppliedComposeBackground = null; });
function handleComposeBackgroundColor() {
  if (lastAppliedComposeBackground === composeBackgroundColor.value) return;
  lastAppliedComposeBackground = composeBackgroundColor.value;
  applyComposeBackgroundColor(composeBackgroundColor.value);
}
composeBackgroundColor.addEventListener('input', handleComposeBackgroundColor);
composeBackgroundColor.addEventListener('change', handleComposeBackgroundColor);
document.querySelector('#compose-add-link').addEventListener('click', () => {
  let value = composeLinkUrl.value.trim();
  if (!value) {
    composeError.textContent = 'Indiquez l’adresse du lien.';
    composeLinkUrl.focus();
    return;
  }
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) throw new Error();
    restoreComposeSelection();
    const selection = window.getSelection();
    if (selection?.isCollapsed) document.execCommand('insertHTML', false, `<a href="${escapeHtml(url.href)}">${escapeHtml(url.href)}</a>`);
    else document.execCommand('createLink', false, url.href);
    composeLinkUrl.value = '';
    composeError.textContent = '';
    rememberComposeSelection();
  } catch {
    composeError.textContent = 'L’adresse du lien est incorrecte.';
  }
});

document.querySelector('#compose-inline-image').addEventListener('click', async () => {
  try {
    const image = await window.gestionMail.chooseInlineImage();
    if (!image) return;
    insertComposeHtml(`<img src="${image.dataUrl}" alt="${escapeHtml(image.name)}">`);
    composeError.textContent = '';
  } catch (error) {
    composeError.textContent = readableError(error);
  }
});
composeTemplate.addEventListener('change', () => {
  const template = composerData.templates.find((item) => item.id === composeTemplate.value);
  if (!template) return;
  composeForm.elements.subject.value = template.subject || '';
  resetComposeBody('', template.htmlBody || '');
  composeTemplate.value = template.id;
  queueDraftSave();
});
document.querySelector('#compose-save-template').addEventListener('click', async () => {
  const name = window.prompt('Nom du modèle :', composeForm.elements.subject.value.trim() || 'Nouveau modèle');
  if (!name?.trim()) return;
  try {
    const saved = await window.gestionMail.saveTemplate({
      name: name.trim(), subject: composeForm.elements.subject.value, htmlBody: composeBodyEditor.innerHTML
    });
    composerData.templates = [...composerData.templates.filter((item) => item.id !== saved.id), saved];
    renderComposeTemplates();
    composeTemplate.value = saved.id;
    composeError.textContent = `Modèle « ${saved.name} » enregistré.`;
  } catch (error) {
    composeError.textContent = readableError(error);
  }
});
document.querySelector('#compose-delete-template').addEventListener('click', async () => {
  const template = composerData.templates.find((item) => item.id === composeTemplate.value);
  if (!template || !window.confirm(`Supprimer le modèle « ${template.name} » ?`)) return;
  try {
    await window.gestionMail.deleteTemplate(template.id);
    composerData.templates = composerData.templates.filter((item) => item.id !== template.id);
    renderComposeTemplates();
    composeError.textContent = 'Modèle supprimé.';
  } catch (error) {
    composeError.textContent = readableError(error);
  }
});
document.querySelector('#compose-insert-signature').addEventListener('click', () => {
  const signature = (composerData.signatures || []).find(item => item.id === signatureSelect.value);
  if (!signature) {
    showSignatureEditor();
    signatureError.textContent = 'Créez d’abord la signature de ce compte.';
    signatureDialog.showModal();
    return;
  }
  const inserted = composeBodyEditor.querySelector('.gestionmail-signature');
  if (inserted) {
    inserted.outerHTML = signatureHtml(signature.html);
    queueDraftSave();
  } else insertComposeHtml(signatureHtml(signature.html));
});
document.querySelector('#compose-edit-signature').addEventListener('click', () => {
  showSignatureEditor(signatureSelect.value);
  signatureDialog.showModal();
});
document.querySelector('#compose-spellcheck').addEventListener('click', (event) => {
  const enabled = composeBodyEditor.spellcheck !== false;
  composeBodyEditor.spellcheck = !enabled;
  event.currentTarget.classList.toggle('active', !enabled);
  event.currentTarget.textContent = `ABC${!enabled ? '✓' : '×'}`;
  event.currentTarget.title = `Vérification orthographique ${!enabled ? 'activée' : 'désactivée'}`;
  composeBodyEditor.focus();
});
document.querySelector('#compose-grammar').addEventListener('click', () => {
  openGrammarReview(composeBodyEditor, queueDraftSave).catch(error => { composeError.textContent = readableError(error); });
});
document.querySelector('#close-signature').addEventListener('click', () => signatureDialog.close());
document.querySelector('#cancel-signature').addEventListener('click', () => signatureDialog.close());
signatureForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  signatureError.textContent = 'Enregistrement…';
  try {
    composerData = await window.gestionMail.saveSignature(selectedAccountId, {
      id: signatureEditSelect.value,
      name: document.querySelector('#signature-name').value,
      html: plainTextToHtml(signatureText.value.trim()),
      isDefault: document.querySelector('#signature-default').checked
    });
    renderSignatures();
    signatureDialog.close();
    composeError.textContent = 'Signature enregistrée pour ce compte.';
  } catch (error) {
    signatureError.textContent = readableError(error);
  }
});
document.querySelector('#delete-signature').addEventListener('click', async () => {
  if (!signatureEditSelect.value) return;
  try {
    composerData = await window.gestionMail.deleteSignature(selectedAccountId, signatureEditSelect.value);
    renderSignatures();
    showSignatureEditor();
  } catch (error) {
    signatureError.textContent = readableError(error);
  }
});

for (const target of Object.keys(recipientEditors)) {
  const editor = recipientEditors[target];
  const dropZone = recipientDropZones[target];
  editor.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
      event.preventDefault();
      commitRecipientEditor(target);
    } else if (event.key === 'Tab' && editor.value.trim()) {
      commitRecipientEditor(target);
    } else if (event.key === 'Backspace' && !editor.value && composeRecipients[target].length) {
      removeRecipient(target, composeRecipients[target].at(-1));
    }
  });
  editor.addEventListener('input', () => {
    editor.removeAttribute('aria-invalid');
    if (/[,;]\s*$/.test(editor.value)) commitRecipientEditor(target);
  });
  editor.addEventListener('blur', () => commitRecipientEditor(target));
  dropZone.addEventListener('click', (event) => {
    if (!event.target.closest('.recipient-token')) editor.focus();
  });
  dropZone.addEventListener('dragover', (event) => {
    if (!event.dataTransfer.types.includes('application/x-gestionmail-recipient')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    dropZone.classList.add('drag-over');
  });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
  dropZone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropZone.classList.remove('drag-over');
    try {
      const data = JSON.parse(event.dataTransfer.getData('application/x-gestionmail-recipient'));
      if (!data.email || !Object.hasOwn(recipientEditors, data.source) || data.source === target) return;
      composeRecipients[data.source] = composeRecipients[data.source].filter((email) => email !== data.email);
      if (!composeRecipients[target].some((email) => email.toLocaleLowerCase('en') === data.email.toLocaleLowerCase('en'))) {
        composeRecipients[target].push(data.email);
      }
      renderRecipientTokens(data.source);
      renderRecipientTokens(target);
    } catch {
      composeError.textContent = 'Impossible de déplacer ce destinataire.';
    }
  });
}

async function openComposer(prefill = {}) {
  suspendDraftAutosave = true;
  const account = accounts.find((item) => item.id === selectedAccountId);
  document.querySelector('#compose-from').textContent = account ? `De : ${account.email}` : '';
  try {
    composerData = await window.gestionMail.getComposerData(selectedAccountId);
  } catch {
    composerData = { signature: '', templates: [] };
  }
  renderComposeTemplates();
  renderSignatures();
  resetComposeRecipients(prefill);
  composeForm.elements.subject.value = prefill.subject || '';
  resetComposeBody(prefill.body || '', prefill.htmlBody || '');
  if (!prefill.body && !prefill.htmlBody && !prefill.draftId && composerData.signature) {
    composeBodyEditor.innerHTML = signatureHtml();
  }
  composeAttachments = Array.isArray(prefill.attachments) ? [...prefill.attachments] : [];
  currentDraftId = prefill.draftId || null;
  renderComposeAttachments();
  composeError.textContent = '';
  composeDraftStatus.textContent = currentDraftId ? 'Brouillon ouvert' : '';
  composeDialog.showModal();
  applyComposeDialogGeometry();
  suspendDraftAutosave = false;
}

window.gestionMail.onComposerRequested(async (prefill = {}) => {
  try {
    if (prefill.accountId && prefill.accountId !== selectedAccountId) await selectAccount(prefill.accountId);
    await openComposer(prefill);
  } catch (error) {
    statusLine.textContent = `Impossible d’ouvrir la rédaction : ${readableError(error)}`;
  }
});

function renderAccounts() {
  accountSelector.replaceChildren();
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = accounts.length ? 'Choisir un compte' : 'Aucun compte';
  accountSelector.append(placeholder);
  for (const account of accounts) {
    const option = document.createElement('option');
    option.value = account.id;
    option.textContent = `${account.name} — ${account.email}`;
    accountSelector.append(option);
  }
  accountSelector.value = selectedAccountId || '';

  accountList.replaceChildren();
  if (!accounts.length) {
    const empty = document.createElement('div');
    empty.className = 'list-empty';
    empty.textContent = 'Aucun compte configuré.';
    accountList.append(empty);
    return;
  }
  for (const account of accounts) {
    const row = document.createElement('div');
    row.className = 'account-row';
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `account${account.id === selectedAccountId ? ' active' : ''}`;
    const name = document.createElement('b');
    const email = document.createElement('small');
    name.textContent = account.name;
    email.textContent = account.email;
    item.append(name, email);
    item.addEventListener('click', () => {
      settingsDialog.close();
      selectAccount(account.id);
    });
    item.addEventListener('contextmenu', (event) => showContextMenu(event, [
      { label: 'Ouvrir ce compte', action: () => {
        settingsDialog.close();
        return selectAccount(account.id);
      } },
      { label: 'Nouveau message avec ce compte', action: async () => {
        settingsDialog.close();
        if (selectedAccountId !== account.id) await selectAccount(account.id);
        await openComposer();
      } },
      { label: 'Modifier le compte…', action: () => {
        settingsDialog.close();
        openAccountDialog(account);
      } }
    ]));
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'edit-account';
    edit.title = `Modifier ${account.email}`;
    edit.setAttribute('aria-label', `Modifier ${account.email}`);
    edit.textContent = '⚙';
    edit.addEventListener('click', () => {
      settingsDialog.close();
      openAccountDialog(account);
    });
    row.append(item, edit);
    accountList.append(row);
  }
}

function favoriteStorageKey() {
  return selectedAccountId ? `gestionmail.favorites.${selectedAccountId}` : '';
}

function serverFolderColorsStorageKey(accountId = selectedAccountId) {
  return `gestionmail.folderColors.${accountId}`;
}

function folderColorPresetKey(accountId = selectedAccountId) {
  return `gestionmail.folderColorPreset.${accountId}`;
}

function normalizeFolderPresetPart(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

function referenceFolderParts(folder, fallbackDelimiter) {
  if (/^\\inbox$/i.test(folder.specialUse || '')) return [];
  const parts = String(folder.path || '').split(folder.delimiter || fallbackDelimiter || '/').map(normalizeFolderPresetPart).filter(Boolean);
  if (parts[0] === 'inbox') parts.shift();
  return parts;
}

function referenceFolderColor(parts, rules) {
  const matchingRules = rules.filter((rule) => (rule.descendants ? parts.length >= rule.path.length : parts.length === rule.path.length) &&
    rule.path.every((part, index) => normalizeFolderPresetPart(part) === parts[index]));
  matchingRules.sort((left, right) => right.path.length - left.path.length);
  return matchingRules[0]?.color || '';
}

function seedReferenceFolderColors(accountId, accountFolders, { manual = false, preset = currentSettings.folderColorPreset } = {}) {
  if (!accountId || !preset || localStorage.getItem(folderColorPresetKey(accountId)) === preset.id) return 0;
  const delimiter = accountFolders.find((folder) => folder.delimiter)?.delimiter || '/';
  const candidates = accountFolders.map((folder) => ({ folder, parts: referenceFolderParts(folder, delimiter) }));
  const roots = new Set(candidates.map(({ parts }) => parts[0]));
  if (!manual && !preset.requiredRoots.every((name) => roots.has(normalizeFolderPresetPart(name)))) return 0;
  const colors = serverFolderColors(accountId);
  let added = 0;
  let matched = 0;
  for (const { folder, parts } of candidates) {
    const color = referenceFolderColor(parts, preset.rules);
    if (!color) continue;
    matched += 1;
    if (colors.has(folder.path)) continue;
    colors.set(folder.path, color);
    added += 1;
  }
  if (!matched) return 0;
  saveServerFolderColors(accountId, colors);
  localStorage.setItem(folderColorPresetKey(accountId), preset.id);
  return added;
}

function serverFolderColors(accountId = selectedAccountId) {
  if (!accountId) return new Map();
  try {
    const saved = JSON.parse(localStorage.getItem(serverFolderColorsStorageKey(accountId)) || '[]');
    const allowed = new Set(folderColorChoices.map(([color]) => color).filter(Boolean));
    return new Map(Array.isArray(saved) ? saved.filter((entry) =>
      Array.isArray(entry) && typeof entry[0] === 'string' && allowed.has(entry[1])
    ) : []);
  } catch {
    return new Map();
  }
}

function saveServerFolderColors(accountId, colors) {
  const key = serverFolderColorsStorageKey(accountId);
  if (colors.size) localStorage.setItem(key, JSON.stringify([...colors]));
  else localStorage.removeItem(key);
}

function changeServerFolderColor(folder, color) {
  if (!selectedAccountId || !folderColorChoices.some(([choice]) => choice === color)) return;
  const colors = serverFolderColors();
  if (color) colors.set(folder.path, color);
  else colors.delete(folder.path);
  saveServerFolderColors(selectedAccountId, colors);
  renderFolders();
  statusLine.textContent = color
    ? `Couleur du dossier « ${folder.name || folder.path} » modifiée uniquement dans Monmail.`
    : `Couleur du dossier « ${folder.name || folder.path} » réinitialisée.`;
}

function updateServerFolderColorPaths(accountId, oldPath, newPath, delimiter) {
  const colors = serverFolderColors(accountId);
  const prefix = `${oldPath}${delimiter}`;
  for (const [path, color] of [...colors]) {
    if (path !== oldPath && !path.startsWith(prefix)) continue;
    colors.delete(path);
    if (newPath !== null) colors.set(`${newPath}${path.slice(oldPath.length)}`, color);
  }
  saveServerFolderColors(accountId, colors);
}

function favoritePaths() {
  try {
    const value = JSON.parse(localStorage.getItem(favoriteStorageKey()) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function toggleFavorite(path) {
  const favorites = new Set(favoritePaths());
  if (favorites.has(path)) favorites.delete(path);
  else favorites.add(path);
  localStorage.setItem(favoriteStorageKey(), JSON.stringify([...favorites]));
  renderFolders();
}

function saveFavoriteOrder(paths) {
  localStorage.setItem(favoriteStorageKey(), JSON.stringify(paths));
}

function reorderFavorite(sourcePath, targetPath = null, afterTarget = false) {
  const favorites = favoritePaths();
  if (!favorites.includes(sourcePath)) return;
  const reordered = favorites.filter((path) => path !== sourcePath);
  if (targetPath && reordered.includes(targetPath)) {
    const targetIndex = reordered.indexOf(targetPath);
    reordered.splice(targetIndex + (afterTarget ? 1 : 0), 0, sourcePath);
  } else {
    reordered.push(sourcePath);
  }
  saveFavoriteOrder(reordered);
  renderFavorites();
  statusLine.textContent = 'Ordre des favoris enregistré.';
}

function clearFavoriteDropIndicators() {
  favoriteList.classList.remove('favorite-list-drop-end');
  for (const item of favoriteList.querySelectorAll('.favorite-drag-before, .favorite-drag-after')) {
    item.classList.remove('favorite-drag-before', 'favorite-drag-after');
  }
}

function enableFavoriteReorder(element, folder) {
  element.addEventListener('dragstart', (event) => {
    event.dataTransfer.setData('application/x-monmail-favorite', folder.path);
    element.classList.add('favorite-dragging');
  });
  element.addEventListener('dragend', () => {
    element.classList.remove('favorite-dragging');
    clearFavoriteDropIndicators();
  });
  element.addEventListener('dragover', (event) => {
    if (!Array.from(event.dataTransfer.types).includes('application/x-monmail-favorite')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    clearFavoriteDropIndicators();
    const afterTarget = event.clientY >= element.getBoundingClientRect().top + element.offsetHeight / 2;
    element.classList.add(afterTarget ? 'favorite-drag-after' : 'favorite-drag-before');
    event.dataTransfer.dropEffect = 'move';
  });
  element.addEventListener('dragleave', (event) => {
    if (!element.contains(event.relatedTarget)) element.classList.remove('favorite-drag-before', 'favorite-drag-after');
  });
  element.addEventListener('drop', (event) => {
    const sourcePath = event.dataTransfer.getData('application/x-monmail-favorite');
    if (!sourcePath) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const afterTarget = element.classList.contains('favorite-drag-after');
    clearFavoriteDropIndicators();
    if (sourcePath !== folder.path) reorderFavorite(sourcePath, folder.path, afterTarget);
  });
}

function enableFolderDrag(element, folder) {
  element.draggable = true;
  element.addEventListener('dragstart', (event) => {
    event.dataTransfer.effectAllowed = 'copyMove';
    event.dataTransfer.setData('application/x-gestionmail-folder', JSON.stringify({
      accountId: selectedAccountId,
      path: folder.path,
      name: folder.name || folder.path
    }));
  });
}

function draggedMessageIds(event) {
  const encoded = event.dataTransfer.getData('application/x-monmail-message-ids');
  if (encoded) {
    try {
      const ids = JSON.parse(encoded);
      if (Array.isArray(ids)) return ids.map(String).filter(Boolean);
    } catch {
      return [];
    }
  }
  const singleId = event.dataTransfer.getData('application/x-gestionmail-message');
  return singleId ? [singleId] : [];
}

async function moveDraggedMessagesToServer(messageIds, folder) {
  if (!activeAccountUsesImap()) throw new Error('Le déplacement par glisser-déposer nécessite un compte IMAP.');
  const uniqueIds = [...new Set(messageIds)];
  const selected = uniqueIds.map((id) => messages.find((message) => message.id === id)).filter(Boolean);
  if (!selected.length) throw new Error('Aucun message à déplacer.');
  if (selected.some((message) => message.accountId !== selectedAccountId)) {
    const movable = selected.filter(message => message.accountId !== selectedAccountId || message.folder !== folder.path);
    if (!movable.length) return;
    const result = await window.gestionMail.transferMessages(movable.map(message => message.id), { accountId: selectedAccountId, folder: folder.path }, true);
    if (result.canceled) return;
    selectedMessageIds.clear();
    const summary = `${result.transferred} message(s) déplacé(s)${result.copiedOnly ? ' — source conservée pour ' + result.copiedOnly + ' message(s)' : ''}${result.error ? ' — ' + result.error : ''}.`;
    try { await refreshCurrentMessageList(); await loadLocalFolders(); resetMessageContent(); }
    catch (error) { statusLine.textContent = `${summary} Actualisation : ${readableError(error)}`; return; }
    statusLine.textContent = summary;
    return;
  }
  const movable = selected.filter((message) => message.folder !== folder.path);
  if (!movable.length) {
    statusLine.textContent = `Les messages se trouvent déjà dans « ${folder.name || folder.path} ».`;
    return;
  }
  statusLine.textContent = `Déplacement de ${movable.length} message${movable.length > 1 ? 's' : ''} vers « ${folder.name || folder.path} »…`;
  let moved = 0;
  try {
    for (const message of movable) {
      await window.gestionMail.moveMessage(message.id, folder.path);
      moved += 1;
      selectedMessageIds.delete(message.id);
    }
  } finally {
    if (moved) {
      const movedIds = new Set(movable.slice(0, moved).map((message) => message.id));
      messages = messages.filter((message) => !movedIds.has(message.id));
      updateBulkActions();
      renderMessages(searchInput.value);
      resetMessageContent(`${moved} message${moved > 1 ? 's ont' : ' a'} été déplacé${moved > 1 ? 's' : ''}.`);
    }
  }
  statusLine.textContent = `${moved} message${moved > 1 ? 's déplacés' : ' déplacé'} vers « ${folder.name || folder.path} » sur le serveur.`;
}

function enableServerFolderDrop(element, folder) {
  element.addEventListener('dragover', (event) => {
    const types = Array.from(event.dataTransfer.types);
    if (types.includes('application/x-monmail-favorite')) return;
    const hasMessages = types.includes('application/x-monmail-message-ids');
    const hasRemoteFolder = types.includes('application/x-gestionmail-folder');
    if (!activeAccountUsesImap() || (!hasMessages && !hasRemoteFolder)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'move';
    element.classList.add('server-folder-drag-over');
  });
  element.addEventListener('dragleave', (event) => {
    if (!element.contains(event.relatedTarget)) element.classList.remove('server-folder-drag-over');
  });
  element.addEventListener('drop', async (event) => {
    if (event.dataTransfer.getData('application/x-monmail-favorite')) return;
    const ids = draggedMessageIds(event);
    const encodedFolder = event.dataTransfer.getData('application/x-gestionmail-folder');
    if (!ids.length && !encodedFolder) return;
    event.preventDefault();
    event.stopPropagation();
    element.classList.remove('server-folder-drag-over');
    try {
      if (ids.length) await moveDraggedMessagesToServer(ids, folder);
      else await moveServerFolderByDrop(JSON.parse(encodedFolder), folder);
    } catch (error) {
      statusLine.textContent = `Déplacement impossible : ${readableError(error)}`;
    }
  });
}

function activeAccountUsesImap() {
  const account = accounts.find((item) => item.id === selectedAccountId);
  return Boolean(account && account.protocol !== 'pop3');
}

function serverFolderDelimiter(folder = null) {
  return folder?.delimiter || folders.find((item) => item.delimiter)?.delimiter || '/';
}

async function reloadServerFolders() {
  const accountId = selectedAccountId;
  const remoteFolders = await window.gestionMail.listFolders(accountId);
  seedReferenceFolderColors(accountId, remoteFolders);
  if (selectedAccountId !== accountId) return;
  folders = remoteFolders;
  renderFolders();
  renderBulkTargets();
}

function createServerFolder(parentFolder = null) {
  if (!activeAccountUsesImap()) {
    statusLine.textContent = 'La création de dossiers nécessite un compte IMAP.';
    return;
  }
  serverFolderParent = parentFolder;
  serverFolderForm.reset();
  serverFolderError.textContent = '';
  serverFolderDialog.querySelector('.dialog-heading p').textContent = parentFolder
    ? `Le nouveau dossier sera créé dans « ${parentFolder.name || parentFolder.path} » sur le serveur.`
    : 'Le nouveau dossier sera créé à la racine de la boîte mail sur le serveur.';
  serverFolderDialog.showModal();
  serverFolderName.focus();
}

async function renameServerFolder(folder) {
  if (!activeAccountUsesImap()) throw new Error('Le renommage de dossiers nécessite un compte IMAP.');
  if (folder.path.toUpperCase() === 'INBOX' || folder.specialUse) throw new Error('Ce dossier système ne peut pas être renommé.');
  const delimiter = serverFolderDelimiter(folder);
  const currentName = folder.name || folder.path.split(delimiter).at(-1);
  const name = window.prompt(`Nouveau nom du dossier « ${currentName} » :`, currentName);
  if (name === null) return;
  const cleanName = name.trim();
  if (!cleanName || cleanName === currentName) return;
  if (cleanName.includes(delimiter)) throw new Error(`Le nom ne peut pas contenir « ${delimiter} ».`);
  const separatorIndex = folder.path.lastIndexOf(delimiter);
  const parentPath = separatorIndex >= 0 ? folder.path.slice(0, separatorIndex + delimiter.length) : '';
  const newPath = `${parentPath}${cleanName}`;
  statusLine.textContent = `Renommage de « ${folder.path} » sur le serveur…`;
  const accountId = selectedAccountId;
  await window.gestionMail.renameRemoteFolder(accountId, folder.path, newPath, delimiter);
  updateServerFolderColorPaths(accountId, folder.path, newPath, delimiter);
  if (selectedAccountId !== accountId) return;
  await applyServerFolderPathChange(folder, newPath, delimiter);
  statusLine.textContent = `Dossier serveur renommé en « ${cleanName} ».`;
}

async function applyServerFolderPathChange(folder, newPath, delimiter) {
  const prefix = `${folder.path}${delimiter}`;
  const favorites = favoritePaths().map((path) => {
    if (path === folder.path) return newPath;
    if (path.startsWith(prefix)) return `${newPath}${path.slice(folder.path.length)}`;
    return path;
  });
  localStorage.setItem(favoriteStorageKey(), JSON.stringify(favorites));
  const selectedWasRenamed = selectedFolder === folder.path || selectedFolder.startsWith(prefix);
  if (selectedWasRenamed) {
    selectedFolder = `${newPath}${selectedFolder.slice(folder.path.length)}`;
    localStorage.setItem(lastFolderStorageKey(selectedAccountId), selectedFolder);
  }
  await reloadServerFolders();
  if (selectedWasRenamed) await selectFolder(selectedFolder, false);
}

async function moveServerFolderByDrop(sourceData, targetFolder = null) {
  if (!activeAccountUsesImap()) throw new Error('Le déplacement de dossiers nécessite un compte IMAP.');
  if (sourceData.accountId !== selectedAccountId) throw new Error('Le dossier appartient à un autre compte.');
  const sourceFolder = folders.find((folder) => folder.path === sourceData.path);
  if (!sourceFolder) throw new Error('Dossier source introuvable.');
  if (sourceFolder.path.toUpperCase() === 'INBOX' || sourceFolder.specialUse) {
    throw new Error('Un dossier système ne peut pas être déplacé.');
  }
  const delimiter = serverFolderDelimiter(sourceFolder);
  const sourcePrefix = `${sourceFolder.path}${delimiter}`;
  if (targetFolder && (targetFolder.path === sourceFolder.path || targetFolder.path.startsWith(sourcePrefix))) {
    throw new Error('Un dossier ne peut pas être déplacé dans lui-même ou dans un de ses sous-dossiers.');
  }
  const leafName = sourceFolder.path.split(delimiter).filter(Boolean).at(-1);
  const newPath = targetFolder ? `${targetFolder.path}${delimiter}${leafName}` : leafName;
  if (newPath === sourceFolder.path) return;
  const destinationLabel = targetFolder ? `« ${targetFolder.name || targetFolder.path} »` : 'la racine';
  statusLine.textContent = `Déplacement de « ${sourceFolder.name || sourceFolder.path} » dans ${destinationLabel}…`;
  const accountId = selectedAccountId;
  await window.gestionMail.renameRemoteFolder(accountId, sourceFolder.path, newPath, delimiter);
  updateServerFolderColorPaths(accountId, sourceFolder.path, newPath, delimiter);
  if (selectedAccountId !== accountId) return;
  await applyServerFolderPathChange(sourceFolder, newPath, delimiter);
  statusLine.textContent = `Dossier déplacé dans ${destinationLabel} sur le serveur.`;
}

async function deleteServerFolder(folder) {
  if (!activeAccountUsesImap()) throw new Error('La suppression de dossiers nécessite un compte IMAP.');
  if (folder.path.toUpperCase() === 'INBOX' || folder.specialUse) throw new Error('Ce dossier système ne peut pas être supprimé.');
  if (!window.confirm(`Supprimer « ${folder.name || folder.path} » de la boîte mail d’origine ?\n\nSes messages et ses éventuels sous-dossiers seront supprimés du serveur. Cette action peut être définitive.`)) return;
  const delimiter = serverFolderDelimiter(folder);
  statusLine.textContent = `Suppression de « ${folder.path} » sur le serveur…`;
  const accountId = selectedAccountId;
  await window.gestionMail.deleteRemoteFolder(accountId, folder.path, delimiter);
  updateServerFolderColorPaths(accountId, folder.path, null, delimiter);
  if (selectedAccountId !== accountId) return;
  const prefix = `${folder.path}${delimiter}`;
  const favorites = favoritePaths().filter((path) => path !== folder.path && !path.startsWith(prefix));
  localStorage.setItem(favoriteStorageKey(), JSON.stringify(favorites));
  const wasSelected = selectedFolder === folder.path || selectedFolder.startsWith(prefix);
  if (wasSelected) {
    selectedFolder = 'INBOX';
    localStorage.setItem(lastFolderStorageKey(selectedAccountId), 'INBOX');
  }
  await reloadServerFolders();
  if (wasSelected) await selectFolder('INBOX', false);
  statusLine.textContent = `Dossier serveur « ${folder.name || folder.path} » supprimé.`;
}

function showServerFolderContextMenu(event, folder) {
  const isFavorite = favoritePaths().includes(folder.path);
  const protectedFolder = folder.path.toUpperCase() === 'INBOX' || Boolean(folder.specialUse);
  const imapEnabled = activeAccountUsesImap();
  const currentColor = serverFolderColors().get(folder.path) || '';
  const preset = currentSettings.folderColorPreset;
  showContextMenu(event, [
    { label: 'Ouvrir le dossier', action: () => selectFolder(folder.path) },
    {
      label: 'Actualiser ce dossier',
      action: async () => {
        if (viewingLocal || selectedFolder !== folder.path) await selectFolder(folder.path);
        await synchroniseCurrentFolder(false);
      }
    },
    { label: isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris', action: () => toggleFavorite(folder.path) },
    { separator: true },
    { label: 'Couleur du dossier', disabled: true },
    ...folderColorChoices.map(([color, label, marker]) => ({
      label: `${currentColor === color ? '✓ ' : ''}${marker} ${label}`,
      action: () => changeServerFolderColor(folder, color)
    })),
    {
      label: 'Appliquer les couleurs de la capture',
      hidden: !preset || localStorage.getItem(folderColorPresetKey()) === preset.id ||
        !folders.some((candidate) => preset.requiredRoots.some((root) => normalizeFolderPresetPart(root) === referenceFolderParts(candidate, serverFolderDelimiter())[0])),
      action: () => {
        const added = seedReferenceFolderColors(selectedAccountId, folders, { manual: true });
        renderFolders();
        statusLine.textContent = `${added} dossier(s) coloré(s) selon la capture.`;
      }
    },
    { separator: true },
    { label: 'Créer un sous-dossier…', disabled: !imapEnabled, action: () => createServerFolder(folder) },
    { label: 'Créer un dossier à la racine…', disabled: !imapEnabled, action: () => createServerFolder() },
    { label: 'Renommer sur le serveur…', disabled: !imapEnabled || protectedFolder, action: () => renameServerFolder(folder) },
    { label: 'Supprimer du serveur…', disabled: !imapEnabled || protectedFolder, danger: true, action: () => deleteServerFolder(folder) },
    { separator: true },
    { label: 'Copier le dossier complet en local…', action: () => copyRemoteFolderTree({ accountId: selectedAccountId, path: folder.path, name: folder.name || folder.path }) }
  ]);
}

folderList.addEventListener('contextmenu', (event) => {
  if (event.target !== folderList) return;
  showContextMenu(event, [
    { label: 'Créer un dossier sur le serveur…', disabled: !activeAccountUsesImap(), action: () => createServerFolder() }
  ]);
});
localFolderList.addEventListener('contextmenu', (event) => {
  if (event.target !== localFolderList) return;
  showContextMenu(event, [
    { label: 'Créer un dossier local…', disabled: !selectedAccountId, action: () => createLocalFolder() },
    { label: 'Actualiser les dossiers Windows', disabled: !selectedAccountId, action: () => loadLocalFolders() },
    { label: localSidebar.classList.contains('collapsed') ? 'Afficher le stockage local' : 'Réduire le stockage local', action: () => localSidebarToggle.click() }
  ]);
});
folderList.addEventListener('dragover', (event) => {
  if (event.target !== folderList || !activeAccountUsesImap()) return;
  if (Array.from(event.dataTransfer.types).includes('application/x-monmail-favorite')) return;
  if (!Array.from(event.dataTransfer.types).includes('application/x-gestionmail-folder')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  folderList.classList.add('server-folder-root-drag-over');
});
folderList.addEventListener('dragleave', (event) => {
  if (event.target === folderList) folderList.classList.remove('server-folder-root-drag-over');
});
folderList.addEventListener('drop', async (event) => {
  if (event.target !== folderList) return;
  if (event.dataTransfer.getData('application/x-monmail-favorite')) return;
  const encodedFolder = event.dataTransfer.getData('application/x-gestionmail-folder');
  if (!encodedFolder) return;
  event.preventDefault();
  folderList.classList.remove('server-folder-root-drag-over');
  try {
    await moveServerFolderByDrop(JSON.parse(encodedFolder), null);
  } catch (error) {
    statusLine.textContent = `Déplacement impossible : ${readableError(error)}`;
  }
});

function renderFavorites(colors = serverFolderColors()) {
  favoriteList.replaceChildren();
  const selected = favoritePaths()
    .map((path) => folders.find((folder) => folder.path === path && folder.selectable !== false))
    .filter(Boolean);
  if (!selected.length) {
    const empty = document.createElement('div');
    empty.className = 'sidebar-empty';
    empty.textContent = 'Aucun favori';
    favoriteList.append(empty);
    return;
  }
  for (const folder of selected) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `nav-item server-folder${!viewingLocal && folder.path === selectedFolder ? ' active' : ''}`;
    if (item.classList.contains('active')) item.setAttribute('aria-current', 'location');
    item.dataset.color = colors.get(folder.path) || 'default';
    item.textContent = `★ ${folder.name || folder.path}`;
    item.title = folder.path;
    item.addEventListener('click', () => selectFolder(folder.path));
    item.addEventListener('contextmenu', (event) => showServerFolderContextMenu(event, folder));
    enableFolderDrag(item, folder);
    enableFavoriteReorder(item, folder);
    enableServerFolderDrop(item, folder);
    favoriteList.append(item);
  }
}

favoriteList.addEventListener('dragover', (event) => {
  if (event.target !== favoriteList || !Array.from(event.dataTransfer.types).includes('application/x-monmail-favorite')) return;
  event.preventDefault();
  clearFavoriteDropIndicators();
  favoriteList.classList.add('favorite-list-drop-end');
  event.dataTransfer.dropEffect = 'move';
});

favoriteList.addEventListener('dragleave', (event) => {
  if (!favoriteList.contains(event.relatedTarget)) clearFavoriteDropIndicators();
});

favoriteList.addEventListener('drop', (event) => {
  if (event.target !== favoriteList) return;
  const sourcePath = event.dataTransfer.getData('application/x-monmail-favorite');
  if (!sourcePath) return;
  event.preventDefault();
  clearFavoriteDropIndicators();
  reorderFavorite(sourcePath);
});

function folderTree() {
  const delimiter = folders.find((folder) => folder.delimiter)?.delimiter || '/';
  const roots = [];
  const nodes = new Map();
  for (const folder of folders) {
    const parts = folder.path.split(delimiter).filter(Boolean);
    let parentChildren = roots;
    let currentPath = '';
    for (const [index, part] of parts.entries()) {
      currentPath = currentPath ? `${currentPath}${delimiter}${part}` : part;
      let node = nodes.get(currentPath);
      if (!node) {
        node = { path: currentPath, name: part, selectable: false, children: [] };
        nodes.set(currentPath, node);
        parentChildren.push(node);
      }
      if (index === parts.length - 1) Object.assign(node, folder, { children: node.children });
      parentChildren = node.children;
    }
  }
  return roots;
}

function appendFolderNodes(container, nodes, depth = 0, colors = serverFolderColors()) {
  const favorites = new Set(favoritePaths());
  for (const node of nodes) {
    const row = document.createElement('div');
    row.className = 'folder-row';
    row.style.paddingLeft = `${depth * 12}px`;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'tree-toggle';
    toggle.textContent = node.children.length ? (collapsedFolders.has(node.path) ? '▶' : '▼') : '';
    toggle.disabled = !node.children.length;
    toggle.addEventListener('click', () => {
      if (collapsedFolders.has(node.path)) collapsedFolders.delete(node.path);
      else collapsedFolders.add(node.path);
      renderFolders();
    });
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `nav-item server-folder${!viewingLocal && node.path === selectedFolder ? ' active' : ''}`;
    if (item.classList.contains('active')) item.setAttribute('aria-current', 'location');
    item.dataset.color = colors.get(node.path) || 'default';
    item.textContent = node.name || node.path;
    item.title = node.path;
    item.disabled = node.selectable === false;
    if (node.selectable !== false) {
      item.addEventListener('click', () => selectFolder(node.path));
      item.addEventListener('contextmenu', (event) => showServerFolderContextMenu(event, node));
      enableFolderDrag(item, node);
      enableServerFolderDrop(row, node);
    }
    const favorite = document.createElement('button');
    favorite.type = 'button';
    favorite.className = `favorite-toggle${favorites.has(node.path) ? ' active' : ''}`;
    favorite.textContent = node.selectable === false ? '' : '★';
    favorite.disabled = node.selectable === false;
    favorite.title = favorites.has(node.path) ? 'Retirer des favoris' : 'Ajouter aux favoris';
    if (node.selectable !== false) {
      favorite.setAttribute('aria-pressed', String(favorites.has(node.path)));
      favorite.addEventListener('click', () => toggleFavorite(node.path));
    }
    row.append(toggle, item, favorite);
    container.append(row);
    if (node.children.length) {
      const children = document.createElement('div');
      children.className = `folder-children${collapsedFolders.has(node.path) ? ' collapsed' : ''}`;
      appendFolderNodes(children, node.children, depth + 1, colors);
      container.append(children);
    }
  }
}

function renderFolders() {
  folderList.replaceChildren();
  const colors = serverFolderColors();
  appendFolderNodes(folderList, folderTree(), 0, colors);
  renderFavorites(colors);
  const trashFolder = toolbarFolder('trash');
  trashFolderButton.disabled = !selectedAccountId || !trashFolder;
  trashFolderButton.title = trashFolder ? `Ouvrir ${trashFolder.name || 'la corbeille'}` : 'Aucun dossier Corbeille détecté';
  trashFolderButton.setAttribute('aria-label', trashFolderButton.title);
  updateMailboxNavigation();
  renderMailToolbarShortcuts();
  updateFolderActions();
  applySteelPaneHeight(steelPaneHeights.favorites);
}

function updateMailboxNavigation() {
  const inbox = toolbarFolder('inbox');
  const sent = toolbarFolder('sent');
  const trash = toolbarFolder('trash');
  const shortcuts = [
    ['inbox-folder-button', inbox?.path, 'Boîte de réception'],
    ['sent-folder-button', sent?.path, 'Envoyés du compte'],
    ['trash-folder-button', trash?.path, 'Corbeille']
  ];
  for (const [id, folder, label] of shortcuts) {
    const button = document.getElementById(id);
    button.textContent = label;
    button.disabled = !selectedAccountId || !folder;
    button.dataset.folder = folder || '';
    button.classList.toggle('active', Boolean(folder && folder === selectedFolder));
    if (folder && folder === selectedFolder) button.setAttribute('aria-current', 'location');
    else button.removeAttribute('aria-current');
  }
  const account = accounts.find(item => item.id === selectedAccountId);
  const folder = viewingLocal ? localFolders.find(item => `local:${item.id}` === selectedFolder) : folders.find(item => item.path === selectedFolder);
  const name = viewingLocal && folder?.systemType === 'sent' ? 'Envoyés sur cet ordinateur'
    : shortcuts.find(([, path]) => path && path === selectedFolder)?.[2] || folder?.name || selectedFolder;
  const heading = document.querySelector('.toolbar h1');
  heading.textContent = account ? `${account.name || account.email} › ${name}` : 'Boîte de réception';
  heading.title = heading.textContent;
}

for (const id of ['inbox-folder-button', 'sent-folder-button']) {
  document.getElementById(id).addEventListener('click', async event => {
    const folder = event.currentTarget.dataset.folder;
    try {
      if (folder) await selectFolder(folder);
    } catch (error) { statusLine.textContent = readableError(error); }
  });
}

function toolbarFolder(kind) {
  if (kind === 'inbox') {
    return specialFolder('\\Inbox') || folders.find((folder) => String(folder.path || '').toUpperCase() === 'INBOX');
  }
  if (kind === 'sent') {
    return specialFolder('\\Sent') || folders.find((folder) => /envoy[ée]s|sent/i.test(folder.name || ''));
  }
  if (kind === 'trash') {
    return specialFolder('\\Trash') || folders.find((folder) => !folder.specialUse && /^(corbeille|trash|deleted items)$/i.test(folder.name || folder.path));
  }
  return null;
}

function mailToolbarDefinitions() {
  return {
    inbox: { icon: '▣', label: 'Boîte de réception', folder: 'inbox' },
    compose: { icon: '✉', label: 'Créer un mail', action: () => openComposer() },
    sent: { icon: '➤', label: 'Envoyés', folder: 'sent' },
    drafts: { icon: '✎', label: 'Brouillons', action: () => document.querySelector('#drafts-button').click() },
    trash: { icon: '⌫', label: 'Corbeille', folder: 'trash' },
    sync: { icon: '↻', label: 'Actualiser', action: () => synchroniseCurrentFolder(false) },
    contacts: { icon: '♙', label: 'Contacts', action: () => openContactsDialog() }
  };
}

async function saveMailToolbarShortcuts(shortcuts, message = 'Barre de raccourcis mise à jour.') {
  const result = await window.gestionMail.saveSettings({ toolbarShortcuts: shortcuts });
  currentSettings = result.settings;
  for (const input of settingsForm.querySelectorAll('input[name="toolbarShortcuts"]')) {
    input.checked = currentSettings.toolbarShortcuts.includes(input.value);
  }
  renderMailToolbarShortcuts();
  statusLine.textContent = message;
}

function showMailToolbarContextMenu(event, selectedKey = '') {
  const definitions = mailToolbarDefinitions();
  const configured = Array.isArray(currentSettings.toolbarShortcuts)
    ? [...currentSettings.toolbarShortcuts]
    : ['inbox', 'compose', 'sent'];
  const selectedIndex = configured.indexOf(selectedKey);
  const items = [];
  if (selectedIndex >= 0) {
    items.push(
      {
        label: 'Déplacer vers la gauche',
        disabled: selectedIndex === 0,
        action: () => {
          [configured[selectedIndex - 1], configured[selectedIndex]] = [configured[selectedIndex], configured[selectedIndex - 1]];
          return saveMailToolbarShortcuts(configured, 'Bouton déplacé vers la gauche.');
        }
      },
      {
        label: 'Déplacer vers la droite',
        disabled: selectedIndex === configured.length - 1,
        action: () => {
          [configured[selectedIndex], configured[selectedIndex + 1]] = [configured[selectedIndex + 1], configured[selectedIndex]];
          return saveMailToolbarShortcuts(configured, 'Bouton déplacé vers la droite.');
        }
      },
      { separator: true }
    );
  }
  for (const [key, definition] of Object.entries(definitions)) {
    const enabled = configured.includes(key);
    items.push({
      label: `${enabled ? '✓' : '＋'} ${definition.label}`,
      action: () => saveMailToolbarShortcuts(
        enabled ? configured.filter((shortcut) => shortcut !== key) : [...configured, key],
        enabled ? `Bouton « ${definition.label} » retiré.` : `Bouton « ${definition.label} » ajouté.`
      )
    });
  }
  items.push(
    { separator: true },
    { label: 'Réinitialiser la barre', action: () => saveMailToolbarShortcuts(['inbox', 'compose', 'sent'], 'Barre de raccourcis réinitialisée.') },
    { label: 'Tous les paramètres…', action: () => openSettingsDialog() }
  );
  showContextMenu(event, items);
}

function renderMailToolbarShortcuts() {
  const configured = Array.isArray(currentSettings.toolbarShortcuts)
    ? currentSettings.toolbarShortcuts
    : ['inbox', 'compose', 'sent'];
  const definitions = mailToolbarDefinitions();
  mailToolbarShortcuts.replaceChildren();
  for (const key of configured) {
    const definition = definitions[key];
    if (!definition) continue;
    const folder = definition.folder ? toolbarFolder(definition.folder) : null;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `mail-toolbar-shortcut${folder && !viewingLocal && folder.path === selectedFolder ? ' active' : ''}`;
    button.dataset.shortcut = key;
    button.textContent = `${definition.icon} ${columnLayout === 'steel' && key === 'compose' ? 'Nouveau' : folder?.name || definition.label}`;
    button.title = definition.label;
    button.disabled = !selectedAccountId || (Boolean(definition.folder) && !folder) || (key === 'sync' && (viewingLocal || syncInProgress));
    button.addEventListener('click', async () => {
      try {
        if (folder) await selectFolder(folder.path);
        else if (definition.action) await definition.action();
      } catch (error) {
        statusLine.textContent = `Action impossible : ${readableError(error)}`;
      }
    });
    mailToolbarShortcuts.append(button);
  }
  if (columnLayout === 'steel') renderSteelMailCommands();
}

function renderSteelMailCommands() {
  const commands = [
    { key: 'delete', label: '⌫ Supprimer' },
    { key: 'reply', label: '↩ Répondre', title: 'Répondre' },
    { key: 'reply-all', label: '↩ Rép. à tous', title: 'Répondre à tous' },
    { key: 'forward', label: '→ Transférer', title: 'Transférer' }
  ];
  for (const command of commands) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'steel-mail-command';
    button.dataset.steelCommand = command.key;
    if (command.title) button.dataset.messageAction = command.title;
    button.textContent = command.label;
    button.title = command.title || 'Supprimer la sélection ou le message ouvert';
    button.addEventListener('click', () => {
      if (command.key === 'delete') {
        const ids = selectedMessageIds.size ? [...selectedMessageIds] : openedMessageId ? [openedMessageId] : [];
        if (ids.length) moveMessagesToTrash(ids).catch((error) => { statusLine.textContent = readableError(error); });
      } else {
        messageContent.querySelector(`.message-actions button[title="${command.title}"]`)?.click();
      }
    });
    mailToolbarShortcuts.append(button);
  }
  updateSteelMailCommands();
}

function updateSteelMailCommands() {
  for (const button of mailToolbarShortcuts.querySelectorAll('.steel-mail-command')) {
    if (button.dataset.steelCommand === 'delete') {
      button.disabled = trashInProgress || fullFolderLoading || (!selectedMessageIds.size && !openedMessageId);
    } else {
      const target = messageContent.querySelector(`.message-actions button[title="${button.dataset.messageAction}"]`);
      const anotherMessageSelected = selectedMessageIds.size > 0 && !selectedMessageIds.has(openedMessageId);
      button.disabled = selectedMessageIds.size > 1 || anotherMessageSelected || !openedMessageId || !target || target.disabled;
    }
  }
}

mailToolbarShortcuts.addEventListener('contextmenu', (event) => {
  const shortcutButton = event.target.closest('.mail-toolbar-shortcut');
  showMailToolbarContextMenu(event, shortcutButton?.dataset.shortcut || '');
});

function localFolderTree() {
  const nodes = new Map(localFolders.map((folder) => [folder.id, { ...folder, children: [] }]));
  const roots = [];
  for (const node of nodes.values()) {
    const parent = node.parentId === null ? null : nodes.get(node.parentId);
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  const sortNodes = (items) => {
    items.sort((left, right) => left.name.localeCompare(right.name, 'fr'));
    for (const item of items) sortNodes(item.children);
  };
  sortNodes(roots);
  return roots;
}

const folderColorChoices = [
  ['', 'Par défaut', '⚪'], ['blue', 'Bleu', '🔵'], ['green', 'Vert', '🟢'],
  ['yellow', 'Jaune', '🟡'], ['orange', 'Orange', '🟠'], ['red', 'Rouge', '🔴'],
  ['purple', 'Violet', '🟣'], ['gray', 'Gris', '⚫'], ['cyan', 'Turquoise', '🩵'], ['pink', 'Rose', '🩷'],
  ['navy', 'Bleu foncé', '🔷'], ['darkgreen', 'Vert foncé', '🟩']
];

async function changeLocalFolderColor(folder, color) {
  await window.gestionMail.setLocalFolderColor(folder.id, color);
  folder.color = color;
  const stored = localFolders.find((item) => item.id === folder.id);
  if (stored) stored.color = color;
  renderLocalFolders();
  statusLine.textContent = color
    ? `Couleur du dossier « ${folder.name} » modifiée uniquement dans Monmail.`
    : `Couleur du dossier « ${folder.name} » réinitialisée.`;
}

function appendLocalFolderNodes(container, nodes, depth = 0) {
  for (const folder of nodes) {
    const row = document.createElement('div');
    row.className = 'local-folder-row';
    row.dataset.color = folder.color || 'default';
    row.style.paddingLeft = `${depth * 14}px`;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'tree-toggle local-tree-toggle';
    toggle.textContent = folder.children.length ? (collapsedLocalFolders.has(folder.id) ? '▶' : '▼') : '';
    toggle.disabled = !folder.children.length;
    toggle.addEventListener('click', () => {
      if (collapsedLocalFolders.has(folder.id)) collapsedLocalFolders.delete(folder.id);
      else collapsedLocalFolders.add(folder.id);
      renderLocalFolders();
    });
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `nav-item${viewingLocal && selectedFolder === `local:${folder.id}` ? ' active' : ''}`;
    if (item.classList.contains('active')) item.setAttribute('aria-current', 'location');
    const name = document.createElement('span');
    name.className = 'local-folder-name';
    const icon = document.createElement('span');
    icon.className = 'local-folder-icon';
    const nameText = document.createElement('span');
    nameText.textContent = folder.name;
    name.append(icon, nameText);
    const count = document.createElement('span');
    count.className = 'local-count';
    const totalMessageCount = (node) => Number(node.messageCount || 0) + node.children.reduce((total, child) => total + totalMessageCount(child), 0);
    const recursiveCount = totalMessageCount(folder);
    count.textContent = String(recursiveCount);
    count.title = folder.children.length ? `${recursiveCount} messages dans ce dossier et ses sous-dossiers` : `${recursiveCount} messages`;
    item.append(name, count);
    item.addEventListener('click', () => selectLocalFolder(folder));
    item.addEventListener('dblclick', async () => {
      try {
        await window.gestionMail.openLocalFolder(folder.id);
      } catch (error) {
        statusLine.textContent = `Impossible d’ouvrir le dossier Windows : ${readableError(error)}`;
      }
    });
    item.addEventListener('contextmenu', (event) => showContextMenu(event, [
      { label: 'Ouvrir dans Monmail', action: () => selectLocalFolder(folder) },
      { label: 'Ouvrir dans l’Explorateur Windows', action: () => window.gestionMail.openLocalFolder(folder.id) },
      { separator: true },
      { label: 'Renommer…', action: async () => {
        const name = window.prompt('Nouveau nom du dossier :', folder.name);
        if (!name || name.trim() === folder.name) return;
        await window.gestionMail.renameLocalFolder(folder.id, name.trim());
        await loadLocalFolders();
        statusLine.textContent = `Dossier renommé « ${name.trim()} ».`;
      } },
      { label: 'Dupliquer le dossier et son contenu', action: async () => {
        statusLine.textContent = `Duplication de « ${folder.name} »…`;
        const result = await window.gestionMail.duplicateLocalFolder(folder.id);
        await loadLocalFolders();
        statusLine.textContent = `${result.folderCount} dossier${result.folderCount > 1 ? 's' : ''} dupliqué${result.folderCount > 1 ? 's' : ''}.`;
      } },
      { label: 'Créer un sous-dossier…', action: () => createLocalFolder(folder.id) },
      {
        label: 'Déplacer à la racine',
        disabled: folder.parentId === null,
        action: async () => {
          await window.gestionMail.moveLocalFolder(folder.id, null);
          await loadLocalFolders();
        }
      },
      { separator: true },
      ...localFolders.filter((target) => target.id !== folder.id).slice(0, 20).map((target) => ({
        label: `Déplacer dans « ${target.name} »`,
        action: async () => {
          await window.gestionMail.moveLocalFolder(folder.id, target.id);
          await loadLocalFolders();
        }
      })),
      { separator: true },
      { label: 'Couleur du dossier', disabled: true },
      ...folderColorChoices.map(([color, label, marker]) => ({
        label: `${folder.color === color ? '✓ ' : ''}${marker} ${label}`,
        action: () => changeLocalFolderColor(folder, color)
      })),
      { separator: true },
      { label: 'Supprimer le dossier et son contenu…', danger: true, action: () => deleteLocalFolder(folder) }
    ]));
    item.title = `${folder.path}\nDouble-cliquez pour ouvrir dans l’Explorateur Windows`;
    item.draggable = true;
    item.addEventListener('dragstart', (event) => {
      event.stopPropagation();
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('application/x-gestionmail-local-folder', String(folder.id));
      row.classList.add('dragging');
    });
    item.addEventListener('dragend', () => row.classList.remove('dragging'));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'local-delete';
    remove.textContent = '×';
    remove.title = `Supprimer ${folder.name}`;
    remove.addEventListener('click', () => deleteLocalFolder(folder));
    row.append(toggle, item, remove);
    row.addEventListener('dragover', (event) => {
      const types = Array.from(event.dataTransfer.types);
      const hasMessage = types.includes('application/x-gestionmail-message');
      const hasLocalFolder = types.includes('application/x-gestionmail-local-folder');
      if (!hasMessage && !hasLocalFolder) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = hasLocalFolder ? 'move' : 'copy';
      row.classList.add('drag-over');
    });
    row.addEventListener('dragleave', (event) => {
      if (!row.contains(event.relatedTarget)) row.classList.remove('drag-over');
    });
    row.addEventListener('drop', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      row.classList.remove('drag-over');
      const draggedFolderId = Number(event.dataTransfer.getData('application/x-gestionmail-local-folder'));
      if (draggedFolderId) {
        if (draggedFolderId === folder.id) return;
        try {
          await window.gestionMail.moveLocalFolder(draggedFolderId, folder.id);
          collapsedLocalFolders.delete(folder.id);
          await loadLocalFolders();
          statusLine.textContent = `Dossier déplacé dans « ${folder.name} ».`;
        } catch (error) {
          statusLine.textContent = `Déplacement impossible : ${readableError(error)}`;
        }
        return;
      }
      const messageId = event.dataTransfer.getData('application/x-gestionmail-message');
      if (!messageId) return;
      if (viewingLocal && selectedFolder === `local:${folder.id}`) {
        statusLine.textContent = 'Ce message se trouve déjà dans ce dossier local.';
        return;
      }
      try {
        await copyMessageIntoLocalFolder(messageId, folder);
      } catch (error) {
        statusLine.textContent = `Échec de la copie locale : ${readableError(error)}`;
      }
    });
    container.append(row);
    if (folder.children.length && !collapsedLocalFolders.has(folder.id)) {
      const children = document.createElement('div');
      children.className = 'local-folder-children';
      appendLocalFolderNodes(children, folder.children, depth + 1);
      container.append(children);
    }
  }
}

function renderLocalFolders() {
  updateMailboxNavigation();
  const account = accounts.find((item) => item.id === selectedAccountId);
  localSidebarAccount.textContent = account?.email || 'Aucun compte';
  localSidebarAccount.title = account?.email || '';
  localFolderList.replaceChildren();
  if (!localFolders.length) {
    const empty = document.createElement('div');
    empty.className = 'sidebar-empty';
    empty.textContent = 'Aucun dossier local';
    localFolderList.append(empty);
    return;
  }
  appendLocalFolderNodes(localFolderList, localFolderTree());
}

async function copyRemoteFolderTree(source) {
  if (folderCopyInProgress) {
    statusLine.textContent = 'Une copie de dossier est déjà en cours.';
    return;
  }
  folderCopyInProgress = true;
  showFolderCopyProgress({ label: source.name || source.path, detail: 'Analyse de l’arborescence' });
  try {
    statusLine.textContent = `Téléchargement complet de « ${source.name || source.path} » puis copie locale…`;
    const result = await window.gestionMail.copyRemoteFolderToLocal(
      source.accountId || selectedAccountId,
      source.path,
      source.name || source.path
    );
    await loadLocalFolders();
    collapsedLocalFolders.delete(result.folder.id);
    renderLocalFolders();
    const childCount = Math.max(0, Number(result.folderCount || 1) - 1);
    statusLine.textContent = `Dossier local « ${result.folder.name} » créé — ${result.totalMessages} message${result.totalMessages > 1 ? 's' : ''} copié${result.totalMessages > 1 ? 's' : ''}${childCount ? ` dans ${childCount + 1} dossiers` : ''}.`;
  } catch (error) {
    statusLine.textContent = `Échec de la copie du dossier : ${readableError(error)}`;
  } finally {
    folderCopyInProgress = false;
    hideFolderCopyProgress();
  }
}

localSidebar.addEventListener('dragover', (event) => {
  const types = Array.from(event.dataTransfer.types);
  if (!types.includes('application/x-gestionmail-folder') && !types.includes('application/x-gestionmail-local-folder')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = types.includes('application/x-gestionmail-local-folder') ? 'move' : 'copy';
  localSidebar.classList.add('folder-drag-over');
});

localSidebar.addEventListener('dragleave', (event) => {
  if (!localSidebar.contains(event.relatedTarget)) localSidebar.classList.remove('folder-drag-over');
});

localSidebar.addEventListener('drop', async (event) => {
  const draggedFolderId = Number(event.dataTransfer.getData('application/x-gestionmail-local-folder'));
  if (draggedFolderId) {
    event.preventDefault();
    localSidebar.classList.remove('folder-drag-over');
    try {
      await window.gestionMail.moveLocalFolder(draggedFolderId, null);
      await loadLocalFolders();
      statusLine.textContent = 'Dossier replacé à la racine du stockage local.';
    } catch (error) {
      statusLine.textContent = `Déplacement impossible : ${readableError(error)}`;
    }
    return;
  }
  const encodedFolder = event.dataTransfer.getData('application/x-gestionmail-folder');
  if (!encodedFolder) return;
  event.preventDefault();
  localSidebar.classList.remove('folder-drag-over');
  try {
    const source = JSON.parse(encodedFolder);
    await copyRemoteFolderTree(source);
  } catch (error) {
    statusLine.textContent = `Échec de la copie du dossier : ${readableError(error)}`;
  }
});

document.querySelector('#cancel-folder-copy').addEventListener('click', async () => {
  try {
    await window.gestionMail.cancelFolderCopy();
    folderCopyProgressDetail.textContent = 'Annulation demandée…';
  } catch (error) {
    statusLine.textContent = `Annulation impossible : ${readableError(error)}`;
  }
});

function selectedMessages() {
  return messages.filter((message) => selectedMessageIds.has(message.id));
}

function updateFolderActions() {
  const active = Boolean(selectedAccountId) && !advancedSearchActive &&
    !(searchScope.value === 'global' && searchInput.value.trim());
  const busy = syncInProgress || trashInProgress || fullFolderLoading;
  const total = viewingLocal || showAllFolderMessages ? messages.length : lastFolderSync()?.total;
  const selectFolderButton = document.querySelector('#select-folder-all');
  document.querySelector('#folder-actions').hidden = !selectedAccountId;
  selectFolderButton.hidden = !active;
  selectFolderButton.disabled = busy;
  selectFolderButton.textContent = Number.isSafeInteger(total) ? `Sélectionner tout le dossier (${total})` : 'Sélectionner tout le dossier';
  updateSyncState();
  const emptyButton = document.querySelector('#empty-trash');
  emptyButton.hidden = !active || viewingLocal || !activeAccountUsesImap() || toolbarFolder('trash')?.path !== selectedFolder;
  emptyButton.disabled = busy;
  updateSteelMailCommands();
}

async function selectAllFolderMessages() {
  if (!selectedAccountId || syncInProgress || trashInProgress || fullFolderLoading) return;
  const accountId = selectedAccountId;
  const folder = selectedFolder;
  const local = viewingLocal;
  fullFolderLoading = true;
  updateFolderActions();
  statusLine.textContent = 'Chargement de tous les messages du dossier…';
  try {
    const all = await window.gestionMail.selectFolderAll(local ? '__local__' : accountId, folder);
    if (selectedAccountId !== accountId || selectedFolder !== folder || viewingLocal !== local) return;
    showAllFolderMessages = true;
    advancedSearchActive = false;
    advancedSearchCriteria = null;
    searchScope.value = 'folder';
    searchInput.value = '';
    unreadFilter.setAttribute('aria-pressed', 'false');
    messages = all;
    selectedMessageIds.clear();
    for (const message of messages) selectedMessageIds.add(message.id);
    renderMessages();
    updateBulkActions();
    statusLine.textContent = `${messages.length} message(s) du dossier sélectionné(s).`;
  } catch (error) {
    statusLine.textContent = `Sélection impossible : ${readableError(error)}`;
  } finally {
    fullFolderLoading = false;
    updateFolderActions();
  }
}

async function emptyCurrentTrash() {
  const trashFolder = toolbarFolder('trash');
  if (trashInProgress || fullFolderLoading || syncInProgress || viewingLocal || !activeAccountUsesImap() ||
      !trashFolder || selectedFolder !== trashFolder.path) return;
  const accountId = selectedAccountId;
  const previousStatus = statusLine.textContent;
  trashInProgress = true;
  updateFolderActions();
  statusLine.textContent = 'Vidage de la corbeille…';
  let canceled = false;
  try {
    const result = await window.gestionMail.emptyTrash(accountId, trashFolder.path);
    if (result.canceled) {
      canceled = true;
      statusLine.textContent = previousStatus;
      return;
    }
    statusLine.textContent = `${result.deleted} message(s) supprimé(s) définitivement.${result.remaining ? ` ${result.remaining} message(s) arrivé(s) pendant le traitement.` : ''}`;
  } catch (error) {
    statusLine.textContent = `Impossible de vider la corbeille : ${readableError(error)}`;
  } finally {
    try {
      if (!canceled && selectedAccountId === accountId && selectedFolder === trashFolder.path && !viewingLocal) {
        await refreshCurrentMessageList();
        if (openedMessageId && !messages.some((message) => message.id === openedMessageId)) resetMessageContent();
        const remaining = new Set(messages.map((message) => message.id));
        for (const id of selectedMessageIds) if (!remaining.has(id)) selectedMessageIds.delete(id);
        updateBulkActions();
        renderMessages(searchInput.value);
      }
    } finally {
      trashInProgress = false;
      updateFolderActions();
    }
  }
}

const undoTrashBar = document.querySelector('#trash-undo');
const undoTrashText = document.querySelector('#trash-undo-text');
const undoTrashButton = document.querySelector('#undo-trash');
let undoTrashTimer;
let trashUndoTokens = [];
function showTrashUndo(tokens, count, duration) {
  clearTimeout(undoTrashTimer);
  trashUndoTokens = tokens;
  undoTrashText.textContent = count === 1 ? 'Mail déplacé dans la Corbeille.' : `${count} mails déplacés dans la Corbeille.`;
  undoTrashBar.hidden = false;
  undoTrashTimer = setTimeout(() => {
    undoTrashBar.hidden = true;
    trashUndoTokens = [];
  }, duration);
}
undoTrashButton.addEventListener('click', async () => {
  const tokens = trashUndoTokens;
  trashUndoTokens = [];
  clearTimeout(undoTrashTimer);
  undoTrashBar.hidden = true;
  try {
    const result = await window.gestionMail.undoTrash(tokens);
    await refreshCurrentMessageList();
    statusLine.textContent = `${result.restored} mail(s) restauré(s).${result.errors.length ? ' ' + result.errors.join(' ') : ''}`;
  } catch (error) { statusLine.textContent = `Annulation impossible : ${readableError(error)}`; }
});

async function moveMessagesToTrash(messageIds, { confirmPermanent = true } = {}) {
  if (trashInProgress || fullFolderLoading) return;
  const ids = new Set(messageIds.map(String));
  const targets = messages.filter((message) => ids.has(message.id));
  if (!targets.length) throw new Error('Aucun message à supprimer.');
  const localMessages = targets.filter((message) => message.accountId === '__local__');
  const remoteMessages = targets.filter((message) => message.accountId !== '__local__');
  if (remoteMessages.some((message) => message.accountId !== selectedAccountId)) {
    throw new Error('Les messages doivent appartenir au compte actuellement ouvert.');
  }
  const trashFolder = toolbarFolder('trash');
  if (remoteMessages.length && !trashFolder) throw new Error('Aucun dossier Corbeille détecté pour ce compte.');
  const alreadyInTrash = remoteMessages.filter((message) => message.folder === trashFolder?.path);
  const toTrash = remoteMessages.filter((message) => message.folder !== trashFolder?.path);
  if (localMessages.length && !window.confirm(`Supprimer définitivement ${localMessages.length} copie${localMessages.length > 1 ? 's' : ''} locale${localMessages.length > 1 ? 's' : ''} ?`)) return;
  if (alreadyInTrash.length && confirmPermanent && !window.confirm(`Supprimer définitivement ${alreadyInTrash.length} message${alreadyInTrash.length > 1 ? 's' : ''} déjà présent${alreadyInTrash.length > 1 ? 's' : ''} dans la corbeille ?`)) return;
  const accountId = selectedAccountId;
  const processedIds = new Set();
  const errors = [];
  const undoTokens = [];
  let undoCount = 0;
  let undoDeadline = Infinity;
  const trashButton = document.querySelector('#bulk-trash');
  trashInProgress = true;
  trashButton.disabled = true;
  updateFolderActions();
  statusLine.textContent = `Traitement de ${targets.length} message(s)…`;
  try {
    for (const message of localMessages) {
      await window.gestionMail.deleteLocalMessage(message.id);
      processedIds.add(message.id);
    }
    for (const [batch, permanent] of [[toTrash, false], [confirmPermanent ? alreadyInTrash : [], true]]) {
      for (let offset = 0; offset < batch.length; offset += 500) {
        const result = await window.gestionMail.trashRemoteMessages(accountId, batch.slice(offset, offset + 500).map((message) => message.id), trashFolder.path, permanent);
        result.processedIds.forEach((id) => processedIds.add(id));
        if (result.undoToken) {
          undoTokens.push(result.undoToken);
          undoCount += result.undoCount;
          undoDeadline = Math.min(undoDeadline, Date.now() + result.undoDuration);
        }
        errors.push(...result.errors);
        if (errors.length) break;
      }
      if (errors.length) break;
    }
  } catch (error) {
    errors.push(readableError(error));
  } finally {
    try {
      for (const id of processedIds) selectedMessageIds.delete(id);
      if (processedIds.has(openedMessageId)) resetMessageContent('Le message a été déplacé ou supprimé.');
      try {
        await refreshCurrentMessageList();
        updateBulkActions();
      } catch (error) {
        errors.push(`Actualisation du dossier impossible : ${readableError(error)}`);
      }
    } finally {
      trashInProgress = false;
      trashButton.disabled = false;
      updateFolderActions();
    }
  }
  const processed = processedIds.size;
  const ignored = alreadyInTrash.length && !confirmPermanent ? alreadyInTrash.length : 0;
  const movedCount = toTrash.filter(message => processedIds.has(message.id)).length;
  const removedCount = processed - movedCount;
  const summary = [
    movedCount ? (movedCount === 1 ? 'Mail déplacé dans la Corbeille.' : `${movedCount} mails déplacés dans la Corbeille.`) : '',
    removedCount ? `${removedCount} mail${removedCount > 1 ? 's supprimés' : ' supprimé'}.` : '',
    ignored ? `${ignored} déjà dans la Corbeille.` : ''
  ].filter(Boolean).join(' ');
  statusLine.textContent = [summary, errors[0]].filter(Boolean).join(' ') || 'Aucun mail déplacé.';
  if (undoCount && undoDeadline > Date.now()) showTrashUndo(undoTokens, undoCount, undoDeadline - Date.now());
}

function renderBulkTargets() {
  bulkTarget.replaceChildren();
  const serverGroup = document.createElement('optgroup');
  serverGroup.label = 'Déplacer sur le serveur';
  for (const folder of folders.filter((item) => item.selectable !== false && item.path !== selectedFolder)) {
    const option = document.createElement('option');
    option.value = `server:${folder.path}`;
    option.textContent = folder.name || folder.path;
    serverGroup.append(option);
  }
  const localGroup = document.createElement('optgroup');
  localGroup.label = 'Copier dans les dossiers locaux';
  for (const folder of localFolders) {
    const option = document.createElement('option');
    option.value = `local:${folder.id}`;
    option.textContent = folder.name;
    localGroup.append(option);
  }
  if (serverGroup.children.length) bulkTarget.append(serverGroup);
  if (localGroup.children.length) bulkTarget.append(localGroup);
}

function visibleMessageIds() {
  return Array.from(messageList.querySelectorAll('.message-row'), row => row.dataset.id);
}

function updateVisibleSelectionButton(ids = visibleMessageIds()) {
  const allSelected = ids.length > 0 && ids.every(id => selectedMessageIds.has(id));
  const action = allSelected ? 'Désélectionner' : 'Sélectionner';
  selectVisibleButton.disabled = ids.length === 0;
  selectVisibleButton.textContent = `${action} les mails affichés (${ids.length})`;
}

function updateBulkActions() {
  const count = selectedMessageIds.size;
  bulkActions.hidden = count === 0;
  bulkCount.textContent = `${count} sélectionné${count > 1 ? 's' : ''}`;
  updateVisibleSelectionButton();
  renderBulkTargets();
  updateSteelMailCommands();
}

function clearMessageSelection() {
  selectedMessageIds.clear();
  updateBulkActions();
  renderMessages(searchInput.value);
}

async function refreshCurrentMessageList() {
  const generation = searchGeneration;
  let latest;
  if (advancedSearchActive && advancedSearchCriteria) latest = await window.gestionMail.searchMessages(advancedSearchCriteria);
  else if (searchScope.value === 'global' && searchInput.value.trim()) latest = await window.gestionMail.searchMessages(searchInput.value.trim());
  else latest = await window.gestionMail.listMessages(viewingLocal ? '__local__' : selectedAccountId, selectedFolder, showAllFolderMessages);
  if (generation !== searchGeneration) return;
  messages = latest;
  renderMessages(searchInput.value);
}

function renderMessages(filter = '') {
  updateFolderActions();
  applySteelPaneHeight(steelPaneHeights.messages);
  const query = searchScope.value === 'folder' ? filter.trim().toLocaleLowerCase('fr') : '';
  const unreadOnly = unreadFilter.getAttribute('aria-pressed') === 'true';
  const searching = Boolean(searchInput.value.trim()) || advancedSearchActive;
  searchInput.placeholder = searchScope.value === 'global' ? 'Rechercher dans tous les dossiers' : 'Rechercher dans ce dossier';
  clearMessageSearch.hidden = !searching;
  let visible = query
    ? messages.filter((message) => `${message.sender} ${message.subject} ${message.preview}`.toLocaleLowerCase('fr').includes(query))
    : messages;
  if (unreadOnly) visible = visible.filter(message => !message.isRead);
  document.querySelector('#steel-message-count').textContent = `${visible.length} mail${visible.length > 1 ? 's' : ''}`;
  if (currentSettings.groupConversations !== false) {
    const conversations = new Map();
    for (const message of visible) {
      const key = message.conversationKey || String(message.subject || '(sans objet)').replace(/^\s*((re|réf|ref|fw|fwd|tr)\s*:\s*)+/i, '').trim().toLocaleLowerCase('fr');
      const existing = conversations.get(key);
      if (existing) existing.push(message);
      else conversations.set(key, [message]);
    }
    visible = [...conversations.entries()].flatMap(([key, conversation]) => {
      if (conversation.length === 1) return conversation;
      if (expandedConversationKeys.has(key)) return conversation.map((message, index) => ({ ...message, conversationKey: key, conversationGroupCount: index === 0 ? conversation.length : 0, conversationExpanded: true, conversationCount: index === 0 ? conversation.length : 0 }));
      const attachmentCount = conversation.reduce((count, item) => count + (item.attachmentCount || 0), 0);
      return [{ ...conversation[0], attachmentCount, conversationKey: key, conversationGroupCount: conversation.length, conversationCount: conversation.length }];
    });
  }
  messageList.replaceChildren();
  updateVisibleSelectionButton(visible.map(message => message.id));
  if (!visible.length) {
    const empty = document.createElement('div');
    empty.className = 'list-empty';
    empty.textContent = searching ? 'Aucun mail ne correspond à la recherche.'
      : unreadOnly ? 'Aucun mail non lu.'
      : viewingLocal || lastFolderSync() ? 'Ce dossier est vide.' : 'Aucun mail chargé. Actualisez ce dossier.';
    if (searching || unreadOnly) {
      const clear = document.createElement('button');
      clear.className = 'secondary';
      clear.type = 'button';
      clear.textContent = 'Effacer les filtres';
      clear.addEventListener('click', () => {
        unreadFilter.setAttribute('aria-pressed', 'false');
        clearMessageSearch.click();
      });
      empty.append(document.createElement('br'), clear);
    }
    messageList.append(empty);
    return;
  }

  for (const message of visible) {
    const wrapper = document.createElement('div');
    wrapper.className = `message-select-row${selectedMessageIds.has(message.id) ? ' selected' : ''}`;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = selectedMessageIds.has(message.id);
    checkbox.setAttribute('aria-label', `Sélectionner ${message.subject || '(Sans objet)'}`);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selectedMessageIds.add(message.id);
      else selectedMessageIds.delete(message.id);
      wrapper.classList.toggle('selected', checkbox.checked);
      updateBulkActions();
    });
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `message-row${message.isRead ? '' : ' unread'}`;
    row.dataset.id = message.id;
    row.draggable = true;
    row.addEventListener('dragstart', (event) => {
      const draggedIds = selectedMessageIds.has(message.id)
        ? [...selectedMessageIds]
        : [message.id];
      event.dataTransfer.effectAllowed = viewingLocal && !activeAccountUsesImap() ? 'copy' : 'copyMove';
      event.dataTransfer.setData('application/x-gestionmail-message', message.id);
      event.dataTransfer.setData('application/x-monmail-message-ids', JSON.stringify(draggedIds));
      event.dataTransfer.setData('text/plain', message.subject || '(Sans objet)');
      row.classList.add('dragging');
    });
    row.addEventListener('dragend', () => row.classList.remove('dragging'));

    const meta = document.createElement('div');
    meta.className = 'message-meta';
    const sender = document.createElement('span');
    sender.className = 'message-sender';
    sender.textContent = message.sender || '(Expéditeur inconnu)';
    const date = document.createElement('span');
    date.className = 'message-date';
    date.textContent = formatDate(message.receivedAt);
    meta.append(sender, date);

    const subject = document.createElement('div');
    subject.className = 'message-subject';
    subject.textContent = `${message.subject || '(Sans objet)'}${message.conversationCount > 1 ? `  ·  ${message.conversationCount} messages` : ''}`;
    const preview = document.createElement('div');
    preview.className = 'message-preview';
    preview.textContent = message.preview || '';
    const messageLine = document.createElement('div');
    messageLine.className = 'message-line';
    messageLine.append(subject, preview);
    if (message.attachmentCount > 0) {
      const indicator = document.createElement('span');
      indicator.className = 'message-attachment-indicator';
      indicator.textContent = '📎\uFE0E';
      indicator.title = message.attachmentCount === 1 ? '1 pièce jointe' : `${message.attachmentCount} pièces jointes`;
      indicator.setAttribute('role', 'img');
      indicator.setAttribute('aria-label', indicator.title);
      messageLine.append(indicator);
    }
    row.append(meta, messageLine);
    row.addEventListener('click', () => openMessage(message.id, row));
    row.addEventListener('dblclick', async () => {
      try {
        await window.gestionMail.openMessageWindow(message.id);
      } catch (error) {
        statusLine.textContent = `Impossible d’ouvrir le message seul : ${readableError(error)}`;
      }
    });
    row.addEventListener('contextmenu', (event) => showMessageContextMenu(event, message, row));
    const controls = document.createElement('div');
    controls.className = 'message-select-controls';
    controls.append(checkbox);
    if (message.conversationGroupCount > 1) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'conversation-toggle';
      toggle.textContent = message.conversationExpanded ? '▾' : '▸';
      toggle.title = message.conversationExpanded ? 'Replier la conversation' : `Afficher les ${message.conversationGroupCount} messages`;
      toggle.addEventListener('click', (event) => {
        event.stopPropagation();
        if (expandedConversationKeys.has(message.conversationKey)) expandedConversationKeys.delete(message.conversationKey);
        else expandedConversationKeys.add(message.conversationKey);
        renderMessages(filter);
      });
      controls.append(toggle);
    }
    wrapper.append(controls, row);
    messageList.append(wrapper);
  }
}

function resetMessageContent(text = 'Sélectionnez un message pour le lire.') {
  openedMessageId = null;
  mailView.classList.remove('reading-message');
  updateSteelMailCommands();
  messageContent.replaceChildren();
  const placeholder = document.createElement('div');
  placeholder.className = 'message-placeholder';
  placeholder.textContent = text;
  messageContent.append(placeholder);
}

function specialFolder(...uses) {
  const expected = uses.map((value) => value.toLocaleLowerCase('en'));
  return folders.find((folder) => expected.includes(String(folder.specialUse || '').toLocaleLowerCase('en')));
}

async function moveDisplayedMessage(message, destination, label, needsConfirmation = false) {
  if (!destination) return;
  if (needsConfirmation && !window.confirm(`Placer « ${message.subject || '(Sans objet)'} » dans la corbeille ?`)) return;
  statusLine.textContent = `${label} en cours…`;
  try {
    await window.gestionMail.moveMessage(message.id, destination);
    messages = messages.filter((item) => item.id !== message.id);
    renderMessages(searchInput.value);
    resetMessageContent('Le message a été déplacé.');
    statusLine.textContent = `Message ${label.toLocaleLowerCase('fr')}.`;
  } catch (error) {
    statusLine.textContent = `Échec : ${readableError(error)}`;
  }
}

function chooseServerDestination(message, actionLabel) {
  const available = folders.filter((folder) => folder.selectable !== false && folder.path !== message.folder);
  if (!available.length) throw new Error('Aucun autre dossier serveur disponible.');
  const choices = available.map((folder, index) => `${index + 1}. ${folder.name || folder.path}`).join('\n');
  const answer = window.prompt(`${actionLabel} : indiquez le numéro du dossier.\n\n${choices}`);
  if (answer === null) return null;
  const index = Number(answer) - 1;
  if (!Number.isInteger(index) || !available[index]) throw new Error('Numéro de dossier invalide.');
  return available[index];
}

async function copyDisplayedRemoteMessage(message) {
  const destination = chooseServerDestination(message, 'Copier le message sur le serveur');
  if (!destination) return;
  statusLine.textContent = `Copie vers « ${destination.name || destination.path} » en cours…`;
  await window.gestionMail.copyRemoteMessage(message.id, destination.path);
  statusLine.textContent = `Message copié sur le serveur dans « ${destination.name || destination.path} ».`;
}

async function moveDisplayedRemoteMessage(message) {
  const destination = chooseServerDestination(message, 'Déplacer le message sur le serveur');
  if (!destination) return;
  await moveDisplayedMessage(message, destination.path, `Déplacé vers « ${destination.name || destination.path} »`);
}

async function deleteDisplayedRemoteMessage(message) {
  if (!window.confirm(`Supprimer définitivement « ${message.subject || '(Sans objet)'} » de la boîte mail d’origine ?\n\nLe message sera supprimé du serveur et disparaîtra également des autres appareils.`)) return;
  statusLine.textContent = 'Suppression définitive sur le serveur…';
  await window.gestionMail.deleteRemoteMessage(message.id);
  messages = messages.filter((item) => item.id !== message.id);
  selectedMessageIds.delete(message.id);
  updateBulkActions();
  renderMessages(searchInput.value);
  resetMessageContent('Le message a été supprimé de la boîte mail d’origine.');
  statusLine.textContent = 'Message supprimé définitivement du serveur.';
}

function showMessageContextMenu(event, message, row) {
  const isLocalMessage = message.accountId === '__local__';
  const messageAccount = accounts.find((account) => account.id === message.accountId);
  const canEditServer = !isLocalMessage && messageAccount?.protocol !== 'pop3';
  const archiveFolder = folders.find((folder) => /archive/i.test(folder.specialUse || '') || /archive/i.test(folder.name || ''));
  const trashFolder = toolbarFolder('trash');
  showContextMenu(event, [
    { label: 'Ouvrir le message', action: () => openMessage(message.id, row) },
    { label: 'Ouvrir dans une nouvelle fenêtre', action: () => window.gestionMail.openMessageWindow(message.id) },
    { label: message.isRead ? 'Marquer comme non lu' : 'Marquer comme lu', action: async () => {
      await window.gestionMail.setMessageRead(message.id, !message.isRead);
      message.isRead = message.isRead ? 0 : 1;
      renderMessages(searchInput.value);
    } },
    {
      label: selectedMessageIds.has(message.id) ? 'Retirer de la sélection' : 'Ajouter à la sélection',
      action: () => {
        if (selectedMessageIds.has(message.id)) selectedMessageIds.delete(message.id);
        else selectedMessageIds.add(message.id);
        updateBulkActions();
        renderMessages(searchInput.value);
      }
    },
    { separator: true },
    { label: 'Conserver une copie en local…', hidden: isLocalMessage, action: () => openCopyLocalDialog(message) },
    { label: 'Copier vers un dossier du serveur…', hidden: isLocalMessage, disabled: !canEditServer, action: () => copyDisplayedRemoteMessage(message) },
    { label: 'Déplacer vers un dossier du serveur…', hidden: isLocalMessage, disabled: !canEditServer, action: () => moveDisplayedRemoteMessage(message) },
    { label: 'Archiver', hidden: isLocalMessage, disabled: !archiveFolder || archiveFolder.path === selectedFolder, action: () => moveDisplayedMessage(message, archiveFolder?.path, 'Archivé') },
    { label: 'Placer dans la corbeille', hidden: isLocalMessage, disabled: !trashFolder || trashFolder.path === message.folder, danger: true, action: () => moveMessagesToTrash([message.id]) },
    { label: 'Supprimer définitivement du serveur…', hidden: isLocalMessage, disabled: !canEditServer, danger: true, action: () => deleteDisplayedRemoteMessage(message) },
    {
      label: 'Ouvrir son dossier Windows',
      hidden: !isLocalMessage,
      action: () => window.gestionMail.openLocalFolder(Number(String(message.folder).replace('local:', '')))
    },
    {
      label: 'Supprimer la copie locale…',
      hidden: !isLocalMessage,
      danger: true,
      action: async () => {
        if (!window.confirm(`Supprimer définitivement « ${message.subject || '(Sans objet)'} » de ce dossier local ?`)) return;
        await window.gestionMail.deleteLocalMessage(message.id);
        messages = messages.filter((item) => item.id !== message.id);
        selectedMessageIds.delete(message.id);
        updateBulkActions();
        renderMessages(searchInput.value);
        resetMessageContent('La copie locale a été supprimée.');
      }
    }
  ]);
}

async function selectAccount(accountId) {
  selectedAccountId = accountId;
  selectedFolder = localStorage.getItem(lastFolderStorageKey(accountId)) || 'INBOX';
  viewingLocal = false;
  localStorage.setItem(lastAccountStorageKey, accountId);
  renderAccounts();
  await loadTodos();
  welcome.hidden = true;
  mailView.hidden = false;
  syncButton.disabled = false;
  composeButton.disabled = false;
  searchInput.disabled = false;
  const account = accounts.find((item) => item.id === accountId);
  try {
    const cached = JSON.parse(localStorage.getItem(folderCacheStorageKey(accountId)) || '[]');
    folders = Array.isArray(cached) && cached.length ? cached : [{ path: 'INBOX', name: 'Boîte de réception', selectable: true }];
  } catch { folders = [{ path: 'INBOX', name: 'Boîte de réception', selectable: true }]; }
  if (!folders.some((folder) => folder.path === selectedFolder && folder.selectable !== false) && folders.length) {
    selectedFolder = folders.find((folder) => folder.selectable !== false)?.path || 'INBOX';
  }
  renderFolders();
  await loadLocalFolders();
  await selectFolder(selectedFolder, false);
  statusLine.textContent = `Messages locaux affichés — actualisation différée des dossiers de ${account?.email || ''}…`;
  setTimeout(async () => {
    try {
      const remoteFolders = await window.gestionMail.listFolders(accountId);
      seedReferenceFolderColors(accountId, remoteFolders);
      localStorage.setItem(folderCacheStorageKey(accountId), JSON.stringify(remoteFolders));
      if (selectedAccountId !== accountId || viewingLocal) return;
      folders = remoteFolders;
      if (!folders.some((folder) => folder.path === selectedFolder && folder.selectable !== false)) selectedFolder = folders.find((folder) => folder.selectable !== false)?.path || 'INBOX';
      renderFolders();
      statusLine.textContent = `${messages.length} message${messages.length > 1 ? 's' : ''} localement — dossiers serveur actualisés.`;
    } catch (error) {
      if (selectedAccountId === accountId && !viewingLocal) statusLine.textContent = `Messages locaux disponibles — connexion aux dossiers différée : ${readableError(error)}`;
    }
  }, 50);
}

function configureAutoSync() {
  if (autoSyncTimer) clearInterval(autoSyncTimer);
  autoSyncTimer = null;
  const minutes = Number(autoSyncSelect.value);
  localStorage.setItem('gestionmail.autoSyncMinutes', String(minutes));
  if (minutes > 0) {
    autoSyncTimer = setInterval(() => synchroniseCurrentFolder(true), minutes * 60 * 1000);
  }
}

let activeSettingsTab = 'accounts';
const transferDialog = document.querySelector('#transfer-dialog');
const transferStatus = document.querySelector('#transfer-status');
const transferSides = [...transferDialog.querySelectorAll('.transfer-side')].map(element => ({
  element, account: element.querySelector('.transfer-account'), folder: element.querySelector('.transfer-folder'),
  list: element.querySelector('.transfer-list'), selected: new Set(), messages: [], generation: 0
}));
let transferBusy = false;
window.gestionMail.onTransferProgress(({ transferred, total }) => {
  const text = `Transfert : ${transferred} / ${total} messages`;
  if (transferDialog.open) transferStatus.textContent = text;
  else statusLine.textContent = text;
});
function transferDestination(side) {
  return { accountId: side.account.value.startsWith('local:') ? '__local__' : side.account.value, folder: side.folder.value };
}
async function loadTransferMessages(side, sync = false) {
  const generation = ++side.generation;
  const destination = transferDestination(side);
  side.selected.clear();
  side.messages = [];
  side.list.replaceChildren();
  if (!destination.folder) return;
  if (sync && destination.accountId !== '__local__') await window.gestionMail.syncMessages(destination.accountId, destination.folder);
  const loaded = await window.gestionMail.listMessages(destination.accountId, destination.folder, true);
  if (generation !== side.generation) return;
  side.messages = loaded;
  for (const message of loaded) {
    const row = document.createElement('label');
    row.className = 'transfer-row';
    row.draggable = true;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.addEventListener('change', () => checkbox.checked ? side.selected.add(message.id) : side.selected.delete(message.id));
    const subject = document.createElement('span');
    subject.textContent = message.subject || '(Sans objet)';
    subject.title = `${message.sender || ''} — ${subject.textContent}`;
    const sender = document.createElement('small');
    sender.textContent = message.sender || '';
    row.append(checkbox, subject, sender);
    row.addEventListener('dblclick', () => window.gestionMail.openMessageWindow(message.id));
    row.addEventListener('dragstart', event => {
      event.dataTransfer.effectAllowed = 'copyMove';
      event.dataTransfer.setData('application/x-monmail-transfer', JSON.stringify({
        source: transferSides.indexOf(side), ids: side.selected.has(message.id) ? [...side.selected] : [message.id]
      }));
    });
    side.list.append(row);
  }
}
async function loadTransferFolders(side, preferred = '') {
  const generation = ++side.generation;
  const accountId = side.account.value;
  side.folder.replaceChildren();
  side.list.replaceChildren();
  let items;
  if (accountId.startsWith('local:')) {
    items = (await window.gestionMail.listLocalFolders(accountId.slice(6))).map(folder => ({ path: `local:${folder.id}`, name: folder.name }));
  } else items = (await window.gestionMail.listFolders(accountId)).filter(folder => folder.selectable !== false);
  if (generation !== side.generation) return;
  for (const folder of items) side.folder.add(new Option(folder.path.startsWith('local:') ? folder.name : folder.path, folder.path));
  if (items.some(folder => folder.path === preferred)) side.folder.value = preferred;
  await loadTransferMessages(side);
}
async function runTransfer(source, target, ids, move) {
  if (transferBusy || !ids.length || !target.folder.value) return;
  transferBusy = true;
  for (const control of transferDialog.querySelectorAll('button, select')) control.disabled = true;
  transferStatus.textContent = 'Transfert en cours…';
  try {
    const result = await window.gestionMail.transferMessages(ids, transferDestination(target), move);
    if (result.canceled) { transferStatus.textContent = 'Transfert annulé.'; return; }
    const summary = `${result.transferred} message(s) transféré(s)${result.copiedOnly ? ' — ' + result.copiedOnly + ' copié(s), source conservée' : ''}${result.error ? ' — ' + result.error : ''}.`;
    try { await Promise.all([loadTransferMessages(source), loadTransferMessages(target, true)]); await refreshCurrentMessageList(); }
    catch (error) { transferStatus.textContent = `${summary} Actualisation : ${readableError(error)}`; return; }
    transferStatus.textContent = summary;
  } catch (error) { transferStatus.textContent = readableError(error); }
  finally {
    transferBusy = false;
    for (const control of transferDialog.querySelectorAll('button, select')) control.disabled = false;
  }
}
for (const [index, side] of transferSides.entries()) {
  const other = transferSides[1 - index];
  const report = error => { transferStatus.textContent = readableError(error); };
  side.account.addEventListener('change', () => loadTransferFolders(side).catch(report));
  side.folder.addEventListener('change', () => loadTransferMessages(side).catch(report));
  side.element.querySelector('.transfer-refresh').addEventListener('click', () => loadTransferMessages(side, true).catch(report));
  side.element.querySelector('.transfer-all').addEventListener('click', () => {
    side.selected = new Set(side.messages.map(message => message.id));
    for (const input of side.list.querySelectorAll('input')) input.checked = true;
  });
  side.element.querySelector('.transfer-copy').addEventListener('click', () => runTransfer(side, other, [...side.selected], false));
  side.element.querySelector('.transfer-move').addEventListener('click', () => runTransfer(side, other, [...side.selected], true));
  side.list.addEventListener('dragover', event => {
    if (!Array.from(event.dataTransfer.types).includes('application/x-monmail-transfer')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = event.shiftKey ? 'move' : 'copy';
    side.list.classList.add('drag-over');
  });
  side.list.addEventListener('dragleave', () => side.list.classList.remove('drag-over'));
  side.list.addEventListener('drop', event => {
    event.preventDefault();
    side.list.classList.remove('drag-over');
    try {
      const { source, ids } = JSON.parse(event.dataTransfer.getData('application/x-monmail-transfer'));
      if (source !== index && transferSides[source]) runTransfer(transferSides[source], side, ids, event.shiftKey);
    } catch (error) { report(error); }
  });
}
document.querySelector('#open-transfer').addEventListener('click', async () => {
  if (!accounts.length) return;
  for (const side of transferSides) {
    side.account.replaceChildren();
    for (const account of accounts) {
      side.account.add(new Option(account.name || account.email, account.id));
      side.account.add(new Option(`Local — ${account.name || account.email}`, `local:${account.id}`));
    }
  }
  transferSides[0].account.value = viewingLocal ? `local:${selectedAccountId}` : selectedAccountId;
  transferSides[1].account.value = accounts.find(account => account.id !== selectedAccountId)?.id || selectedAccountId;
  transferStatus.textContent = '';
  transferDialog.showModal();
  try { await Promise.all([loadTransferFolders(transferSides[0], selectedFolder), loadTransferFolders(transferSides[1], 'INBOX')]); }
  catch (error) { transferStatus.textContent = readableError(error); }
});
document.querySelector('#close-transfer').addEventListener('click', () => transferDialog.close());
transferDialog.addEventListener('cancel', event => { if (transferBusy) event.preventDefault(); });

function activateSettingsTab(name, focus = false) {
  const tabs = [...settingsForm.querySelectorAll('[data-settings-tab]')];
  const selected = tabs.find((tab) => tab.dataset.settingsTab === name) || tabs[0];
  activeSettingsTab = selected.dataset.settingsTab;
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
  settingsForm.querySelector('.settings-fields').scrollTop = 0;
  if (focus) selected.focus();
}

async function openSettingsDialog(tab = activeSettingsTab) {
  try {
    const [settings, appVersion, adminState] = await Promise.all([
      window.gestionMail.getSettings(),
      window.gestionMail.getAppVersion(),
      window.gestionMail.ideasAdminState()
    ]);
    applyIdeasAdminState(adminState);
    currentSettings = settings;
    document.querySelector('#app-version').textContent = `Monmail — version ${appVersion}`;
    renderAccounts();
    settingsForm.elements.autoSyncMinutes.value = String(currentSettings.autoSyncMinutes);
    settingsForm.elements.fontSize.value = String(currentSettings.fontSize);
    settingsForm.elements.interfaceSkin.value = currentSettings.interfaceSkin || 'classic';
    settingsForm.elements.interfaceLayout.value = currentSettings.interfaceLayout || 'standard';
    settingsForm.elements.interfaceColor.value = currentSettings.interfaceColor || '#6ee7d2';
    settingsForm.elements.cornerRadius.value = String(currentSettings.cornerRadius ?? 9);
    settingsForm.elements.backgroundDim.value = String(currentSettings.backgroundDim ?? 20);
    document.querySelector('#corner-radius-value').value = `${currentSettings.cornerRadius ?? 9} px`;
    document.querySelector('#background-dim-value').value = `${currentSettings.backgroundDim ?? 20} %`;
    pendingBackgroundImage = currentSettings.backgroundImage || '';
    pendingBackgroundImageUrl = currentSettings.backgroundImageUrl || '';
    document.querySelector('#background-image-name').textContent = pendingBackgroundImage || 'Aucune image personnelle';
    document.querySelector('#remove-background-image').disabled = !pendingBackgroundImage;
    settingsForm.elements.notificationsEnabled.checked = Boolean(currentSettings.notificationsEnabled);
    settingsForm.elements.minimizeToTray.checked = Boolean(currentSettings.minimizeToTray);
    settingsForm.elements.groupConversations.checked = currentSettings.groupConversations !== false;
    settingsForm.elements.loadRemoteImages.checked = currentSettings.loadRemoteImages !== false;
    settingsForm.elements.grammarEndpoint.value = currentSettings.grammarEndpoint || '';
    settingsForm.elements.translationEndpoint.value = currentSettings.translationEndpoint || '';
    document.querySelector('#translation-api-key').value = '';
    document.querySelector('#remove-translation-key').checked = false;
    const configuredShortcuts = new Set(Array.isArray(currentSettings.toolbarShortcuts) ? currentSettings.toolbarShortcuts : ['inbox', 'compose', 'sent']);
    for (const input of settingsForm.querySelectorAll('input[name="toolbarShortcuts"]')) input.checked = configuredShortcuts.has(input.value);
    settingsForm.elements.autoUpdateEnabled.checked = currentSettings.autoUpdateEnabled !== false;
    const metrics = await window.gestionMail.getStartupPerformance();
    document.querySelector('#startup-performance').textContent = metrics.windowReadyMs === null
      ? 'Mesure du démarrage en cours…'
      : `Démarrage de la fenêtre : ${metrics.windowReadyMs} ms — dernière analyse locale : ${metrics.localScanMs ?? 'en attente'} ms (${metrics.localScanFiles || 0} nouveau(x) fichier(s)).`;
    settingsError.textContent = '';
    activateSettingsTab(typeof tab === 'string' ? tab : activeSettingsTab);
    settingsDialog.showModal();
  } catch (error) {
    statusLine.textContent = `Impossible d’ouvrir les paramètres : ${readableError(error)}`;
  }
}

function folderSyncKey(account = selectedAccountId, folder = selectedFolder) {
  return `gestionmail.lastSync.${account}.${encodeURIComponent(folder)}`;
}

function lastFolderSync() {
  if (viewingLocal) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(folderSyncKey()));
    return Number.isFinite(saved?.at) ? saved : null;
  } catch {
    return null;
  }
}

function updateSyncState() {
  const busy = !viewingLocal && syncingFolderKey === folderSyncKey();
  const last = lastFolderSync();
  syncState.textContent = busy ? 'Actualisation en cours…' : last
    ? `Actualisé le ${new Date(last.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}` : '';
  syncState.classList.toggle('syncing', busy);
}

async function synchroniseCurrentFolder(automatic = false) {
  if (!selectedAccountId || viewingLocal || syncInProgress || trashInProgress || fullFolderLoading) return;
  syncInProgress = true;
  updateFolderActions();
  const syncingAccountId = selectedAccountId;
  const syncingFolder = selectedFolder;
  syncingFolderKey = folderSyncKey(syncingAccountId, syncingFolder);
  updateSyncState();
  syncButton.disabled = true;
  syncButton.textContent = '◌';
  syncButton.title = 'Synchronisation en cours…';
  if (!automatic) statusLine.textContent = 'Connexion au serveur entrant…';
  const previousIds = new Set(messages.map((message) => message.id));
  try {
    const result = await window.gestionMail.syncMessages(syncingAccountId, syncingFolder);
    localStorage.setItem(syncingFolderKey, JSON.stringify({ at: Date.now(), total: result.total }));
    if (selectedAccountId !== syncingAccountId || selectedFolder !== syncingFolder) return;
    if (advancedSearchActive || (searchScope.value === 'global' && searchInput.value.trim())) return;
    messages = showAllFolderMessages ? await window.gestionMail.listMessages(syncingAccountId, syncingFolder, true) : result.messages;
    if (selectedAccountId !== syncingAccountId || selectedFolder !== syncingFolder) return;
    renderMessages(searchInput.value);
    const newMessages = messages.filter((message) => !previousIds.has(message.id));
    if (automatic && currentSettings.notificationsEnabled && newMessages.length) {
      const first = newMessages[0];
      const body = newMessages.length === 1
        ? `${first.sender || 'Expéditeur inconnu'} — ${first.subject || '(Sans objet)'}`
        : `${newMessages.length} nouveaux messages dans ${syncingFolder}`;
      await window.gestionMail.showNotification('Nouveau message', body);
    }
    statusLine.textContent = `${result.imported} message${result.imported > 1 ? 's' : ''} vérifié${result.imported > 1 ? 's' : ''} — ${result.total} sur le serveur${result.removed ? ` — ${result.removed} ancien${result.removed > 1 ? 's' : ''} retiré${result.removed > 1 ? 's' : ''} du cache` : ''}${result.sorted ? ` — ${result.sorted} trié${result.sorted > 1 ? 's' : ''} automatiquement` : ''}${automatic ? ' — actualisation automatique' : ''}`;
  } catch (error) {
    statusLine.textContent = `Échec${automatic ? ' de l’actualisation automatique' : ''} : ${readableError(error)}`;
  } finally {
    syncInProgress = false;
    syncingFolderKey = '';
    updateFolderActions();
    syncButton.disabled = !selectedAccountId || viewingLocal;
    syncButton.textContent = '↻';
    syncButton.title = 'Actualiser';
  }
}

async function selectFolder(folderPath, updateStatus = true) {
  resetMessageSearch();
  showAllFolderMessages = false;
  selectedMessageIds.clear();
  updateBulkActions();
  viewingLocal = false;
  selectedFolder = folderPath;
  if (selectedAccountId) {
    localStorage.setItem(lastAccountStorageKey, selectedAccountId);
    localStorage.setItem(lastFolderStorageKey(selectedAccountId), selectedFolder);
  }
  renderFolders();
  renderLocalFolders();
  syncButton.disabled = false;
  const accountId = selectedAccountId;
  const currentMessages = await window.gestionMail.listMessages(accountId, folderPath);
  if (selectedAccountId !== accountId || selectedFolder !== folderPath || viewingLocal) return;
  if (advancedSearchActive || (searchScope.value === 'global' && searchInput.value.trim())) return;
  messages = currentMessages;
  renderMessages(searchInput.value);
  resetMessageContent();
  updateMailboxNavigation();
  if (updateStatus) {
    const account = accounts.find((item) => item.id === selectedAccountId);
    statusLine.textContent = `${account?.email || ''} — ${selectedFolder} — ${messages.length} message${messages.length > 1 ? 's' : ''} en local`;
  }
}

async function loadLocalFolders() {
  const accountId = selectedAccountId;
  if (!accountId) {
    localFolders = [];
    renderLocalFolders();
    return;
  }
  const foldersForAccount = await window.gestionMail.listLocalFolders(accountId);
  if (selectedAccountId !== accountId) return;
  localFolders = foldersForAccount;
  renderLocalFolders();
}

async function selectLocalFolder(folder) {
  resetMessageSearch();
  showAllFolderMessages = false;
  selectedMessageIds.clear();
  updateBulkActions();
  viewingLocal = true;
  selectedFolder = `local:${folder.id}`;
  renderFolders();
  renderLocalFolders();
  welcome.hidden = true;
  mailView.hidden = false;
  syncButton.disabled = true;
  searchInput.disabled = false;
  const accountId = selectedAccountId;
  const folderPath = selectedFolder;
  const currentMessages = await window.gestionMail.listMessages('__local__', folderPath);
  if (selectedAccountId !== accountId || selectedFolder !== folderPath || !viewingLocal) return;
  if (advancedSearchActive || (searchScope.value === 'global' && searchInput.value.trim())) return;
  messages = currentMessages;
  renderMessages(searchInput.value);
  resetMessageContent();
  updateMailboxNavigation();
  statusLine.textContent = `Dossier local — ${messages.length} message${messages.length > 1 ? 's' : ''}`;
}

function createLocalFolder(parentId = null) {
  if (!selectedAccountId) {
    statusLine.textContent = 'Sélectionnez un compte avant de créer un dossier local.';
    return Promise.resolve(null);
  }
  if (localFolderDialog.open) return Promise.resolve(null);
  localFolderParentId = parentId === null ? null : Number(parentId);
  localFolderForm.reset();
  localFolderError.textContent = '';
  const parent = localFolders.find((folder) => folder.id === localFolderParentId);
  localFolderDialog.querySelector('.dialog-heading p').textContent = parent
    ? `Le nouveau dossier sera créé dans « ${parent.name} » et restera disponible hors connexion.`
    : 'Le nouveau dossier sera créé à la racine du stockage local.';
  localFolderDialog.showModal();
  localFolderName.focus();
  return new Promise((resolve) => {
    localFolderResolver = resolve;
  });
}

async function deleteLocalFolder(folder) {
  const confirmed = window.confirm(
    `Supprimer le dossier local « ${folder.name} » et toutes les copies qu’il contient ?\n\nLes messages présents sur les serveurs ne seront pas touchés.`
  );
  if (!confirmed) return;
  try {
    await window.gestionMail.deleteLocalFolderTree(folder.id);
    if (viewingLocal && selectedFolder === `local:${folder.id}`) {
      viewingLocal = false;
      messages = [];
      renderMessages();
      resetMessageContent();
      mailView.hidden = true;
      welcome.hidden = false;
    }
    await loadLocalFolders();
    statusLine.textContent = 'Dossier local supprimé. Les messages du serveur sont inchangés.';
  } catch (error) {
    statusLine.textContent = `Échec : ${readableError(error)}`;
  }
}

async function openCopyLocalDialog(message) {
  if (!localFolders.length) {
    const created = await createLocalFolder();
    if (!created) return;
  }
  messageToCopy = message;
  copyLocalTarget.replaceChildren();
  for (const folder of localFolders) {
    const option = document.createElement('option');
    option.value = String(folder.id);
    option.textContent = folder.name;
    copyLocalTarget.append(option);
  }
  copyLocalError.textContent = '';
  copyLocalDialog.showModal();
}

async function copyMessageIntoLocalFolder(messageId, folder) {
  await window.gestionMail.copyMessageToLocal(messageId, folder.id);
  await loadLocalFolders();
  if (viewingLocal && selectedFolder === `local:${folder.id}`) {
    messages = await window.gestionMail.listMessages('__local__', selectedFolder, showAllFolderMessages);
    renderMessages(searchInput.value);
  }
  statusLine.textContent = `Message copié dans le dossier local « ${folder.name} » avec ses pièces jointes.`;
}

async function deleteDisplayedLocalMessage(message) {
  if (!window.confirm(`Supprimer définitivement la copie locale de « ${message.subject || '(Sans objet)'} » ?`)) return;
  try {
    await window.gestionMail.deleteLocalMessage(message.id);
    messages = messages.filter((item) => item.id !== message.id);
    renderMessages(searchInput.value);
    resetMessageContent('La copie locale a été supprimée.');
    await loadLocalFolders();
    statusLine.textContent = 'Copie locale supprimée. Le message du serveur est inchangé.';
  } catch (error) {
    statusLine.textContent = `Échec : ${readableError(error)}`;
  }
}

async function openMessage(messageId, row) {
  try {
    const message = await window.gestionMail.getMessage(messageId);
    openedMessageId = messageId;
    mailView.classList.add('reading-message');
    document.querySelectorAll('.message-row').forEach((item) => item.classList.remove('active'));
    row.classList.add('active');
    row.classList.remove('unread');
    messageContent.replaceChildren();
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'secondary reader-back';
    back.textContent = '← Retour aux mails';
    const listPosition = messageList.scrollTop;
    back.addEventListener('click', () => {
      mailView.classList.remove('reading-message');
      messageList.scrollTop = listPosition;
      row.focus({ preventScroll: true });
    });
    messageContent.append(back);
    const title = document.createElement('h2');
    title.textContent = message.subject || '(Sans objet)';
    const actions = document.createElement('div');
    actions.className = 'message-actions';
    const reply = document.createElement('button');
    reply.type = 'button';
    reply.className = 'secondary';
    reply.textContent = '↩ Répondre';
    reply.title = 'Répondre';
    reply.setAttribute('aria-label', 'Répondre');
    reply.disabled = !selectedAccountId;
    reply.addEventListener('click', () => openComposer({
      to: extractEmail(message.sender),
      subject: prefixedSubject('Re', message.subject),
      body: `\n\n--- Message d’origine ---\nDe : ${message.sender || ''}\nDate : ${message.receivedAt ? new Date(message.receivedAt).toLocaleString('fr-FR') : ''}\nObjet : ${message.subject || ''}\n\n${message.textBody || ''}`
    }));
    const replyAll = document.createElement('button');
    replyAll.type = 'button';
    replyAll.className = 'secondary';
    replyAll.textContent = '↩ Répondre à tous';
    replyAll.title = 'Répondre à tous';
    replyAll.disabled = !selectedAccountId;
    replyAll.addEventListener('click', async () => {
      try {
        const prefill = await window.gestionMail.prepareReplyAll(message.id, selectedAccountId);
        if (prefill.accountId !== selectedAccountId) await selectAccount(prefill.accountId);
        await openComposer(prefill);
      } catch (error) {
        statusLine.textContent = `Impossible de répondre à tous : ${readableError(error)}`;
      }
    });
    const forward = document.createElement('button');
    forward.type = 'button';
    forward.className = 'secondary';
    forward.textContent = '→ Transférer';
    forward.title = 'Transférer';
    forward.setAttribute('aria-label', 'Transférer');
    forward.disabled = !selectedAccountId;
    forward.addEventListener('click', () => openComposer({
      subject: prefixedSubject('Tr', message.subject),
      body: `\n\n--- Message transféré ---\nDe : ${message.sender || ''}\nÀ : ${message.recipients || ''}\nDate : ${message.receivedAt ? new Date(message.receivedAt).toLocaleString('fr-FR') : ''}\nObjet : ${message.subject || ''}\n\n${message.textBody || ''}`
    }));
    const markUnread = document.createElement('button');
    markUnread.type = 'button';
    markUnread.className = 'secondary icon-action';
    markUnread.textContent = '●';
    markUnread.title = 'Marquer comme non lu';
    markUnread.setAttribute('aria-label', 'Marquer comme non lu');
    markUnread.addEventListener('click', async () => {
      try {
        await window.gestionMail.setMessageRead(message.id, false);
        const localMessage = messages.find((item) => item.id === message.id);
        if (localMessage) localMessage.isRead = 0;
        renderMessages(searchInput.value);
        statusLine.textContent = 'Message marqué comme non lu.';
      } catch (error) {
        statusLine.textContent = `Échec : ${readableError(error)}`;
      }
    });
    actions.append(reply, forward);
    const more = document.createElement('details');
    more.className = 'reader-more';
    const moreLabel = document.createElement('summary');
    moreLabel.textContent = 'Plus';
    const moreActions = document.createElement('div');
    moreActions.className = 'reader-more-actions';
    markUnread.classList.remove('icon-action');
    markUnread.textContent = 'Marquer comme non lu';
    moreActions.append(replyAll, markUnread);
    more.append(moreLabel, moreActions);
    const selectedHeaderAddresses = new Map();
    const addSelectedContacts = document.createElement('button');
    addSelectedContacts.type = 'button';
    addSelectedContacts.className = 'secondary icon-action';
    addSelectedContacts.hidden = true;
    const createGroupFromMessage = document.createElement('button');
    createGroupFromMessage.type = 'button';
    createGroupFromMessage.className = 'secondary icon-action';
    createGroupFromMessage.hidden = true;
    const updateAddressActions = () => {
      const count = selectedHeaderAddresses.size;
      addSelectedContacts.hidden = count === 0;
      addSelectedContacts.textContent = `♙＋${count}`;
      addSelectedContacts.title = `Ajouter ${count} adresse${count > 1 ? 's' : ''} aux contacts`;
      addSelectedContacts.setAttribute('aria-label', addSelectedContacts.title);
      createGroupFromMessage.hidden = count < 2;
      createGroupFromMessage.textContent = `♟＋${count}`;
      createGroupFromMessage.title = `Créer un groupe avec ${count} adresse${count > 1 ? 's' : ''}`;
      createGroupFromMessage.setAttribute('aria-label', createGroupFromMessage.title);
    };
    addSelectedContacts.addEventListener('click', async () => {
      try {
        const selected = [...selectedHeaderAddresses.values()];
        addSelectedContacts.disabled = true;
        await ensureAddressesInContacts(selected);
        statusLine.textContent = `${selected.length} adresse${selected.length > 1 ? 's' : ''} ajoutée${selected.length > 1 ? 's' : ''} aux contacts.`;
      } catch (error) {
        statusLine.textContent = `Ajout impossible : ${readableError(error)}`;
      } finally {
        addSelectedContacts.disabled = false;
      }
    });
    createGroupFromMessage.addEventListener('click', async () => {
      try {
        createGroupFromMessage.disabled = true;
        const savedContacts = await ensureAddressesInContacts([...selectedHeaderAddresses.values()]);
        openContactGroupDialog(
          savedContacts.map((contact) => contact.id),
          `Groupe créé avec ${savedContacts.length} contacts.`
        );
      } catch (error) {
        statusLine.textContent = `Création du groupe impossible : ${readableError(error)}`;
      } finally {
        createGroupFromMessage.disabled = false;
      }
    });
    actions.append(addSelectedContacts, createGroupFromMessage);

    const selectedAccount = accounts.find((account) => account.id === selectedAccountId);
    if (viewingLocal) {
      const removeLocal = document.createElement('button');
      removeLocal.type = 'button';
      removeLocal.className = 'secondary danger-action icon-action';
      removeLocal.classList.remove('icon-action');
      removeLocal.textContent = 'Supprimer';
      removeLocal.title = 'Supprimer la copie locale';
      removeLocal.setAttribute('aria-label', 'Supprimer la copie locale');
      removeLocal.addEventListener('click', () => deleteDisplayedLocalMessage(message));
      actions.append(removeLocal);
    } else {
      const copyLocal = document.createElement('button');
      copyLocal.type = 'button';
      copyLocal.className = 'secondary icon-action';
      copyLocal.textContent = '↓';
      copyLocal.title = 'Conserver en local';
      copyLocal.setAttribute('aria-label', 'Conserver en local');
      copyLocal.addEventListener('click', () => openCopyLocalDialog(message));
      copyLocal.classList.remove('icon-action');
      copyLocal.textContent = 'Conserver sur cet ordinateur';
      moreActions.append(copyLocal);
    }
    if (!viewingLocal && selectedAccount?.protocol === 'imap') {
      const archiveFolder = specialFolder('\\Archive', '\\All');
      const trashFolder = toolbarFolder('trash');
      const archive = document.createElement('button');
      archive.type = 'button';
      archive.className = 'secondary icon-action';
      archive.classList.remove('icon-action');
      archive.textContent = 'Archiver';
      archive.disabled = !archiveFolder || archiveFolder.path === selectedFolder;
      archive.title = archiveFolder ? `Déplacer vers ${archiveFolder.name}` : 'Aucun dossier d’archives détecté';
      archive.setAttribute('aria-label', archive.title);
      archive.addEventListener('click', () => moveDisplayedMessage(message, archiveFolder?.path, 'Archivé'));
      const trash = document.createElement('button');
      trash.type = 'button';
      trash.className = 'secondary danger-action icon-action';
      trash.classList.remove('icon-action');
      trash.textContent = 'Supprimer';
      trash.disabled = !trashFolder || message.accountId !== selectedAccountId;
      trash.title = trashFolder ? `Déplacer vers ${trashFolder.name}` : 'Aucun dossier de corbeille détecté';
      trash.setAttribute('aria-label', trash.title);
      trash.addEventListener('click', () => moveMessagesToTrash([message.id]).catch(error => { statusLine.textContent = readableError(error); }));
      moreActions.append(archive);
      actions.append(trash);
    }
    const headers = document.createElement('div');
    headers.className = 'message-headers';
    const sender = createAddressLine('De', message.sender, selectedHeaderAddresses, updateAddressActions);
    const recipients = createAddressLine('À', message.recipients, selectedHeaderAddresses, updateAddressActions);
    const date = document.createElement('div');
    date.className = 'message-date-line';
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
    messageContent.append(title, actions, headers, body);
    moreActions.append(translationButton(message.textBody || body.innerText), calendarMessageButton(message));
    actions.append(more);
    updateSteelMailCommands();
    const remoteImages = body.querySelectorAll('img[data-remote-src]');
    if (remoteImages.length) {
      const showRemoteImages = document.createElement('button');
      showRemoteImages.type = 'button';
      showRemoteImages.className = 'secondary';
      showRemoteImages.textContent = `▧ Afficher les images distantes (${remoteImages.length})`;
      showRemoteImages.title = 'Charge les images depuis Internet ; l’expéditeur peut alors détecter l’ouverture du message.';
      showRemoteImages.addEventListener('click', () => {
        for (const image of remoteImages) {
          image.src = image.dataset.remoteSrc;
          image.removeAttribute('data-remote-src');
        }
        showRemoteImages.remove();
      });
      moreActions.append(showRemoteImages);
    }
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
            statusLine.textContent = `Ouverture de ${attachment.filename}…`;
            await window.gestionMail.openAttachment(message.id, attachment.attachmentIndex);
            statusLine.textContent = `Pièce jointe ouverte : ${attachment.filename}`;
          } catch (error) {
            statusLine.textContent = `Échec : ${readableError(error)}`;
          }
        });
        const save = document.createElement('button');
        save.type = 'button';
        save.className = 'attachment-save-button';
        save.textContent = 'Télécharger';
        save.title = 'Enregistrer la pièce jointe dans Téléchargements';
        save.addEventListener('click', async () => {
          try {
            const result = await window.gestionMail.saveAttachment(message.id, attachment.attachmentIndex);
            if (result.saved) statusLine.textContent = `Pièce jointe enregistrée : ${result.path}`;
          } catch (error) {
            statusLine.textContent = `Échec : ${readableError(error)}`;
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
            catch (error) { statusLine.textContent = readableError(error); }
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
      window.gestionMail.setMessageRead(message.id, true).then(() => {
        const localMessage = messages.find((item) => item.id === message.id);
        if (localMessage) localMessage.isRead = 1;
        row.classList.remove('unread');
      }).catch((error) => {
        statusLine.textContent = `Message lu localement — serveur non mis à jour : ${readableError(error)}`;
      });
    }
  } catch (error) {
    statusLine.textContent = readableError(error);
  }
}

async function loadAccounts(selectNewest = false) {
  accounts = await window.gestionMail.listAccounts();
  if (selectNewest && accounts.length) {
    selectedAccountId = accounts.at(-1).id;
  } else if (!selectedAccountId || !accounts.some((account) => account.id === selectedAccountId)) {
    const savedAccountId = localStorage.getItem(lastAccountStorageKey);
    selectedAccountId = accounts.some((account) => account.id === savedAccountId)
      ? savedAccountId
      : accounts[0]?.id || null;
  }
  renderAccounts();
  if (selectedAccountId) await selectAccount(selectedAccountId);
  else {
    await loadTodos();
    statusLine.textContent = 'Aucun compte configuré';
  }
}

document.querySelector('#add-account').addEventListener('click', () => {
  settingsDialog.close();
  openAccountDialog();
});
document.querySelector('#empty-add-account').addEventListener('click', () => openAccountDialog());
document.querySelector('#choose-account-local-directory').addEventListener('click', async () => {
  try {
    const directory = await window.gestionMail.chooseAccountLocalDirectory(accountForm.elements.localDirectory.value);
    if (directory) accountForm.elements.localDirectory.value = directory;
  } catch (error) {
    accountError.textContent = readableError(error);
  }
});
accountSelector.addEventListener('change', () => {
  if (accountSelector.value) selectAccount(accountSelector.value);
});
document.querySelector('#add-local-folder').addEventListener('click', () => {
  const parentId = viewingLocal ? Number(String(selectedFolder).replace('local:', '')) : null;
  createLocalFolder(parentId);
});
document.querySelector('#close-dialog').addEventListener('click', () => accountDialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => accountDialog.close());
accountForm.elements.protocol.addEventListener('change', () => {
  accountForm.elements.incomingPort.value = accountForm.elements.protocol.value === 'pop3' ? '995' : '993';
  updateSaveSentOnServerField();
});
accountForm.elements.authType.addEventListener('change', updateAccountAuthFields);
accountForm.elements.oauthProvider.addEventListener('change', () => applyOAuthProviderDefaults(true));
document.querySelector('#connect-oauth').addEventListener('click', async () => {
  const status = document.querySelector('#oauth-status');
  status.textContent = 'Ouverture du navigateur et attente de l’autorisation…';
  try {
    pendingOAuthTokens = await window.gestionMail.authorizeOAuth({
      provider: accountForm.elements.oauthProvider.value,
      clientId: accountForm.elements.oauthClientId.value,
      tenant: accountForm.elements.oauthTenant.value,
      email: accountForm.elements.email.value
    });
    status.textContent = 'Compte OAuth2 connecté. Vous pouvez tester et enregistrer.';
  } catch (error) {
    pendingOAuthTokens = null;
    status.textContent = readableError(error);
  }
});

accountForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  accountError.textContent = 'Connexion aux serveurs en cours…';
  saveAccountButton.disabled = true;
  const account = accountPayload();
  try {
    await window.gestionMail.testAccount(account);
    const saved = await window.gestionMail.saveAccount(account);
    selectedAccountId = saved.id;
    accountForm.reset();
    pendingOAuthTokens = null;
    accountForm.elements.incomingPort.value = '993';
    accountForm.elements.outgoingPort.value = '465';
    accountDialog.close();
    await loadAccounts();
    statusLine.textContent = 'Compte vérifié et enregistré. Vous pouvez actualiser les messages.';
  } catch (error) {
    accountError.textContent = readableError(error);
  } finally {
    saveAccountButton.disabled = false;
  }
});

deleteAccountButton.addEventListener('click', async () => {
  const accountId = accountForm.elements.id.value;
  const account = accounts.find((item) => item.id === accountId);
  if (!account) return;
  const confirmed = window.confirm(
    `Supprimer ${account.email} de Monmail ?\n\nLes copies locales seront supprimées, mais aucun message ne sera supprimé du serveur.`
  );
  if (!confirmed) return;
  deleteAccountButton.disabled = true;
  accountError.textContent = 'Suppression locale en cours…';
  try {
    await window.gestionMail.deleteAccount(accountId);
    localStorage.removeItem(lastFolderStorageKey(accountId));
    localStorage.removeItem(serverFolderColorsStorageKey(accountId));
    localStorage.removeItem(folderColorPresetKey(accountId));
    if (selectedAccountId === accountId) {
      selectedAccountId = null;
      localStorage.removeItem(lastAccountStorageKey);
    }
    accountDialog.close();
    accounts = await window.gestionMail.listAccounts();
    folders = [];
    messages = [];
    renderAccounts();
    renderFolders();
    renderMessages();
    mailView.hidden = true;
    welcome.hidden = false;
    syncButton.disabled = true;
    composeButton.disabled = true;
    searchInput.disabled = true;
    statusLine.textContent = accounts.length ? 'Sélectionnez un compte.' : 'Aucun compte configuré';
  } catch (error) {
    accountError.textContent = readableError(error);
  } finally {
    deleteAccountButton.disabled = false;
  }
});

syncButton.addEventListener('click', () => synchroniseCurrentFolder(false));
autoSyncSelect.addEventListener('change', async () => {
  configureAutoSync();
  try {
    const result = await window.gestionMail.saveSettings({
      ...currentSettings,
      autoSyncMinutes: Number(autoSyncSelect.value)
    });
    currentSettings = result.settings;
  } catch (error) {
    statusLine.textContent = `Réglage non enregistré : ${readableError(error)}`;
  }
});

composeButton.addEventListener('click', () => openComposer());
composeForm.addEventListener('input', queueDraftSave);
saveDraftButton.addEventListener('click', async () => {
  clearTimeout(draftSaveTimer);
  saveDraftButton.disabled = true;
  composeDraftStatus.textContent = 'Enregistrement…';
  composeError.textContent = '';
  try {
    const saved = await saveCurrentDraft();
    composeDraftStatus.textContent = saved ? 'Brouillon enregistré' : 'Ajoutez du contenu au message';
  } catch (error) {
    composeDraftStatus.textContent = '';
    composeError.textContent = `Impossible d’enregistrer le brouillon : ${readableError(error)}`;
  } finally {
    saveDraftButton.disabled = false;
  }
});
document.querySelector('#close-compose').addEventListener('click', async () => {
  clearTimeout(draftSaveTimer);
  try {
    await saveCurrentDraft();
    composeDialog.close();
    if (currentDraftId) statusLine.textContent = 'Brouillon enregistré.';
  } catch (error) {
    composeError.textContent = `Impossible d’enregistrer le brouillon : ${readableError(error)}`;
  }
});
document.querySelector('#cancel-compose').addEventListener('click', async () => {
  clearTimeout(draftSaveTimer);
  if (currentDraftId) await window.gestionMail.deleteDraft(currentDraftId).catch(() => undefined);
  currentDraftId = null;
  composeForm.reset();
  resetComposeRecipients();
  resetComposeBody();
  composeAttachments = [];
  renderComposeAttachments();
  composeDraftStatus.textContent = '';
  composeDialog.close();
  await loadDrafts().catch(() => undefined);
});
document.querySelector('#choose-attachments').addEventListener('click', async () => {
  try {
    const chosen = await window.gestionMail.chooseAttachments();
    addComposeAttachments(chosen);
  } catch (error) {
    composeError.textContent = readableError(error);
  }
});

let composeAttachmentDragDepth = 0;
composeDialog.addEventListener('dragenter', (event) => {
  if (!Array.from(event.dataTransfer?.types || []).includes('Files')) return;
  event.preventDefault();
  composeAttachmentDragDepth += 1;
  composeAttachmentsDropzone.classList.add('drag-over');
});
composeDialog.addEventListener('dragover', (event) => {
  if (!Array.from(event.dataTransfer?.types || []).includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
});
composeDialog.addEventListener('dragleave', () => {
  composeAttachmentDragDepth = Math.max(0, composeAttachmentDragDepth - 1);
  if (!composeAttachmentDragDepth) composeAttachmentsDropzone.classList.remove('drag-over');
});
composeDialog.addEventListener('drop', async (event) => {
  event.preventDefault();
  composeAttachmentDragDepth = 0;
  composeAttachmentsDropzone.classList.remove('drag-over');
  try {
    const paths = [...(event.dataTransfer?.files || [])]
      .map((file) => window.gestionMail.getDroppedFilePath(file))
      .filter(Boolean);
    const inspected = await window.gestionMail.inspectAttachmentPaths(paths);
    const added = addComposeAttachments(inspected);
    composeError.textContent = added ? '' : 'Aucun nouveau fichier à ajouter.';
  } catch (error) {
    composeError.textContent = `Ajout impossible : ${readableError(error)}`;
  }
});

document.querySelector('#close-copy-local').addEventListener('click', () => copyLocalDialog.close());
document.querySelector('#cancel-copy-local').addEventListener('click', () => copyLocalDialog.close());
copyLocalForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!messageToCopy) return;
  copyLocalError.textContent = 'Copie en cours…';
  try {
    const targetId = Number(copyLocalTarget.value);
    const targetFolder = localFolders.find((folder) => folder.id === targetId);
    if (!targetFolder) throw new Error('Dossier local introuvable.');
    await copyMessageIntoLocalFolder(messageToCopy.id, targetFolder);
    copyLocalDialog.close();
    messageToCopy = null;
  } catch (error) {
    copyLocalError.textContent = readableError(error);
  }
});

function cancelLocalFolderCreation() {
  const resolver = localFolderResolver;
  localFolderResolver = null;
  localFolderParentId = null;
  localFolderDialog.close();
  if (resolver) resolver(null);
}

document.querySelector('#close-local-folder').addEventListener('click', cancelLocalFolderCreation);
document.querySelector('#cancel-local-folder').addEventListener('click', cancelLocalFolderCreation);
localFolderDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  cancelLocalFolderCreation();
});
localFolderForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  localFolderError.textContent = 'Création en cours…';
  try {
    const parentId = localFolderParentId;
    const folder = await window.gestionMail.createLocalFolder(selectedAccountId, localFolderName.value, parentId);
    if (parentId !== null) collapsedLocalFolders.delete(parentId);
    await loadLocalFolders();
    const resolver = localFolderResolver;
    localFolderResolver = null;
    localFolderParentId = null;
    localFolderDialog.close();
    if (resolver) resolver(folder);
    statusLine.textContent = `Dossier local « ${folder.name} » créé.`;
  } catch (error) {
    localFolderError.textContent = readableError(error);
  }
});

function cancelServerFolderCreation() {
  serverFolderParent = null;
  if (serverFolderDialog.open) serverFolderDialog.close();
}

document.querySelector('#close-server-folder').addEventListener('click', cancelServerFolderCreation);
document.querySelector('#cancel-server-folder').addEventListener('click', cancelServerFolderCreation);
serverFolderDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  cancelServerFolderCreation();
});
serverFolderForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const parentFolder = serverFolderParent;
  const delimiter = serverFolderDelimiter(parentFolder);
  const cleanName = serverFolderName.value.trim();
  if (!cleanName) {
    serverFolderError.textContent = 'Le nom du dossier est obligatoire.';
    serverFolderName.focus();
    return;
  }
  if (cleanName.includes(delimiter)) {
    serverFolderError.textContent = `Le nom ne peut pas contenir « ${delimiter} ».`;
    serverFolderName.focus();
    return;
  }
  const folderPath = parentFolder ? `${parentFolder.path}${delimiter}${cleanName}` : cleanName;
  const submitButton = serverFolderForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  serverFolderError.textContent = `Création de « ${folderPath} » sur le serveur…`;
  try {
    await window.gestionMail.createRemoteFolder(selectedAccountId, folderPath);
    await reloadServerFolders();
    cancelServerFolderCreation();
    statusLine.textContent = `Dossier serveur « ${folderPath} » créé.`;
  } catch (error) {
    serverFolderError.textContent = `Création impossible : ${readableError(error)}`;
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector('#settings-button').addEventListener('click', openSettingsDialog);
document.querySelector('#drafts-button').addEventListener('click', async () => {
  try {
    await loadDrafts();
    draftError.textContent = '';
    draftsDialog.showModal();
    renderDrafts();
  } catch (error) {
    statusLine.textContent = `Impossible d’ouvrir les brouillons : ${readableError(error)}`;
  }
});
trashFolderButton.addEventListener('click', async () => {
  const trashFolder = toolbarFolder('trash');
  if (!trashFolder) {
    statusLine.textContent = 'Aucun dossier Corbeille détecté pour ce compte.';
    return;
  }
  await selectFolder(trashFolder.path);
});
trashFolderButton.addEventListener('dragover', (event) => {
  const types = Array.from(event.dataTransfer.types);
  if (trashFolderButton.disabled || (!types.includes('application/x-monmail-message-ids') && !types.includes('application/x-gestionmail-message'))) return;
  event.preventDefault();
  event.stopPropagation();
  event.dataTransfer.dropEffect = 'move';
  trashFolderButton.classList.add('mail-drag-over');
});
trashFolderButton.addEventListener('dragleave', () => trashFolderButton.classList.remove('mail-drag-over'));
trashFolderButton.addEventListener('drop', async (event) => {
  const ids = draggedMessageIds(event);
  if (!ids.length) return;
  event.preventDefault();
  event.stopPropagation();
  trashFolderButton.classList.remove('mail-drag-over');
  try {
    await moveMessagesToTrash(ids, { confirmPermanent: false });
  } catch (error) {
    statusLine.textContent = `Déplacement vers la corbeille impossible : ${readableError(error)}`;
  }
});
document.querySelector('#close-drafts').addEventListener('click', () => draftsDialog.close());
document.querySelector('#open-rules').addEventListener('click', () => openRulesDialog().catch((error) => {
  settingsError.textContent = readableError(error);
}));
document.querySelector('#close-rules').addEventListener('click', () => rulesDialog.close());
document.querySelector('#reset-rule').addEventListener('click', resetRuleForm);
ruleTargetType.addEventListener('change', renderRuleTargets);
ruleAccount.addEventListener('change', async () => {
  try {
    ruleServerFolders = ruleAccount.value === selectedAccountId ? folders : await window.gestionMail.listFolders(ruleAccount.value);
    renderRuleTargets();
  } catch (error) {
    ruleError.textContent = readableError(error);
  }
});
ruleForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  ruleError.textContent = 'Enregistrement…';
  try {
    const values = Object.fromEntries(new FormData(ruleForm).entries());
    values.enabled = ruleForm.elements.enabled.checked;
    const saved = await window.gestionMail.saveMailRule(values);
    const index = mailRules.findIndex((rule) => rule.id === saved.id);
    if (index >= 0) mailRules[index] = saved;
    else mailRules.push(saved);
    resetRuleForm();
    renderRules();
    ruleError.textContent = 'Règle enregistrée. Elle sera appliquée à la prochaine relève.';
  } catch (error) {
    ruleError.textContent = readableError(error);
  }
});
todoButton.addEventListener('click', async () => {
  try {
    await loadTodos();
    todoError.textContent = '';
    todoDialog.showModal();
    renderTodos();
  } catch (error) {
    statusLine.textContent = `Impossible d’ouvrir la TODO : ${readableError(error)}`;
  }
});
document.querySelector('#close-todo').addEventListener('click', () => todoDialog.close());
document.querySelector('#ideas-button').addEventListener('click', async () => {
  ideaError.textContent = '';
  ideasDialog.showModal();
  try {
    await loadIdeas();
  } catch (error) {
    ideaError.textContent = readableError(error);
  }
});
document.querySelector('#close-ideas').addEventListener('click', () => ideasDialog.close());
ideasAdminButton.addEventListener('click', async () => {
  if (canAdministerIdeas) {
    try {
      applyIdeasAdminState(await window.gestionMail.logoutIdeasAdmin());
      settingsError.textContent = 'Session administrateur fermée.';
    } catch (error) {
      settingsError.textContent = readableError(error);
    }
    return;
  }
  openIdeasAdminDialog(false);
});
ideasAdminPasswordButton.addEventListener('click', () => openIdeasAdminDialog(true));
document.querySelector('#close-ideas-admin').addEventListener('click', () => ideasAdminDialog.close());
document.querySelector('#cancel-ideas-admin').addEventListener('click', () => ideasAdminDialog.close());
ideasAdminForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  ideasAdminError.textContent = '';
  const password = ideasAdminForm.elements.password.value;
  const configurationMode = ideasAdminDialog.dataset.mode === 'configure';
  if (configurationMode && password !== ideasAdminForm.elements.confirmation.value) {
    ideasAdminError.textContent = 'Les deux mots de passe ne correspondent pas.';
    return;
  }
  try {
    const state = configurationMode
      ? await window.gestionMail.configureIdeasAdminPassword(password)
      : await window.gestionMail.loginIdeasAdmin(password);
    applyIdeasAdminState(state);
    ideasAdminDialog.close();
    settingsError.textContent = configurationMode
      ? 'Mot de passe administrateur enregistré. Il peut maintenant être utilisé sur vos autres PC.'
      : 'Connexion administrateur active.';
  } catch (error) {
    ideasAdminError.textContent = readableError(error);
  }
});
ideaForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  ideaError.textContent = '';
  try {
    const result = await window.gestionMail.createIdea(Object.fromEntries(new FormData(ideaForm).entries()));
    rememberOwnedIdea(result.idea.id, result.viewToken);
    ideaForm.reset();
    ideaForm.elements.category.value = 'Général';
    if (result.pending) {
      ideaError.textContent = 'Votre idée a été enregistrée et attend sa publication.';
    } else {
      await loadIdeas();
      ideaError.textContent = 'Votre idée est publiée.';
    }
    ideaForm.elements.title.focus();
  } catch (error) {
    ideaError.textContent = readableError(error);
  }
});
document.querySelectorAll('[data-todo-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    todoFilter = button.dataset.todoFilter;
    document.querySelectorAll('[data-todo-filter]').forEach((item) => item.classList.toggle('active', item === button));
    renderTodos();
  });
});
todoForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  todoError.textContent = '';
  try {
    const saved = await window.gestionMail.saveTodo(selectedAccountId, Object.fromEntries(new FormData(todoForm).entries()));
    todos.unshift(saved);
    todoForm.reset();
    todoForm.elements.category.value = 'Général';
    updateTodoCount();
    renderTodos();
    todoForm.elements.title.focus();
  } catch (error) {
    todoError.textContent = readableError(error);
  }
});
document.querySelector('#contacts-button').addEventListener('click', openContactsDialog);
document.querySelector('#close-contacts').addEventListener('click', () => contactsDialog.close());
document.querySelector('#new-contact').addEventListener('click', resetContactForm);
document.querySelector('#import-contacts').addEventListener('click', async () => {
  contactError.textContent = 'Import en cours…';
  try {
    const result = await window.gestionMail.importContacts();
    if (!result.imported) { contactError.textContent = ''; return; }
    await loadContacts();
    renderContacts(contactSearch.value);
    contactError.textContent = `${result.count} contact(s) importé(s) ou actualisé(s)${result.groupCount ? ` — ${result.groupCount} groupe(s) restauré(s)` : ''}.`;
  } catch (error) {
    contactError.textContent = readableError(error);
  }
});
document.querySelector('#export-contacts').addEventListener('click', async () => {
  contactError.textContent = 'Export en cours…';
  try {
    const format = document.querySelector('#contact-export-format').value;
    const result = await window.gestionMail.exportContacts(format);
    contactError.textContent = result.exported ? `${result.count} contact(s) et ${result.groupCount || 0} groupe(s) exporté(s).` : '';
  } catch (error) {
    contactError.textContent = readableError(error);
  }
});
document.querySelector('#merge-contacts').addEventListener('click', async () => {
  if (!window.confirm('Fusionner les contacts ayant la même adresse e-mail ? Les groupes seront conservés.')) return;
  contactError.textContent = 'Fusion en cours…';
  try {
    const result = await window.gestionMail.mergeDuplicateContacts();
    await loadContacts();
    renderContacts(contactSearch.value);
    contactError.textContent = result.merged ? `${result.merged} doublon(s) fusionné(s).` : 'Aucun doublon trouvé.';
  } catch (error) {
    contactError.textContent = readableError(error);
  }
});
createContactGroupButton.addEventListener('click', async () => {
  if (selectedContactIds.size < 2) return;
  openContactGroupDialog([...selectedContactIds]);
});
document.querySelector('#close-contact-group').addEventListener('click', closeContactGroupDialog);
document.querySelector('#cancel-contact-group').addEventListener('click', closeContactGroupDialog);
contactGroupDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeContactGroupDialog();
});
contactGroupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = contactGroupName.value.trim();
  if (!name) {
    contactGroupError.textContent = 'Indiquez le nom du groupe.';
    contactGroupName.focus();
    return;
  }
  if (pendingGroupContactIds.length < 2) {
    contactGroupError.textContent = 'Sélectionnez au moins deux contacts.';
    return;
  }
  const submitButton = contactGroupForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  contactGroupError.textContent = pendingGroupId ? 'Modification en cours…' : 'Création en cours…';
  try {
    const memberCount = pendingGroupContactIds.length;
    const createdMessage = contactGroupCreatedMessage;
    const editedGroupId = pendingGroupId;
    await window.gestionMail.saveContactGroup(name, pendingGroupContactIds, editedGroupId);
    selectedContactIds.clear();
    await loadContacts();
    renderContacts(contactSearch.value, contactForm.elements.id.value);
    closeContactGroupDialog();
    const message = createdMessage || `Groupe « ${name} » ${editedGroupId ? 'modifié' : 'créé'} avec ${memberCount} contacts.`;
    contactError.textContent = message;
    statusLine.textContent = message;
  } catch (error) {
    contactGroupError.textContent = readableError(error);
  } finally {
    submitButton.disabled = false;
  }
});
contactSearch.addEventListener('input', () => renderContacts(contactSearch.value, contactForm.elements.id.value));
contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  contactError.textContent = 'Enregistrement…';
  try {
    const saved = await window.gestionMail.saveContact(Object.fromEntries(new FormData(contactForm).entries()));
    await loadContacts();
    selectContact(saved);
    renderContacts(contactSearch.value, saved.id);
    contactError.textContent = 'Contact enregistré.';
  } catch (error) {
    contactError.textContent = readableError(error);
  }
});
deleteContactButton.addEventListener('click', async () => {
  const contactId = contactForm.elements.id.value;
  const contact = contacts.find((item) => item.id === contactId);
  if (!contact || !window.confirm(`Supprimer le contact « ${contact.name} » ?`)) return;
  try {
    await window.gestionMail.deleteContact(contactId);
    await loadContacts();
    renderContacts(contactSearch.value);
    resetContactForm();
  } catch (error) {
    contactError.textContent = readableError(error);
  }
});
writeContactButton.addEventListener('click', () => {
  const contact = contacts.find((item) => item.id === contactForm.elements.id.value);
  if (!contact) return;
  if (!selectedAccountId) {
    contactError.textContent = 'Ajoutez ou sélectionnez un compte de messagerie avant d’écrire.';
    return;
  }
  contactsDialog.close();
  openComposer({ to: contact.email });
});
document.querySelectorAll('.choose-recipients').forEach((button) => {
  button.addEventListener('click', () => openRecipientPicker(button.dataset.target).catch((error) => {
    composeError.textContent = readableError(error);
  }));
});
document.querySelector('#close-recipient-picker').addEventListener('click', () => recipientPickerDialog.close());
document.querySelector('#cancel-recipient-picker').addEventListener('click', () => recipientPickerDialog.close());
recipientPickerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const selected = [...recipientPickerList.querySelectorAll('input:checked')].map((input) => input.value);
  const emails = new Set();
  for (const value of selected) {
    const [type, id] = value.split(':', 2);
    if (type === 'contact') {
      const contact = contacts.find((item) => item.id === id);
      if (contact) emails.add(contact.email);
    } else if (type === 'group') {
      const group = contactGroups.find((item) => item.id === id);
      for (const member of group?.members || []) emails.add(member.email);
    }
  }
  if (!emails.size) {
    recipientPickerError.textContent = 'Sélectionnez au moins un contact ou un groupe.';
    return;
  }
  addRecipientValues(recipientTarget, [...emails]);
  recipientPickerDialog.close();
  recipientEditors[recipientTarget].focus();
});
document.querySelector('#close-settings').addEventListener('click', () => settingsDialog.close());
document.querySelector('#calendar-button').addEventListener('click', () => openGoogleCalendar().catch(error => { statusLine.textContent = readableError(error); }));
document.querySelector('#google-settings').addEventListener('click', () => openGoogleConnection().catch(error => { settingsError.textContent = readableError(error); }));
document.querySelector('#google-sync-contacts').addEventListener('click', () => openGoogleContactSync(loadContacts).catch(error => { contactError.textContent = readableError(error); }));
document.querySelector('#cancel-settings').addEventListener('click', () => settingsDialog.close());
const settingsTabs = settingsForm.querySelector('.settings-tabs');
settingsTabs.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-settings-tab]');
  if (tab) activateSettingsTab(tab.dataset.settingsTab);
});
settingsTabs.addEventListener('keydown', (event) => {
  const tabs = [...settingsTabs.querySelectorAll('[data-settings-tab]')];
  const index = tabs.indexOf(event.target);
  if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
    : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  activateSettingsTab(tabs[next].dataset.settingsTab, true);
});

function previewSettingsAppearance() {
  applyInterfaceFontSize(settingsForm.elements.fontSize.value);
  applyInterfaceAppearance({
    ...currentSettings,
    interfaceSkin: settingsForm.elements.interfaceSkin.value,
    interfaceLayout: settingsForm.elements.interfaceLayout.value,
    cornerRadius: settingsForm.elements.cornerRadius.value,
    backgroundDim: settingsForm.elements.backgroundDim.value,
    backgroundImageUrl: pendingBackgroundImageUrl
  });
  applyInterfaceColor(settingsForm.elements.interfaceColor.value);
}
settingsForm.elements.interfaceColor.addEventListener('input', (event) => applyInterfaceColor(event.target.value));
settingsForm.elements.fontSize.addEventListener('change', previewSettingsAppearance);
for (const input of settingsForm.querySelectorAll('input[name="interfaceSkin"], input[name="interfaceLayout"]')) {
  input.addEventListener('change', previewSettingsAppearance);
}
settingsForm.elements.cornerRadius.addEventListener('input', (event) => {
  document.querySelector('#corner-radius-value').value = `${event.target.value} px`;
  previewSettingsAppearance();
});
settingsForm.elements.backgroundDim.addEventListener('input', (event) => {
  document.querySelector('#background-dim-value').value = `${event.target.value} %`;
  previewSettingsAppearance();
});
document.querySelector('#choose-background-image').addEventListener('click', async () => {
  try {
    const selected = await window.gestionMail.chooseAppearanceBackground();
    if (!selected) return;
    pendingBackgroundImage = selected.filename;
    pendingBackgroundImageUrl = selected.url;
    document.querySelector('#background-image-name').textContent = selected.filename;
    document.querySelector('#remove-background-image').disabled = false;
    previewSettingsAppearance();
  } catch (error) {
    settingsError.textContent = readableError(error);
  }
});
document.querySelector('#remove-background-image').addEventListener('click', () => {
  pendingBackgroundImage = '';
  pendingBackgroundImageUrl = '';
  document.querySelector('#background-image-name').textContent = 'Aucune image personnelle';
  document.querySelector('#remove-background-image').disabled = true;
  previewSettingsAppearance();
});
settingsDialog.addEventListener('close', () => {
  applyInterfaceFontSize(currentSettings.fontSize);
  applyInterfaceAppearance(currentSettings);
  applyInterfaceColor(currentSettings.interfaceColor);
});
settingsForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  settingsError.textContent = 'Enregistrement des paramètres…';
  saveSettingsButton.disabled = true;
  try {
    const values = {
      autoSyncMinutes: Number(settingsForm.elements.autoSyncMinutes.value),
      fontSize: Number(settingsForm.elements.fontSize.value),
      interfaceSkin: settingsForm.elements.interfaceSkin.value,
      interfaceLayout: settingsForm.elements.interfaceLayout.value,
      interfaceColor: settingsForm.elements.interfaceColor.value,
      cornerRadius: Number(settingsForm.elements.cornerRadius.value),
      backgroundImage: pendingBackgroundImage,
      backgroundDim: Number(settingsForm.elements.backgroundDim.value),
      notificationsEnabled: settingsForm.elements.notificationsEnabled.checked,
      minimizeToTray: settingsForm.elements.minimizeToTray.checked,
      groupConversations: settingsForm.elements.groupConversations.checked,
      loadRemoteImages: settingsForm.elements.loadRemoteImages.checked,
      grammarEndpoint: settingsForm.elements.grammarEndpoint.value,
      translationEndpoint: settingsForm.elements.translationEndpoint.value,
      toolbarShortcuts: [...settingsForm.querySelectorAll('input[name="toolbarShortcuts"]:checked')].map((input) => input.value),
      autoUpdateEnabled: settingsForm.elements.autoUpdateEnabled.checked
    };
    const result = await window.gestionMail.saveSettings(values);
    const translationKey = document.querySelector('#translation-api-key').value;
    if (translationKey || document.querySelector('#remove-translation-key').checked) {
      await window.gestionMail.saveTranslationKey(translationKey);
    }
    currentSettings = result.settings;
    applyInterfaceFontSize(currentSettings.fontSize);
    applyInterfaceAppearance(currentSettings);
    applyInterfaceColor(currentSettings.interfaceColor);
    renderMailToolbarShortcuts();
    autoSyncSelect.value = String(currentSettings.autoSyncMinutes);
    configureAutoSync();
    await loadLocalFolders();
    if (viewingLocal) {
      const folder = localFolders.find((item) => `local:${item.id}` === selectedFolder);
      if (folder) await selectLocalFolder(folder);
    }
    settingsDialog.close();
    statusLine.textContent = result.migration.changed
      ? `Stockage déplacé vers ${currentSettings.dataDirectory}. L’ancienne base est conservée en sauvegarde.`
      : 'Paramètres enregistrés.';
  } catch (error) {
    settingsError.textContent = readableError(error);
  } finally {
    saveSettingsButton.disabled = false;
  }
});

document.querySelector('#create-backup').addEventListener('click', async () => {
  settingsError.textContent = 'Création de la sauvegarde complète…';
  try {
    const result = await window.gestionMail.createBackup();
    settingsError.textContent = result.created ? `Sauvegarde créée : ${result.path}` : '';
  } catch (error) {
    settingsError.textContent = readableError(error);
  }
});

document.querySelector('#restore-backup').addEventListener('click', async () => {
  if (!window.confirm('Restaurer une sauvegarde complète ? Monmail redémarrera et conservera une copie des données actuelles.')) return;
  settingsError.textContent = 'Sélection de la sauvegarde à restaurer…';
  try {
    const result = await window.gestionMail.restoreBackup();
    settingsError.textContent = result.scheduled ? 'Restauration programmée, redémarrage…' : '';
  } catch (error) {
    settingsError.textContent = readableError(error);
  }
});

function showUpdateStatus(status) {
  document.querySelector('#update-status').textContent = status.message || '';
  document.querySelector('#download-update').hidden = status.state !== 'available';
  document.querySelector('#install-update').hidden = status.state !== 'downloaded';
}
window.gestionMail.onUpdateStatus(showUpdateStatus);
document.querySelector('#check-updates').addEventListener('click', async () => {
  try { showUpdateStatus(await window.gestionMail.checkForUpdates()); }
  catch (error) { showUpdateStatus({ state: 'error', message: readableError(error) }); }
});
document.querySelector('#download-update').addEventListener('click', async () => {
  try { showUpdateStatus({ state: 'downloading', message: 'Téléchargement de la mise à jour…' }); await window.gestionMail.downloadUpdate(); }
  catch (error) { showUpdateStatus({ state: 'error', message: readableError(error) }); }
});
document.querySelector('#install-update').addEventListener('click', async () => {
  if (!window.confirm('Installer la mise à jour téléchargée et redémarrer Monmail ?')) return;
  try { await window.gestionMail.installUpdate(); }
  catch (error) { showUpdateStatus({ state: 'error', message: readableError(error) }); }
});

composeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!selectedAccountId) return;
  for (const target of Object.keys(recipientEditors)) {
    if (commitRecipientEditor(target)) continue;
    if (target !== 'to') showCopyRecipients(true);
    recipientEditors[target].focus();
    return;
  }
  if (!composeRecipients.to.length) {
    composeError.textContent = 'Ajoutez au moins un destinataire dans le champ À.';
    recipientEditors.to.focus();
    return;
  }
  const bodyText = composeBodyEditor.innerText.replace(/\u00a0/g, ' ').trimEnd();
  const bodyHtml = composeBodyEditor.innerHTML.trim();
  if (!bodyText.trim()) {
    composeError.textContent = 'Écrivez le contenu du message.';
    composeBodyEditor.focus();
    return;
  }
  if (!composeForm.elements.subject.value.trim() && !window.confirm('Ce message n’a pas d’objet. Voulez-vous vraiment l’envoyer sans objet ?')) {
    composeError.textContent = 'Envoi annulé : vous pouvez ajouter un objet.';
    composeForm.elements.subject.focus();
    return;
  }
  sendButton.disabled = true;
  composeError.textContent = 'Envoi en cours…';
  const sendingAccountId = selectedAccountId;
  let sendResult;
  try {
    composeForm.elements.body.value = bodyText;
    composeForm.elements.htmlBody.value = bodyHtml;
    const message = Object.fromEntries(new FormData(composeForm).entries());
    message.attachments = composeAttachments;
    sendResult = await window.gestionMail.sendMessage(sendingAccountId, message);
    const sentDraftId = currentDraftId;
    currentDraftId = null;
    composeForm.reset();
    resetComposeRecipients();
    resetComposeBody();
    composeAttachments = [];
    renderComposeAttachments();
    composeDraftStatus.textContent = '';
    composeDialog.close();
    const acceptedCount = Array.isArray(sendResult.accepted) ? sendResult.accepted.length : 0;
    const rejected = Array.isArray(sendResult.rejected) ? sendResult.rejected : [];
    sendReportText.textContent = `Message envoyé. Le serveur SMTP a accepté ${acceptedCount} destinataire${acceptedCount > 1 ? 's' : ''}.`;
    if (rejected.length) sendReportText.textContent += ` Adresse${rejected.length > 1 ? 's' : ''} refusée${rejected.length > 1 ? 's' : ''} : ${rejected.join(', ')}.`;
    sendReportText.textContent += sendResult.copyError
      ? ` Copie locale impossible : ${sendResult.copyError} Vérifiez la réception avant tout renvoi.`
      : ' Copie conservée dans « Envoyés » sur cet ordinateur.';
    if (sendResult.serverCopyError) {
      sendReportText.textContent += ` Copie chez le fournisseur impossible : ${sendResult.serverCopyError}`;
    } else if (sendResult.serverCopy) {
      sendReportText.textContent += ` Copie présente dans « ${sendResult.serverCopyFolder} » chez le fournisseur.`;
      if (!sendResult.serverCopyCached) sendReportText.textContent += ' Actualisez ce dossier pour afficher la copie.';
    } else if (sendResult.serverCopySkipped === 'disabled') {
      sendReportText.textContent += ' Copie chez le fournisseur désactivée pour ce compte.';
    } else if (sendResult.serverCopySkipped === 'pop3') {
      sendReportText.textContent += ' Le compte POP3 conserve les envois localement.';
    }
    sendReport.hidden = false;
    sentReportDestination = {
      accountId: sendingAccountId, remoteFolder: sendResult.serverCopyCached || !sendResult.localCopy ? sendResult.serverCopyFolder : '',
      localFolderId: sendResult.localCopy?.folderId
    };
    sendReportOpen.hidden = !sentReportDestination.remoteFolder && !sentReportDestination.localFolderId;
    if (sentDraftId) await window.gestionMail.deleteDraft(sentDraftId);
    await Promise.all([loadDrafts(), loadLocalFolders()]);
    if (selectedAccountId !== sendingAccountId) return;
    if (sendResult.serverCopyCached && sendResult.serverCopyFolder) {
      await selectFolder(sendResult.serverCopyFolder);
    } else if (sendResult.localCopy) {
      const sentFolder = localFolders.find((folder) => folder.id === Number(sendResult.localCopy.folderId));
      if (sentFolder) await selectLocalFolder(sentFolder);
    }
  } catch (error) {
    if (sendResult) sendReportText.textContent += ` Actualisation locale impossible : ${readableError(error)}`;
    else composeError.textContent = readableError(error);
  } finally {
    sendButton.disabled = false;
  }
});

sendReportOpen.addEventListener('click', async () => {
  const destination = sentReportDestination;
  if (!destination) return;
  try {
    if (selectedAccountId !== destination.accountId) await selectAccount(destination.accountId);
    if (destination.remoteFolder) await selectFolder(destination.remoteFolder);
    else {
      const local = localFolders.find(folder => folder.id === Number(destination.localFolderId));
      if (!local) throw new Error('Dossier Envoyés sur cet ordinateur introuvable.');
      await selectLocalFolder(local);
    }
  } catch (error) { statusLine.textContent = readableError(error); }
});

async function setSelectedMessagesRead(isRead) {
  const selected = selectedMessages();
  for (const message of selected) await window.gestionMail.setMessageRead(message.id, isRead);
  selectedMessageIds.clear();
  await refreshCurrentMessageList();
  updateBulkActions();
}

document.querySelector('#bulk-read').addEventListener('click', () => setSelectedMessagesRead(true).catch((error) => {
  statusLine.textContent = readableError(error);
}));
document.querySelector('#bulk-unread').addEventListener('click', () => setSelectedMessagesRead(false).catch((error) => {
  statusLine.textContent = readableError(error);
}));
document.querySelector('#bulk-clear').addEventListener('click', clearMessageSelection);
document.querySelector('#select-folder-all').addEventListener('click', selectAllFolderMessages);
document.querySelector('#empty-trash').addEventListener('click', () => emptyCurrentTrash().catch((error) => {
  statusLine.textContent = readableError(error);
}));
document.querySelector('#bulk-apply-target').addEventListener('click', async () => {
  const selected = selectedMessages();
  if (!selected.length || !bulkTarget.value) return;
  const separatorIndex = bulkTarget.value.indexOf(':');
  const targetType = bulkTarget.value.slice(0, separatorIndex);
  const targetValue = bulkTarget.value.slice(separatorIndex + 1);
  try {
    if (targetType === 'local') {
      for (const message of selected) await window.gestionMail.copyMessageToLocal(message.id, Number(targetValue));
      statusLine.textContent = `${selected.length} message${selected.length > 1 ? 's' : ''} copié${selected.length > 1 ? 's' : ''} localement.`;
      await loadLocalFolders();
    } else {
      if (selected.some((message) => message.accountId !== selectedAccountId)) {
        await moveDraggedMessagesToServer(selected.map(message => message.id), { path: targetValue, name: targetValue });
        return;
      }
      for (const message of selected) await window.gestionMail.moveMessage(message.id, targetValue);
      statusLine.textContent = `${selected.length} message${selected.length > 1 ? 's' : ''} déplacé${selected.length > 1 ? 's' : ''}.`;
    }
    selectedMessageIds.clear();
    await refreshCurrentMessageList();
    updateBulkActions();
  } catch (error) {
    statusLine.textContent = `Action multiple impossible : ${readableError(error)}`;
  }
});
document.querySelector('#bulk-archive').addEventListener('click', async () => {
  const archive = folders.find((folder) => /archive/i.test(folder.specialUse || '') || /archive/i.test(folder.name || ''));
  if (!archive) {
    statusLine.textContent = 'Aucun dossier d’archives détecté pour ce compte.';
    return;
  }
  bulkTarget.value = `server:${archive.path}`;
  document.querySelector('#bulk-apply-target').click();
});
document.querySelector('#bulk-trash').addEventListener('click', async () => {
  const selected = selectedMessages();
  if (!selected.length) return;
  try {
    await moveMessagesToTrash(selected.map((message) => message.id));
  } catch (error) {
    statusLine.textContent = `Suppression impossible : ${readableError(error)}`;
  }
});

function resetMessageSearch() {
  clearTimeout(globalSearchTimer);
  searchGeneration++;
  advancedSearchActive = false;
  advancedSearchCriteria = null;
  searchInput.value = '';
  searchScope.value = 'folder';
}

async function runMessageSearch() {
  clearTimeout(globalSearchTimer);
  const generation = ++searchGeneration;
  const wasGlobal = advancedSearchActive;
  advancedSearchActive = false;
  advancedSearchCriteria = null;
  const query = searchInput.value.trim();
  if (searchScope.value === 'folder') {
    if (wasGlobal) await refreshCurrentMessageList();
    renderMessages(query);
    return;
  }
  selectedMessageIds.clear();
  updateBulkActions();
  if (!query) {
    await refreshCurrentMessageList();
    return;
  }
  statusLine.textContent = 'Recherche dans tous les messages…';
  const results = await window.gestionMail.searchMessages(query);
  if (generation !== searchGeneration) return;
  messages = results;
  renderMessages('');
  statusLine.textContent = `${messages.length} résultat${messages.length > 1 ? 's' : ''} dans tous les comptes et dossiers locaux.`;
}

document.querySelector('#advanced-search-button').addEventListener('click', () => {
  advancedSearchError.textContent = '';
  advancedSearchDialog.showModal();
});
document.querySelector('#close-advanced-search').addEventListener('click', () => advancedSearchDialog.close());
document.querySelector('#cancel-advanced-search').addEventListener('click', () => advancedSearchDialog.close());
document.querySelector('#reset-advanced-search').addEventListener('click', () => advancedSearchForm.reset());
advancedSearchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearTimeout(globalSearchTimer);
  const generation = ++searchGeneration;
  advancedSearchError.textContent = 'Recherche en cours…';
  try {
    const values = Object.fromEntries(new FormData(advancedSearchForm).entries());
    values.hasAttachments = values.hasAttachments === 'yes' ? true : values.hasAttachments === 'no' ? false : '';
    const results = await window.gestionMail.searchMessages(values);
    if (generation !== searchGeneration) return;
    messages = results;
    advancedSearchActive = true;
    advancedSearchCriteria = values;
    searchScope.value = 'global';
    searchInput.value = values.query || '';
    selectedMessageIds.clear();
    updateBulkActions();
    renderMessages('');
    advancedSearchDialog.close();
    statusLine.textContent = `${messages.length} résultat${messages.length > 1 ? 's' : ''} pour la recherche avancée.`;
  } catch (error) {
    advancedSearchError.textContent = readableError(error);
  }
});

searchInput.addEventListener('input', () => {
  searchGeneration++;
  clearTimeout(globalSearchTimer);
  globalSearchTimer = setTimeout(() => runMessageSearch().catch((error) => {
    statusLine.textContent = `Recherche impossible : ${readableError(error)}`;
  }), 250);
});
searchScope.addEventListener('change', async () => {
  try {
    if (searchScope.value === 'folder' && selectedAccountId) {
      clearTimeout(globalSearchTimer);
      searchGeneration++;
      advancedSearchActive = false;
      advancedSearchCriteria = null;
      selectedMessageIds.clear();
      updateBulkActions();
      await refreshCurrentMessageList();
    } else await runMessageSearch();
  } catch (error) { statusLine.textContent = `Recherche impossible : ${readableError(error)}`; }
});
clearMessageSearch.addEventListener('click', async () => {
  resetMessageSearch();
  selectedMessageIds.clear();
  updateBulkActions();
  if (selectedAccountId) {
    try { await refreshCurrentMessageList(); }
    catch (error) { statusLine.textContent = readableError(error); }
  }
});
unreadFilter.addEventListener('click', () => {
  unreadFilter.setAttribute('aria-pressed', String(unreadFilter.getAttribute('aria-pressed') !== 'true'));
  clearMessageSelection();
});
selectVisibleButton.addEventListener('click', () => {
  const ids = visibleMessageIds();
  if (ids.every(id => selectedMessageIds.has(id))) {
    for (const id of ids) selectedMessageIds.delete(id);
  } else {
    selectedMessageIds.clear();
    for (const id of ids) selectedMessageIds.add(id);
  }
  updateBulkActions();
  renderMessages(searchInput.value);
});

window.addEventListener('focus', async () => {
  try {
    await loadLocalFolders();
    if (viewingLocal) await refreshCurrentMessageList();
  } catch (error) {
    statusLine.textContent = `Actualisation des dossiers Windows impossible : ${readableError(error)}`;
  }
});

async function initialiseApplication() {
  currentSettings = await window.gestionMail.getSettings();
  applyInterfaceFontSize(currentSettings.fontSize);
  applyInterfaceAppearance(currentSettings);
  applyInterfaceColor(currentSettings.interfaceColor);
  autoSyncSelect.value = String(currentSettings.autoSyncMinutes);
  configureAutoSync();
  await Promise.all([loadContacts(), loadDrafts(), loadAccounts()]);
}

initialiseApplication().catch((error) => {
  statusLine.textContent = `Erreur : ${readableError(error)}`;
});
