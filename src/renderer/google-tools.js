function toolLabel(text, input) {
  const label = document.createElement('label');
  label.append(document.createTextNode(text), input);
  return label;
}
function toolButton(text, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = text;
  button.addEventListener('click', handler);
  return button;
}
async function openGoogleConnection(onConnected = () => {}, required = '') {
  const state = await window.gestionMail.googleState();
  const { dialog, content } = toolDialog('Connexion Google');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const initial = state.connected ? `Compte Google : ${state.email}` :
    'Pour la première connexion, importez le fichier JSON de Google Cloud. Vous choisirez ensuite votre compte dans le navigateur.';
  status.textContent = initial;
  content.append(status);
  function service(name, label) {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = state[name] || required === name || (!required && !state.connected && name === 'calendar');
    input.disabled = required === name;
    const row = toolLabel(label, input);
    row.className = 'checkbox';
    content.append(row);
    return input;
  }
  const calendar = service('calendar', 'Google Agenda');
  const contacts = service('contacts', 'Google Contacts');
  const secret = document.createElement('input');
  secret.type = 'password';
  secret.autocomplete = 'off';
  async function connect(options) {
    if (!calendar.checked && !contacts.checked) {
      status.textContent = 'Cochez au moins un service Google.';
      return;
    }
    const controls = [...content.querySelectorAll('button, input')].filter(item => !item.disabled);
    controls.forEach(item => { item.disabled = true; });
    status.textContent = 'Choisissez votre compte et autorisez les services sélectionnés dans le navigateur.';
    try {
      const connected = await window.gestionMail.googleConnect({ ...options, calendar: calendar.checked, contacts: contacts.checked });
      if (!connected) { status.textContent = initial; return; }
      secret.value = '';
      if (!dialog.open) return;
      dialog.close();
      await onConnected();
    } catch (error) {
      status.textContent = readableError(error);
      if (!dialog.open) window.alert(status.textContent);
    } finally { controls.forEach(item => { item.disabled = false; }); }
  }
  if (state.connected) {
    content.append(toolButton(required && !state[required] ? 'Autoriser le service avec ce compte' : 'Renouveler la connexion Google',
      () => connect({ reuse: true })));
  }
  function section(title) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = title;
    details.append(summary);
    content.append(details);
    return details;
  }
  const setup = state.connected ? section('Changer de configuration Google') : content;
  setup.append(toolButton('Importer le fichier JSON et continuer', () => connect({ importFile: true })));
  const guide = section('Comment obtenir le fichier JSON ?');
  const steps = document.createElement('ol');
  for (const text of [
    'Dans Google Cloud, créez ou sélectionnez un projet.',
    'Dans la bibliothèque des API, activez Google Calendar API pour Agenda ou People API pour Contacts. Activez les deux si nécessaire.',
    'Dans Google Auth Platform, configurez le consentement. En mode test externe, ajoutez votre adresse aux utilisateurs tests.',
    'Dans Clients, créez un client OAuth de type « Application de bureau ». Téléchargez son fichier JSON et importez-le ici. Gardez ce fichier confidentiel.'
  ]) {
    const item = document.createElement('li');
    item.textContent = text;
    steps.append(item);
  }
  guide.append(steps, toolButton('Ouvrir Google Cloud', () => window.gestionMail.googleCloud().catch(error => { status.textContent = readableError(error); })));
  const client = document.createElement('input');
  client.value = state.clientId;
  const manual = section('Saisie manuelle des identifiants Google Cloud');
  manual.append(toolLabel('Identifiant client', client), toolLabel('Secret client (jamais votre mot de passe Google)', secret),
    toolButton('Continuer avec Google', () => connect({ clientId: client.value, clientSecret: secret.value })));
  if (state.connected) content.append(toolButton('Déconnecter Google', async () => {
    if (!window.confirm('Déconnecter Google et effacer sa configuration locale ?')) return;
    try { await window.gestionMail.googleDisconnect(); dialog.close(); }
    catch (error) { status.textContent = readableError(error); }
  }));
}

