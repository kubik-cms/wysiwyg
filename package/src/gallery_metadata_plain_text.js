// Gallery additional_info fields (alt_text, img_title, img_credit) may be Editor.js JSON.
// Mirror KubikMediaLibrary::WysiwygPlainText for widget copy into plain text fields.

function stripTags(html) {
  if (html == null || html === '') return '';
  if (typeof document !== 'undefined') {
    const div = document.createElement('div');
    div.innerHTML = String(html);
    return (div.textContent || '').replace(/\s+/g, ' ').trim();
  }
  return String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function blockPlainText(block) {
  if (!block || typeof block !== 'object') return '';
  const data = block.data;
  if (!data || typeof data !== 'object') return '';

  if (data.text != null && String(data.text).trim() !== '') {
    return stripTags(data.text);
  }
  if (Array.isArray(data.items)) {
    return data.items.map((item) => stripTags(item)).join(' ').replace(/\s+/g, ' ').trim();
  }
  if (data.content != null && String(data.content).trim() !== '') {
    return stripTags(data.content);
  }
  return '';
}

export function editorPayload(value) {
  if (value == null || value === '') return false;

  if (typeof value === 'object') {
    return Array.isArray(value.blocks) || Object.prototype.hasOwnProperty.call(value, 'entityMap');
  }

  const stripped = String(value).trimStart();
  if (!stripped.startsWith('{') && !stripped.startsWith('[')) return false;

  try {
    const parsed = JSON.parse(stripped);
    return (
      typeof parsed === 'object' &&
      parsed &&
      (Array.isArray(parsed.blocks) || Object.prototype.hasOwnProperty.call(parsed, 'entityMap'))
    );
  } catch {
    return false;
  }
}

function extractFromPayload(value) {
  let parsed = value;
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.blocks)) return null;

  const text = parsed.blocks.map(blockPlainText).join(' ').replace(/\s+/g, ' ').trim();
  return text || null;
}

/** Returns trimmed plain text for gallery metadata, or null when there is nothing to copy. */
export function galleryMetadataPlainText(value) {
  if (value == null) return null;

  if (editorPayload(value)) {
    return extractFromPayload(value);
  }

  const text = String(value).trim();
  return text === '' ? null : text;
}