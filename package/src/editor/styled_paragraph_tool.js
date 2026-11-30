import Paragraph from '@editorjs/paragraph'
import { STYLED_PARAGRAPH_ICON } from './content_block_icons'
import { applyStyleEditorHints } from './paragraph_style_registry'

function modifierFromClass(cssClass) {
  return String(cssClass || 'default')
    .replace(/^\.+/, '')
    .replace(/[^a-z0-9_-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'default'
}

function applyStyledParagraphClasses(element, style) {
  if (!element?.classList) return

  const cssClass = style.cssClass
  const adminModifier = style.adminModifier || modifierFromClass(cssClass)

  element.classList.add('kubik-styled-paragraph')
  element.classList.add(`kubik-styled-paragraph--${adminModifier}`)
  if (cssClass) {
    String(cssClass)
      .split(/\s+/)
      .filter(Boolean)
      .forEach((c) => element.classList.add(c))
  }

  applyStyleEditorHints(element, style, { fallbackLabel: style.title })
}

/**
 * One Editor.js block type per paragraph style (e.g. intro text).
 * Host apps register styles via buildStyledParagraphToolEntries.
 */
export function defineStyledParagraphTool(style = {}) {
  const { title = 'Styled text', icon = STYLED_PARAGRAPH_ICON, cssClass } = style
  if (!cssClass) {
    throw new Error('defineStyledParagraphTool requires cssClass')
  }

  const toolStyle = { ...style, title }

  return class StyledParagraphTool extends Paragraph {
    static get toolbox() {
      return { title, icon }
    }

    static get isReadOnlySupported() {
      return true
    }

    constructor(opts) {
      super(opts)
      this.toolStyle = toolStyle
    }

    render() {
      const holder = super.render()
      applyStyledParagraphClasses(holder, this.toolStyle)
      return holder
    }

    save(element) {
      const saved = super.save(element)
      return {
        ...saved,
        class: cssClass,
        style: style.key || modifierFromClass(cssClass),
      }
    }
  }
}

export function buildStyledParagraphToolEntries(styles, { inlineToolbar } = {}) {
  if (!Array.isArray(styles)) return {}

  return styles.reduce((entries, style) => {
    const type = style?.type
    if (!type || !style?.cssClass) return entries

    const Tool = defineStyledParagraphTool(style)
    entries[type] = {
      class: Tool,
      inlineToolbar,
    }
    return entries
  }, {})
}