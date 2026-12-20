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
async function openGoogleConnection(onConnected = () => {}) {
  const state = await window.gestionMail.googleState();
  const { dialog, content } = toolDialog('Connexion Google');
  const status = document.createElement('p');
  status.textContent = state.connected ? `Connecté : ${state.email}` : 'Activez Google Calendar API et People API dans une application OAuth de bureau Google Cloud.';
  const client = document.createElement('input');
  client.value = state.clientId;
  client.placeholder = 'Identifiant client OAuth';
  const secret = document.createElement('input');
  secret.type = 'password';
  secret.placeholder = 'Secret du client de bureau';
  const connect = toolButton('Se connecter', async () => {
    connect.disabled = true;
    status.textContent = 'Autorisation dans le navigateur…';
    try {
      const connected = await window.gestionMail.googleConnect({ clientId: client.value, clientSecret: secret.value });
      secret.value = '';
      status.textContent = `Connecté : ${connected.email}`;
      dialog.close();
      await onConnected();
    } catch (error) { status.textContent = error.message || String(error); }
    finally { connect.disabled = false; }
  });
  content.append(status, toolLabel('Identifiant client', client), toolLabel('Secret client', secret), connect);
  if (state.connected) content.append(toolButton('Déconnecter Google', async () => {
    if (!window.confirm('Déconnecter Google de Monmail ?')) return;
    try { await window.gestionMail.googleDisconnect(); dialog.close(); }
    catch (error) { status.textContent = error.message || String(error); }
  }));
}