function localDateTime(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
async function openGoogleCalendar(message = null) {
  const state = await window.gestionMail.googleState();
  if (!state.calendar) {
    await openGoogleConnection(() => openGoogleCalendar(message), 'calendar');
    return;
  }
  await showCalendar(message, window.gestionMail);
}

async function showCalendar(message, api) {
  const { dialog, content } = toolDialog('Agenda');
  dialog.classList.add('agenda');
  const header = dialog.querySelector('.dialog-heading');
  const node = (tag, className, text = '') => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  };
  const button = (label, action, className, hint) => {
    const control = toolButton(label, action);
    control.className = className;
    if (hint) {
      control.title = hint;
      control.setAttribute('aria-label', hint);
    }
    return control;
  };
  const key = date => localDateTime(date).slice(0, 10);
  const dateLabel = date => date.toLocaleDateString('fr-FR', { dateStyle: 'full' });
  const hour = value => new Date(value).toLocaleTimeString('fr-FR', { timeStyle: 'short' });
  const eventDate = value => value.length === 10 ? new Date(value + 'T00:00:00') : new Date(value);
  let selected = new Date();
  let items = [];
  let calendars = [];
  let loadId = 0;
  let writable = false;
  const calendar = node('select', 'agenda-select');
  calendar.setAttribute('aria-label', 'Agenda Google');
  const view = node('select', 'agenda-view');
  view.setAttribute('aria-label', 'Mode d’affichage');
  view.add(new Option('Mois', 'month'));
  view.add(new Option('Planning', 'list'));
  const month = node('input', 'agenda-month');
  month.type = 'month';
  month.setAttribute('aria-label', 'Choisir le mois');
  const mini = node('div', 'agenda-mini');
  const side = node('aside', 'agenda-side');
  const board = node('div', 'agenda-board');
  const status = node('div', 'agenda-status');
  status.setAttribute('role', 'status');
  const create = button('＋ Créer', () => edit(selected), 'agenda-create');
  create.disabled = true;
  const today = button('Aujourd’hui', () => navigate(new Date()), 'agenda-today');
  const shift = delta => navigate(new Date(selected.getFullYear(), selected.getMonth() + delta, 1));
  header.querySelector('h2').prepend(node('span', 'agenda-icon', String(new Date().getDate())));
  header.lastElementChild.before(today, button('‹', () => shift(-1), 'agenda-arrow', 'Mois précédent'),
    button('›', () => shift(1), 'agenda-arrow', 'Mois suivant'), month, view);
  side.append(create, mini, toolLabel('Mon agenda', calendar), status);
  content.append(side, board);
  function navigate(date) {
    selected = date;
    month.value = key(date).slice(0, 7);
    return loadEvents();
  }
  month.onchange = () => {
    if (month.value) navigate(new Date(month.value + '-01T00:00:00'));
    else month.value = key(selected).slice(0, 7);
  };
  calendar.onchange = loadEvents;
  view.onchange = render;
  function eventButton(item) {
    const allDay = item.start.length === 10;
    const label = (allDay ? '' : hour(item.start) + ' ') + item.title;
    const control = button(label, () => {
      const detail = toolDialog('Rendez-vous');
      detail.dialog.classList.add('agenda-popup');
      const start = eventDate(item.start);
      const end = item.end && eventDate(item.end);
      let when = dateLabel(start);
      if (!allDay) when += ' · ' + hour(item.start);
      if (end) {
        if (allDay) end.setDate(end.getDate() - 1);
        if (key(start) !== key(end)) when += ' – ' + dateLabel(end);
        if (!allDay) when += ' – ' + hour(item.end);
      }
      detail.content.append(node('h3', '', item.title), node('div', '', when), node('small', '', calendar.selectedOptions[0].text));
      if (item.messageId) detail.content.append(toolButton('Ouvrir le mail', () => api.openMessageWindow(item.messageId)
        .catch(error => detail.content.append(node('p', '', readableError(error))))));
    }, allDay ? 'agenda-entry all-day' : 'agenda-entry');
    control.title = label;
    return control;
  }
  function render() {
    const year = selected.getFullYear();
    const m = selected.getMonth();
    const offset = (new Date(year, m, 1).getDay() + 6) % 7;
    const days = new Date(year, m + 1, 0).getDate();
    const weeks = Math.ceil((days + offset) / 7);
    const list = view.value === 'list';
    const current = key(new Date());
    board.className = list ? 'agenda-board agenda-list' : 'agenda-board agenda-grid weeks-' + weeks;
    board.replaceChildren();
    mini.replaceChildren(node('strong', '', selected.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })));
    const ranges = items.filter(item => item.start).map(item => {
      const start = eventDate(item.start);
      const end = item.end && eventDate(item.end);
      return { item, first: key(start), last: end > start ? key(new Date(end.getTime() - 1)) : key(start) };
    });
    for (const name of ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.']) {
      mini.append(node('small', '', name[0]));
      if (!list) board.append(node('div', 'agenda-weekday', name));
    }
    for (let i = 0; i < weeks * 7; i++) {
      const date = new Date(year, m, i + 1 - offset);
      const id = key(date);
      const outside = date.getMonth() !== m;
      const events = ranges.filter(range => range.first <= id && id <= range.last);
      const number = String(date.getDate());
      const small = button(number, () => {
        if (outside) return navigate(date);
        selected = date;
        view.value = 'month';
        render();
        board.querySelector('.is-selected .agenda-day').focus();
      }, outside ? 'outside' : '', dateLabel(date));
      if (id === current) small.setAttribute('aria-current', 'date');
      if (id === key(selected)) small.classList.add('is-selected');
      mini.append(small);
      if (list) {
        if (!outside && events.length) board.append(node('h3', '', dateLabel(date)), ...events.map(({ item }) => eventButton(item)));
        continue;
      }
      const cell = node('div', 'agenda-cell');
      if (outside) cell.classList.add('outside');
      if (id === key(selected)) cell.classList.add('is-selected');
      const day = button(number, () => {
        if (writable) edit(date);
        else if (outside) navigate(date);
        else { selected = date; render(); }
      }, 'agenda-day', dateLabel(date) + (writable ? ' · Créer un rendez-vous' : ''));
      if (id === current) day.setAttribute('aria-current', 'date');
      const stack = node('div', 'agenda-stack');
      stack.append(...events.map(({ item }) => eventButton(item)));
      cell.append(day, stack);
      board.append(cell);
    }
    if (list && !board.childElementCount) board.append(node('p', '', 'Aucun rendez-vous ce mois-ci.'));
  }
  async function loadEvents() {
    const generation = ++loadId;
    const year = selected.getFullYear();
    const m = selected.getMonth();
    const from = new Date(year, m, 1);
    const to = new Date(year, m + 1, 1);
    from.setDate(1 - (from.getDay() + 6) % 7);
    to.setDate(1 + (8 - to.getDay()) % 7);
    writable = Boolean(calendars.find(item => item.id === calendar.value)?.writable);
    create.disabled = !writable;
    items = [];
    render();
    if (!calendar.value) { status.textContent = 'Aucun agenda disponible.'; return; }
    status.textContent = 'Chargement…';
    try {
      const result = await api.googleEvents(calendar.value, from.toISOString(), to.toISOString());
      if (generation !== loadId || !dialog.open) return;
      items = result;
      render();
      status.textContent = writable ? '' : 'Lecture seule';
    } catch (error) {
      if (generation === loadId) status.textContent = readableError(error);
    }
  }
  function edit(date) {
    if (!writable) return;
    const editor = toolDialog('Nouveau rendez-vous');
    editor.dialog.classList.add('agenda-popup');
    const form = document.createElement('form');
    const title = document.createElement('input');
    title.required = true;
    title.value = message?.subject || '';
    title.placeholder = 'Titre du rendez-vous';
    const start = document.createElement('input');
    const end = document.createElement('input');
    start.type = end.type = 'datetime-local';
    start.required = end.required = true;
    const next = new Date(date);
    next.setHours(key(date) === key(new Date()) ? new Date().getHours() + 1 : 9);
    next.setMinutes(0, 0, 0);
    start.value = localDateTime(next);
    end.value = localDateTime(new Date(next.getTime() + 3600000));
    const reminder = document.createElement('select');
    for (const [value, name] of [[0, 'À l’heure'], [10, '10 minutes avant'], [30, '30 minutes avant'], [60, '1 heure avant'], [1440, '1 jour avant']]) reminder.add(new Option(name, String(value)));
    reminder.value = '10';
    const description = document.createElement('textarea');
    description.rows = 2;
    description.placeholder = 'Notes (facultatif)';
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'primary';
    save.textContent = 'Créer le rendez-vous';
    const feedback = node('div', 'agenda-status');
    feedback.setAttribute('role', 'status');
    start.onchange = () => {
      if (start.value) end.value = localDateTime(new Date(new Date(start.value).getTime() + 3600000));
    };
    form.append(toolLabel('Titre', title), toolLabel('Début', start), toolLabel('Fin', end),
      toolLabel('Rappel', reminder), toolLabel('Notes', description), feedback, save);
    editor.content.append(node('small', '', calendar.selectedOptions[0].text), form);
    title.focus();
    form.onsubmit = async event => {
      event.preventDefault();
      if (save.disabled) return;
      save.disabled = true;
      feedback.textContent = 'Création…';
      const begin = new Date(start.value);
      try {
        await api.googleCreateEvent({ calendarId: calendar.value, title: title.value,
          start: begin.toISOString(), end: new Date(end.value).toISOString(), reminder: Number(reminder.value),
          description: description.value, messageId: message?.id || '' });
        editor.dialog.close();
        await navigate(begin);
        if (!status.textContent) status.textContent = 'Rendez-vous créé.';
      } catch (error) { feedback.textContent = readableError(error); }
      finally { save.disabled = false; }
    };
  }
  status.textContent = 'Chargement des agendas…';
  try {
    calendars = await api.googleCalendars();
    if (!dialog.open) return;
    for (const item of calendars) calendar.add(new Option(item.name, item.id));
    calendar.value = calendars.find(item => item.primary)?.id || calendars[0]?.id || '';
    await navigate(selected);
  } catch (error) { status.textContent = readableError(error); }
}

