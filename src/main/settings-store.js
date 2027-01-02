const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');
const { languageEndpoint } = require('./language-service');

function settingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function defaults() {
  return {
    autoSyncMinutes: 0,
    notificationsEnabled: true,
    fontSize: 15,
    interfaceLayout: 'standard',
    interfaceSkin: 'classic',
    interfaceColor: '#6ee7d2',
    cornerRadius: 9,
    backgroundImage: '',
    backgroundDim: 20,
    minimizeToTray: false,
    groupConversations: true,
    loadRemoteImages: true,
    grammarEndpoint: 'https://api.languagetool.org/v2/check',
    translationEndpoint: 'http://127.0.0.1:5000/translate',
    toolbarShortcuts: ['inbox', 'compose', 'sent'],
    autoUpdateEnabled: true,
    dataDirectory: app.getPath('userData')
  };
}

function getSettings() {
  try {
    const saved = JSON.parse(fs.readFileSync(settingsPath(), 'utf8'));
    const layout = ['standard', 'compact'].includes(saved.interfaceLayout)
      ? saved.interfaceLayout
      : saved.interfaceSkin === 'steel' ? 'compact' : 'standard';
    return { ...defaults(), ...saved, interfaceLayout: layout };
  } catch {
    return defaults();
  }
}

function getFolderColorPreset() {
  const allowedColors = ['blue', 'green', 'yellow', 'orange', 'red', 'purple', 'gray', 'cyan', 'pink', 'navy', 'darkgreen'];
  const validPart = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 160;
  try {
    const filename = path.join(app.getPath('userData'), 'folder-colors-preset.json');
    if (fs.statSync(filename).size > 64 * 1024) return null;
    const preset = JSON.parse(fs.readFileSync(filename, 'utf8'));
    if (typeof preset?.id !== 'string' || !/^[a-z0-9-]{1,60}$/i.test(preset.id) ||
        !Array.isArray(preset.requiredRoots) || !preset.requiredRoots.length || preset.requiredRoots.length > 10 ||
        !preset.requiredRoots.every(validPart) || !Array.isArray(preset.rules) || preset.rules.length > 200) return null;
    const rules = preset.rules.filter((rule) => rule && Array.isArray(rule.path) && rule.path.length <= 12 &&
      rule.path.every(validPart) && allowedColors.includes(rule.color) && (rule.path.length || !rule.descendants));
    if (!rules.length) return null;
    return {
      id: preset.id,
      requiredRoots: preset.requiredRoots,
      rules: rules.map((rule) => ({ path: rule.path, color: rule.color, descendants: rule.descendants === true }))
    };
  } catch {
    return null;
  }
}

function saveSettings(patch) {
  const allowedIntervals = [0, 1, 5, 15, 30];
  const allowedFontSizes = [13, 14, 15, 16, 17];
  const allowedInterfaceSkins = ['classic', 'ocean', 'graphite', 'sand', 'neon', 'candy', 'forest', 'steel'];
  const allowedToolbarShortcuts = ['inbox', 'compose', 'sent', 'drafts', 'trash', 'sync', 'contacts'];
  const current = getSettings();
  const next = {
    ...current,
    autoSyncMinutes: allowedIntervals.includes(Number(patch.autoSyncMinutes))
      ? Number(patch.autoSyncMinutes)
      : current.autoSyncMinutes,
    notificationsEnabled: patch.notificationsEnabled === undefined
      ? current.notificationsEnabled
      : Boolean(patch.notificationsEnabled),
    fontSize: allowedFontSizes.includes(Number(patch.fontSize))
      ? Number(patch.fontSize)
      : current.fontSize,
    interfaceLayout: ['standard', 'compact'].includes(patch.interfaceLayout)
      ? patch.interfaceLayout
      : current.interfaceLayout,
    grammarEndpoint: patch.grammarEndpoint === undefined ? current.grammarEndpoint : languageEndpoint(patch.grammarEndpoint, defaults().grammarEndpoint),
    translationEndpoint: patch.translationEndpoint === undefined ? current.translationEndpoint : languageEndpoint(patch.translationEndpoint, defaults().translationEndpoint),
    interfaceSkin: allowedInterfaceSkins.includes(String(patch.interfaceSkin || ''))
      ? String(patch.interfaceSkin)
      : current.interfaceSkin,
    interfaceColor: /^#[0-9a-f]{6}$/i.test(String(patch.interfaceColor || ''))
      ? String(patch.interfaceColor).toLowerCase()
      : current.interfaceColor,
    cornerRadius: Number.isInteger(Number(patch.cornerRadius)) && Number(patch.cornerRadius) >= 4 && Number(patch.cornerRadius) <= 28
      ? Number(patch.cornerRadius)
      : current.cornerRadius,
    backgroundImage: patch.backgroundImage === undefined
      ? current.backgroundImage
      : (/^background\.(?:png|jpe?g|webp|gif)$/i.test(String(patch.backgroundImage || '')) ? String(patch.backgroundImage) : ''),
    backgroundDim: Number.isInteger(Number(patch.backgroundDim)) && Number(patch.backgroundDim) >= 0 && Number(patch.backgroundDim) <= 70
      ? Number(patch.backgroundDim)
      : current.backgroundDim,
    minimizeToTray: patch.minimizeToTray === undefined
      ? current.minimizeToTray
      : Boolean(patch.minimizeToTray),
    groupConversations: patch.groupConversations === undefined
      ? current.groupConversations
      : Boolean(patch.groupConversations),
    loadRemoteImages: typeof patch.loadRemoteImages === 'boolean' ? patch.loadRemoteImages : current.loadRemoteImages,
    toolbarShortcuts: patch.toolbarShortcuts === undefined
      ? current.toolbarShortcuts
      : [...new Set(Array.isArray(patch.toolbarShortcuts) ? patch.toolbarShortcuts : [])]
        .filter((shortcut) => allowedToolbarShortcuts.includes(String(shortcut))),
    autoUpdateEnabled: patch.autoUpdateEnabled === undefined
      ? current.autoUpdateEnabled
      : Boolean(patch.autoUpdateEnabled),
    dataDirectory: patch.dataDirectory ? path.resolve(String(patch.dataDirectory)) : current.dataDirectory
  };
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
  const temporaryPath = `${settingsPath()}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(temporaryPath, settingsPath());
  return next;
}

module.exports = { getSettings, getFolderColorPreset, saveSettings };

