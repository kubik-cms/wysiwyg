import Paragraph from '@editorjs/paragraph'
import { paragraphStyleSettingIcon } from './content_block_icons'
import {
  allPublicClasses,
  applyStyleEditorHints,
  clearParagraphStyleClasses,
  resolveStyleFromData,
  styleLabel,
} from './paragraph_style_registry'

function modifierFromKey(key) {
  return String(key || 'default')
    .replace(/[^a-z0-9_-]+/gi, '-')
    .toLowerCase() || 'default'
}

/**
 * Paragraph tool with an optional style picker in block settings (header-level pattern).
 */
export function createKubikParagraphClass({ styles = [] } = {}) {
  if (!styles.length) return Paragraph

  return class KubikParagraph extends Paragraph {
    constructor({ data, config, api, readOnly }) {
      super({ data, config, api, readOnly })
      this.styles = config?.styles || styles
      this.selectedStyle = resolveStyleFromData(this.styles, data)
    }

    render() {
      const holder = super.render()
      this.applyStyleClasses(holder)
      return holder
    }

    applyStyleClasses(element) {
      if (!element?.classList) return

      element.classList.add('kubik-paragraph')
      clearParagraphStyleClasses(element, this.styles)

      const style = this.selectedStyle
      if (!style) {
        element.classList.add('kubik-paragraph--default')
        applyStyleEditorHints(element, null)
        return
      }

      const modifier = modifierFromKey(style.key)
      element.classList.add(`kubik-paragraph--${modifier}`)
      String(style.cssClass || '')
        .split(/\s+/)
        .filter(Boolean)
        .forEach((c) => element.classList.add(c))

      applyStyleEditorHints(element, style)
    }

    selectParagraphStyle(style) {
      this.selectedStyle = style
      const blockIndex = this.api.blocks.getCurrentBlockIndex()
      const block = this.api.blocks.getBlockByIndex(blockIndex)
      const content = block?.holder?.querySelector('[contenteditable]')
      if (content) this.applyStyleClasses(content)
    }

    renderSettings() {
      const options = [
        { style: null, label: 'Default' },
        ...this.styles.map((style) => ({
          style,
          label: styleLabel(style) || style.key,
        })),
      ]

      return options.map(({ style, label }) => ({
        icon: paragraphStyleSettingIcon(style),
        label,
        closeOnActivate: true,
        isActive: style
          ? this.selectedStyle?.key === style.key
          : !this.selectedStyle,
        onActivate: () => this.selectParagraphStyle(style),
      }))
    }

    save(element) {
      const saved = super.save(element)
      if (!this.selectedStyle) {
        return { text: saved.text }
      }

      return {
        text: saved.text,
        class: this.selectedStyle.cssClass,
        style: this.selectedStyle.key,
      }
    }
  }
}