function calendarMessageButton(message) {
  return toolButton('Rendez-vous', () => openGoogleCalendar(message).catch(error => window.alert(error.message || String(error))));
}

async function openGoogleContactSync(onSynced) {
  const state = await window.gestionMail.googleState();
  if (!state.contacts) {
    await openGoogleConnection(() => openGoogleContactSync(onSynced), 'contacts');
    return;
  }
  const { dialog, content } = toolDialog('Synchroniser Google Contacts');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = state.email;
  const help = document.createElement('div');
  help.hidden = true;
  help.append(
    toolButton('Vérifier People API', () => window.gestionMail.googleCloud('people').catch(error => { status.textContent = readableError(error); })),
    toolButton('Gérer la connexion Google', () => openGoogleConnection(() => {
      dialog.close();
      return openGoogleContactSync(onSynced);
    }, 'contacts').catch(error => { status.textContent = readableError(error); }))
  );
  const sync = async upload => {
    if (upload && !window.confirm('Envoyer les contacts nouveaux ou modifiés à Google Contacts ?')) return;
    download.disabled = both.disabled = true;
    help.hidden = true;
    status.textContent = 'Synchronisation…';
    try {
      const result = await window.gestionMail.googleSyncContacts(upload);
      await onSynced();
      status.textContent = `${result.imported} importé(s), ${result.updated} actualisé(s), ${result.uploaded} envoyé(s), ${result.conflicts} conflit(s) conservé(s).${result.conflictsList?.length ? ' À vérifier : ' + result.conflictsList.join(', ') : ''}`;
    } catch (error) {
      status.textContent = readableError(error);
      help.hidden = false;
    }
    finally { download.disabled = both.disabled = false; }
  };
  const download = toolButton('Récupérer les contacts Google', () => sync(false));
  const both = toolButton('Synchroniser dans les deux sens', () => sync(true));
  content.append(status, help, download, both);
}
