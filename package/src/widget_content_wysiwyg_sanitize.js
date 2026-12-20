/**
 * Editor.js kubik-widget save rules for content-tab inline WYSIWYG fields (intro, body, etc.).
 * Matches WysiwygRenderer rich-text sanitization (links, lists, navigable attrs).
 */
export const widgetContentWysiwygSanitize = {
  br: true,
  p: true,
  ul: true,
  ol: true,
  li: true,
  b: true,
  strong: true,
  i: true,
  em: true,
  u: true,
  a: {
    href: true,
    target: true,
    rel: true,
    'data-kubik-nav': true,
    'data-kubik-link-style': true,
  },
}

export const DEFAULT_CONTENT_WYSIWYG_HINT =
  'Bold, italic, underline, links, and lists. Press Enter for a new paragraph.'

/** Standard `type: 'wysiwyg'` field for widget content tabs. */
export function contentWysiwygField({
  name,
  label,
  hint = DEFAULT_CONTENT_WYSIWYG_HINT,
  ...rest
} = {}) {
  if (!name) throw new Error('contentWysiwygField requires name')
  return { name, label, type: 'wysiwyg', hint, ...rest }
}

/**
 * Editor.js `sanitize` config keyed by tab name (saved widget JSON shape).
 * @example sanitize: contentTabWysiwygSanitize('intro', 'body')
 */
export function contentTabWysiwygSanitize(...fieldNames) {
  const fields = {}
  fieldNames.forEach((name) => {
    fields[name] = widgetContentWysiwygSanitize
  })
  return { content: fields }
}