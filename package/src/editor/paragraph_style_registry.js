export function classesForStyle(style) {
  const classes = new Set()
  if (!style) return classes

  String(style.cssClass || '')
    .split(/\s+/)
    .filter(Boolean)
    .forEach((c) => classes.add(c))

  Array.isArray(style.aliases) && style.aliases.forEach((a) => classes.add(a))
  return classes
}

export function allPublicClasses(styles) {
  return styles.flatMap((s) => [...classesForStyle(s)])
}

export function resolveStyleFromData(styles, data) {
  if (!styles?.length || !data) return null

  const fromKey = data.style
  if (fromKey) {
    const match = styles.find((s) => s.key === fromKey)
    if (match) return match
  }

  const fromClass = data.class
  if (fromClass) {
    const tokens = String(fromClass).split(/\s+/).filter(Boolean)
    return styles.find((s) => {
      const styleClasses = classesForStyle(s)
      return tokens.some((t) => styleClasses.has(t))
    })
  }

  return null
}

export function styleLabel(style) {
  if (!style) return ''
  return style.editorLabel || style.label || style.key || ''
}

export function applyStyleEditorHints(element, style, { fallbackLabel = '' } = {}) {
  if (!element?.classList) return

  const label = styleLabel(style) || fallbackLabel
  if (label) {
    element.dataset.kubikStyleLabel = label
  } else {
    delete element.dataset.kubikStyleLabel
  }
}

export function clearParagraphStyleClasses(element, styles) {
  if (!element?.classList) return

  element.classList.remove(...allPublicClasses(styles))
  Array.from(element.classList)
    .filter((c) => c.startsWith('kubik-paragraph--'))
    .forEach((c) => element.classList.remove(c))
}