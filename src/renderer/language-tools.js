function toolDialog(title) {
  const dialog = document.createElement('dialog');
  dialog.className = 'language-dialog';
  const heading = document.createElement('div');
  heading.className = 'dialog-heading';
  const name = document.createElement('h2');
  name.textContent = title;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'icon-button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Fermer');
  close.addEventListener('click', () => dialog.close());
  heading.append(name, close);
  const content = document.createElement('div');
  content.className = 'language-content';
  dialog.append(heading, content);
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
  return { dialog, content };
}

function openMessageTranslation(text) {
  const { content } = toolDialog('Traduction du message');
  const language = document.createElement('select');
  for (const [value, label] of [['fr', 'Français'], ['en', 'Anglais'], ['de', 'Allemand'], ['es', 'Espagnol'], ['it', 'Italien'], ['pt', 'Portugais'], ['nl', 'Néerlandais']]) {
    language.add(new Option(label, value));
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = 'Traduire';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const result = document.createElement('pre');
  result.className = 'language-result';
  button.addEventListener('click', async () => {
    try {
      const settings = await window.gestionMail.getSettings();
      const endpoint = settings.translationEndpoint;
      if (!window.confirm(`Transmettre le texte du message au service de traduction ${endpoint} ?`)) return;
      button.disabled = true;
      status.textContent = 'Traduction en cours…';
      result.textContent = await window.gestionMail.translateText(text, language.value);
      status.textContent = '';
    } catch (error) {
      status.textContent = `Traduction indisponible : ${error.message || error}`;
    } finally { button.disabled = false; }
  });
  content.append(language, button, status, result);
}

function translationButton(text) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = 'Traduire';
  button.addEventListener('click', () => openMessageTranslation(text));
  return button;
}

async function openGrammarReview(editor, onChange) {
  const settings = await window.gestionMail.getSettings();
  if (!window.confirm(`Transmettre le texte à corriger au service ${settings.grammarEndpoint} ?`)) return;
  const { content } = toolDialog('Correction orthographique et grammaticale');
  const status = document.createElement('p');
  content.append(status);
  function snapshot() {
    const nodes = [];
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    let node, previousBlock, text = '';
    while ((node = walker.nextNode())) {
      const block = node.parentElement.closest('div, p, li, blockquote, h1, h2, h3');
      if (previousBlock && block !== previousBlock) text += '\n';
      nodes.push({ node, start: text.length, end: text.length + node.length });
      text += node.data;
      previousBlock = block;
    }
    return { nodes, text };
  }
  const { text } = snapshot();
  status.textContent = 'Vérification en cours…';
  try {
    const matches = await window.gestionMail.checkGrammar(text);
    status.textContent = matches.length ? `${matches.length} suggestion(s)` : 'Aucune correction proposée.';
    const suggestions = [];
    for (const match of matches) {
      const row = document.createElement('div');
      row.className = 'grammar-suggestion';
      const label = document.createElement('strong');
      label.textContent = text.slice(match.offset, match.offset + match.length);
      const detail = document.createElement('p');
      detail.textContent = match.message;
      row.append(label, detail);
      const suggestion = { match, row };
      suggestions.push(suggestion);
      for (const replacement of match.replacements) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'secondary';
        button.textContent = replacement || 'Supprimer';
        button.addEventListener('click', () => {
          const { nodes } = snapshot();
          const start = nodes.find(item => match.offset >= item.start && match.offset <= item.end);
          const end = nodes.find(item => match.offset + match.length >= item.start && match.offset + match.length <= item.end);
          if (!start || !end || !editor.contains(start.node) || !editor.contains(end.node)) {
            status.textContent = 'Le texte a changé. Relancez la correction.';
            return;
          }
          const range = document.createRange();
          try {
            range.setStart(start.node, match.offset - start.start);
            range.setEnd(end.node, match.offset + match.length - end.start);
            if (range.toString() !== label.textContent) throw new Error();
            range.deleteContents();
            range.insertNode(document.createTextNode(replacement));
            editor.normalize();
            onChange();
            const change = replacement.length - match.length;
            for (const other of suggestions) {
              if (other === suggestion) continue;
              if (other.match.offset >= match.offset + match.length) other.match.offset += change;
              else if (other.match.offset + other.match.length > match.offset) {
                for (const control of other.row.querySelectorAll('button')) control.disabled = true;
              }
            }
            row.remove();
            status.textContent = 'Correction appliquée.';
          } catch { status.textContent = 'Le texte a changé. Relancez la correction.'; }
        });
        row.append(button);
      }
      content.append(row);
    }
    const attribution = document.createElement('a');
    attribution.href = 'https://languagetool.org/';
    attribution.textContent = 'LanguageTool';
    attribution.target = '_blank';
    content.append(attribution);
  } catch (error) { status.textContent = error.message || String(error); }
}
