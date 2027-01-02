const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('gestionMail', {
  listAccounts: () => ipcRenderer.invoke('accounts:list'),
  saveAccount: (account) => ipcRenderer.invoke('accounts:save', account),
  testAccount: (account) => ipcRenderer.invoke('accounts:test', account),
  authorizeOAuth: (values) => ipcRenderer.invoke('oauth2:authorize', values),
  deleteAccount: (accountId) => ipcRenderer.invoke('accounts:delete', accountId),
  chooseAccountLocalDirectory: (currentPath) => ipcRenderer.invoke('accounts:choose-local-directory', currentPath),
  listContacts: () => ipcRenderer.invoke('contacts:list'),
  googleState: () => ipcRenderer.invoke('google:state'),
  googleCloud: (page) => ipcRenderer.invoke('google:cloud', page),
  googleConnect: (values) => ipcRenderer.invoke('google:connect', values),
  googleDisconnect: () => ipcRenderer.invoke('google:disconnect'),
  googleCalendars: () => ipcRenderer.invoke('google:calendars'),
  googleEvents: (calendarId, from, to) => ipcRenderer.invoke('google:events', calendarId, from, to),
  googleCreateEvent: (values) => ipcRenderer.invoke('google:create-event', values),
  googleSyncContacts: (upload) => ipcRenderer.invoke('google:sync-contacts', upload),
  saveContact: (contact) => ipcRenderer.invoke('contacts:save', contact),
  deleteContact: (contactId) => ipcRenderer.invoke('contacts:delete', contactId),
  importContacts: () => ipcRenderer.invoke('contacts:import'),
  exportContacts: (format) => ipcRenderer.invoke('contacts:export', format),
  mergeDuplicateContacts: () => ipcRenderer.invoke('contacts:merge-duplicates'),
  listContactGroups: () => ipcRenderer.invoke('contact-groups:list'),
  saveContactGroup: (name, contactIds, groupId = null) => ipcRenderer.invoke('contact-groups:save', name, contactIds, groupId),
  deleteContactGroup: (groupId) => ipcRenderer.invoke('contact-groups:delete', groupId),
  listTodos: (accountId) => ipcRenderer.invoke('todos:list', accountId),
  saveTodo: (accountId, todo) => ipcRenderer.invoke('todos:save', accountId, todo),
  deleteTodo: (accountId, todoId) => ipcRenderer.invoke('todos:delete', accountId, todoId),
  listIdeas: (owned) => ipcRenderer.invoke('ideas:list', owned),
  createIdea: (idea) => ipcRenderer.invoke('ideas:create', idea),
  canAdministerIdeas: () => ipcRenderer.invoke('ideas:can-admin'),
  ideasAdminState: () => ipcRenderer.invoke('ideas:admin-state'),
  loginIdeasAdmin: (password) => ipcRenderer.invoke('ideas:admin-login', password),
  logoutIdeasAdmin: () => ipcRenderer.invoke('ideas:admin-logout'),
  configureIdeasAdminPassword: (password) => ipcRenderer.invoke('ideas:admin-password', password),
  updateIdea: (ideaId, status) => ipcRenderer.invoke('ideas:update', ideaId, status),
  deleteIdea: (ideaId) => ipcRenderer.invoke('ideas:delete', ideaId),
  listMailRules: () => ipcRenderer.invoke('mail-rules:list'),
  saveMailRule: (rule) => ipcRenderer.invoke('mail-rules:save', rule),
  deleteMailRule: (ruleId) => ipcRenderer.invoke('mail-rules:delete', ruleId),
  listDrafts: () => ipcRenderer.invoke('drafts:list'),
  getDraft: (draftId) => ipcRenderer.invoke('drafts:get', draftId),
  saveDraft: (draft) => ipcRenderer.invoke('drafts:save', draft),
  deleteDraft: (draftId) => ipcRenderer.invoke('drafts:delete', draftId),
  getComposerData: (accountId) => ipcRenderer.invoke('composer:get-data', accountId),
  requestComposer: (prefill) => ipcRenderer.invoke('composer:open', prefill),
  onComposerRequested: (callback) => {
    const listener = (_event, prefill) => callback(prefill);
    ipcRenderer.on('composer:open', listener);
    return () => ipcRenderer.removeListener('composer:open', listener);
  },
  saveSignature: (accountId, html) => ipcRenderer.invoke('composer:save-signature', accountId, html),
  deleteSignature: (accountId, signatureId) => ipcRenderer.invoke('composer:delete-signature', accountId, signatureId),
  saveTemplate: (template) => ipcRenderer.invoke('composer:save-template', template),
  deleteTemplate: (templateId) => ipcRenderer.invoke('composer:delete-template', templateId),
  chooseInlineImage: () => ipcRenderer.invoke('composer:choose-inline-image'),
  listFolders: (accountId) => ipcRenderer.invoke('folders:list', accountId),
  transferMessages: (ids, destination, move) => ipcRenderer.invoke('messages:transfer', ids, destination, move),
  onTransferProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on('messages:transfer-progress', listener);
    return () => ipcRenderer.removeListener('messages:transfer-progress', listener);
  },
  createRemoteFolder: (accountId, folderPath) => ipcRenderer.invoke('folders:create', accountId, folderPath),
  renameRemoteFolder: (accountId, folderPath, newPath, delimiter = '/') => ipcRenderer.invoke('folders:rename', accountId, folderPath, newPath, delimiter),
  deleteRemoteFolder: (accountId, folderPath, delimiter = '/') => ipcRenderer.invoke('folders:delete', accountId, folderPath, delimiter),
  listLocalFolders: (accountId) => ipcRenderer.invoke('local-folders:list', accountId),
  createLocalFolder: (accountId, name, parentId = null) => ipcRenderer.invoke('local-folders:create', accountId, name, parentId),
  deleteLocalFolder: (localFolderId) => ipcRenderer.invoke('local-folders:delete', localFolderId),
  deleteLocalFolderTree: (localFolderId) => ipcRenderer.invoke('local-folders:delete-tree', localFolderId),
  moveLocalFolder: (localFolderId, targetParentId = null) => ipcRenderer.invoke('local-folders:move', localFolderId, targetParentId),
  renameLocalFolder: (localFolderId, name) => ipcRenderer.invoke('local-folders:rename', localFolderId, name),
  duplicateLocalFolder: (localFolderId) => ipcRenderer.invoke('local-folders:duplicate', localFolderId),
  setLocalFolderColor: (localFolderId, color) => ipcRenderer.invoke('local-folders:set-color', localFolderId, color),
  openLocalFolder: (localFolderId) => ipcRenderer.invoke('local-folders:open', localFolderId),
  copyMessageToLocal: (messageId, localFolderId) => ipcRenderer.invoke('local-folders:copy-message', messageId, localFolderId),
  copyRemoteFolderToLocal: (accountId, folderPath, folderName) => ipcRenderer.invoke('local-folders:copy-remote-folder', accountId, folderPath, folderName),
  cancelFolderCopy: () => ipcRenderer.invoke('local-folders:cancel-copy'),
  onFolderCopyProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on('local-folders:copy-progress', listener);
    return () => ipcRenderer.removeListener('local-folders:copy-progress', listener);
  },
  onLocalFoldersRefreshed: (callback) => {
    const listener = (_event, result) => callback(result);
    ipcRenderer.on('local-folders:refreshed', listener);
    return () => ipcRenderer.removeListener('local-folders:refreshed', listener);
  },
  listMessages: (accountId, folder, all = false) => ipcRenderer.invoke('messages:list', accountId, folder, all),
  selectFolderAll: (accountId, folder) => ipcRenderer.invoke('messages:select-folder-all', accountId, folder),
  emptyTrash: (accountId, folder) => ipcRenderer.invoke('messages:empty-trash', accountId, folder),
  prepareReplyAll: (messageId, accountId) => ipcRenderer.invoke('messages:reply-all', messageId, accountId),
  searchMessages: (query) => ipcRenderer.invoke('messages:search', query),
  getUnreadCount: () => ipcRenderer.invoke('messages:unread-count'),
  getMessage: (messageId) => ipcRenderer.invoke('messages:get', messageId),
  openMessageWindow: (messageId) => ipcRenderer.invoke('messages:open-window', messageId),
  setMessageRead: (messageId, isRead) => ipcRenderer.invoke('messages:read-state', messageId, isRead),
  moveMessage: (messageId, destination) => ipcRenderer.invoke('messages:move', messageId, destination),
  copyRemoteMessage: (messageId, destination) => ipcRenderer.invoke('messages:copy-remote', messageId, destination),
  deleteRemoteMessage: (messageId) => ipcRenderer.invoke('messages:delete-remote', messageId),
  trashRemoteMessages: (accountId, messageIds, trashPath, permanent) =>
    ipcRenderer.invoke('messages:trash-batch', accountId, messageIds, trashPath, permanent),
  undoTrash: (tokens) => ipcRenderer.invoke('messages:undo-trash', tokens),
  deleteLocalMessage: (messageId) => ipcRenderer.invoke('messages:delete-local', messageId),
  chooseAttachments: () => ipcRenderer.invoke('attachments:choose'),
  getDroppedFilePath: (file) => webUtils.getPathForFile(file),
  inspectAttachmentPaths: (paths) => ipcRenderer.invoke('attachments:inspect-paths', paths),
  openAttachment: (messageId, attachmentIndex) => ipcRenderer.invoke('attachments:open', messageId, attachmentIndex),
  previewPdf: (messageId, attachmentIndex) => ipcRenderer.invoke('attachments:preview-pdf', messageId, attachmentIndex),
  checkGrammar: (text) => ipcRenderer.invoke('language:grammar', text),
  translateText: (text, target) => ipcRenderer.invoke('language:translate', text, target),
  saveTranslationKey: (value) => ipcRenderer.invoke('language:save-key', value),
  saveAttachment: (messageId, attachmentIndex) => ipcRenderer.invoke('attachments:save', messageId, attachmentIndex),
  showNotification: (title, body) => ipcRenderer.invoke('notifications:show', title, body),
  editorCommand: (command) => ipcRenderer.invoke('editor:command', command),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  getStartupPerformance: () => ipcRenderer.invoke('performance:get-startup'),
  createBackup: () => ipcRenderer.invoke('backup:create'),
  restoreBackup: () => ipcRenderer.invoke('backup:restore'),
  checkForUpdates: () => ipcRenderer.invoke('updates:check'),
  downloadUpdate: () => ipcRenderer.invoke('updates:download'),
  installUpdate: () => ipcRenderer.invoke('updates:install'),
  onUpdateStatus: (callback) => {
    const listener = (_event, status) => callback(status);
    ipcRenderer.on('updates:status', listener);
    return () => ipcRenderer.removeListener('updates:status', listener);
  },
  onSettingsChanged: (callback) => {
    const listener = (_event, settings) => callback(settings);
    ipcRenderer.on('settings:changed', listener);
    return () => ipcRenderer.removeListener('settings:changed', listener);
  },
  chooseDataDirectory: () => ipcRenderer.invoke('settings:choose-directory'),
  chooseAppearanceBackground: () => ipcRenderer.invoke('settings:choose-background'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  syncMessages: (accountId, folder) => ipcRenderer.invoke('messages:sync', accountId, folder),
  sendMessage: (accountId, message) => ipcRenderer.invoke('messages:send', accountId, message)
});