function localDateTime(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
async function openGoogleCalendar(message = null) {
  const state = await window.gestionMail.googleState();
  if (!state.connected) {
    await openGoogleConnection(() => openGoogleCalendar(message));
    return;
  }
  const { content } = toolDialog('Google Agenda');
  const calendar = document.createElement('select');
  const month = document.createElement('input');
  month.type = 'month';
  month.value = localDateTime(new Date()).slice(0, 7);
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const events = document.createElement('div');
  events.className = 'google-events';
  const monthGrid = document.createElement('div');
  monthGrid.className = 'google-month';
  const form = document.createElement('form');
  const title = document.createElement('input');
  title.required = true;
  title.value = message?.subject || '';
  title.placeholder = 'Titre du rendez-vous';
  const start = document.createElement('input');
  const end = document.createElement('input');
  start.type = end.type = 'datetime-local';
  start.required = end.required = true;
  const next = new Date(Date.now() + 3600000);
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
  let calendars = [];
  let loadId = 0;
  function renderMonth(items, from) {
    monthGrid.replaceChildren();
    for (const day of ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']) {
      const heading = document.createElement('small');
      heading.textContent = day;
      monthGrid.append(heading);
    }
    const offset = (from.getDay() + 6) % 7;
    for (let index = 0; index < offset; index++) monthGrid.append(document.createElement('span'));
    const days = new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate();
    const today = localDateTime(new Date()).slice(0, 10);
    for (let day = 1; day <= days; day++) {
      const date = new Date(from.getFullYear(), from.getMonth(), day, 9);
      const key = localDateTime(date).slice(0, 10);
      const count = items.filter(event => (event.start.length === 10 ? event.start : localDateTime(new Date(event.start)).slice(0, 10)) === key).length;
      const button = toolButton(count ? `${day} · ${count}` : String(day), () => {
        start.value = localDateTime(date);
        end.value = localDateTime(new Date(date.getTime() + 3600000));
        title.focus();
      });
      button.title = `${date.toLocaleDateString('fr-FR')} — ${count} rendez-vous`;
      if (key === today) button.setAttribute('aria-current', 'date');
      monthGrid.append(button);
    }
  }
  async function loadEvents() {
    const generation = ++loadId;
    if (!calendar.value || !month.value) return;
    save.disabled = !calendars.find(item => item.id === calendar.value)?.writable;
    events.replaceChildren();
    status.textContent = 'Chargement…';
    try {
      const from = new Date(month.value + '-01T00:00:00');
      const to = new Date(from.getFullYear(), from.getMonth() + 1, 1);
      const items = await window.gestionMail.googleEvents(calendar.value, from.toISOString(), to.toISOString());
      if (generation !== loadId) return;
      renderMonth(items, from);
      for (const event of items) {
        const row = document.createElement('div');
        row.className = 'google-event';
        const date = document.createElement('small');
        date.textContent = new Date(event.start).toLocaleString('fr-FR', event.start.length === 10 ? { dateStyle: 'medium' } : { dateStyle: 'medium', timeStyle: 'short' });
        const name = document.createElement('strong');
        name.textContent = event.title;
        row.append(date, name);
        if (event.messageId) row.append(toolButton('Ouvrir le mail', () => window.gestionMail.openMessageWindow(event.messageId).catch(error => { status.textContent = error.message; })));
        events.append(row);
      }
      status.textContent = `${items.length} rendez-vous`;
    } catch (error) { status.textContent = error.message || String(error); }
  }
  calendar.addEventListener('change', loadEvents);
  month.addEventListener('change', loadEvents);
  form.append(toolLabel('Titre', title), toolLabel('Début', start), toolLabel('Fin', end), toolLabel('Rappel', reminder), toolLabel('Notes', description), save);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    save.disabled = true;
    status.textContent = 'Création…';
    try {
      await window.gestionMail.googleCreateEvent({ calendarId: calendar.value, title: title.value,
        start: new Date(start.value).toISOString(), end: new Date(end.value).toISOString(), reminder: Number(reminder.value),
        description: description.value, messageId: message?.id || '' });
      month.value = start.value.slice(0, 7);
      await loadEvents();
      status.textContent = 'Rendez-vous créé dans Google Agenda.';
    } catch (error) { status.textContent = error.message || String(error); }
    finally { save.disabled = !calendars.find(item => item.id === calendar.value)?.writable; }
  });
  content.append(toolLabel('Agenda', calendar), toolLabel('Mois', month), monthGrid, status, events, form);
  try {
    calendars = await window.gestionMail.googleCalendars();
    for (const item of calendars) calendar.add(new Option(item.name, item.id));
    calendar.value = calendars.find(item => item.primary)?.id || calendars[0]?.id || '';
    await loadEvents();
  } catch (error) { status.textContent = error.message || String(error); }
}

function calendarMessageButton(message) {
  return toolButton('Rendez-vous', () => openGoogleCalendar(message).catch(error => window.alert(error.message || String(error))));
}

async function openGoogleContactSync(onSynced) {
  const state = await window.gestionMail.googleState();
  if (!state.connected) {
    await openGoogleConnection(() => openGoogleContactSync(onSynced));
    return;
  }
  const { content } = toolDialog('Synchroniser Google Contacts');
  const status = document.createElement('p');
  status.textContent = state.email;
  const sync = async upload => {
    if (upload && !window.confirm('Envoyer les contacts nouveaux ou modifiés à Google Contacts ?')) return;
    download.disabled = both.disabled = true;
    status.textContent = 'Synchronisation…';
    try {
      const result = await window.gestionMail.googleSyncContacts(upload);
      await onSynced();
      status.textContent = `${result.imported} importé(s), ${result.updated} actualisé(s), ${result.uploaded} envoyé(s), ${result.conflicts} conflit(s) conservé(s).${result.conflictsList?.length ? ' À vérifier : ' + result.conflictsList.join(', ') : ''}`;
    } catch (error) { status.textContent = error.message || String(error); }
    finally { download.disabled = both.disabled = false; }
  };
  const download = toolButton('Récupérer les contacts Google', () => sync(false));
  const both = toolButton('Synchroniser dans les deux sens', () => sync(true));
  content.append(status, download, both);
}
