import Paragraph from '@editorjs/paragraph'
import { CONTENT_SECTION_ICON } from './content_block_icons'
import { applyStyleEditorHints } from './paragraph_style_registry'

function findVariant(variants, data, defaultVariant) {
  const key = data?.variant || defaultVariant
  return variants.find((v) => v.key === key) || variants[0]
}

function applyContentSectionClasses(element, variant, { variants = [] } = {}) {
  if (!element?.classList || !variant) return

  const stripPrefix = (prefix) =>
    Array.from(element.classList).filter((c) => c.startsWith(prefix)).forEach((c) => element.classList.remove(c))

  const publicClasses = variants.flatMap((v) =>
    String(v.cssClass || '')
      .split(/\s+/)
      .filter(Boolean),
  )
  publicClasses.forEach((c) => element.classList.remove(c))

  element.classList.add('kubik-content-section', 'kubik-content-section__body')
  stripPrefix('kubik-content-section--')
  stripPrefix('kubik-content-section-variant-')

  element.classList.add(`kubik-content-section--${variant.key}`)
  element.classList.add(`kubik-content-section-variant-${variant.key}`)
  if (variant.cssClass) {
    variant.cssClass.split(/\s+/).filter(Boolean).forEach((c) => element.classList.add(c))
  }

  applyStyleEditorHints(element, { label: variant.boxLabel || variant.label, key: variant.key }, {
    fallbackLabel: 'Content box',
  })
}

/**
 * Boxed content block: rich text inside a visually distinct section wrapper on the public site.
 */
export function defineContentSectionTool({
  title = 'Content box',
  icon = CONTENT_SECTION_ICON,
  variants = [{ key: 'default', label: 'Default', cssClass: 'content-section' }],
  defaultVariant = 'default',
} = {}) {
  if (!variants.length) {
    throw new Error('defineContentSectionTool requires at least one variant')
  }

  return class ContentSectionTool extends Paragraph {
    static get toolbox() {
      return { title, icon }
    }

    static get isReadOnlySupported() {
      return true
    }

    constructor({ data, config, api, readOnly }) {
      super({ data, config, api, readOnly })
      this.variants = config?.variants || variants
      this.defaultVariant = config?.defaultVariant || defaultVariant
      this.variant = findVariant(this.variants, data, this.defaultVariant)
    }

    render() {
      const holder = super.render()
      applyContentSectionClasses(holder, this.variant, { variants: this.variants })

      const block = holder?.closest?.('.ce-block')
      block?.classList?.add('kubik-content-section-block')

      return holder
    }

    renderSettings() {
      const wrapper = document.createElement('div')
      wrapper.classList.add('kubik-content-section-settings')

      this.variants.forEach((variant) => {
        const button = document.createElement('div')
        button.classList.add(this.api.styles.settingsButton)
        button.textContent = variant.label || variant.key
        if (this.variant?.key === variant.key) {
          button.classList.add(this.api.styles.settingsButtonActive)
        }
        button.addEventListener('click', () => {
          this.variant = variant
          const blockIndex = this.api.blocks.getCurrentBlockIndex()
          const block = this.api.blocks.getBlockByIndex(blockIndex)
          const content = block?.holder?.querySelector('.kubik-content-section__body')
          if (content) applyContentSectionClasses(content, variant, { variants: this.variants })

          wrapper.querySelectorAll(`.${this.api.styles.settingsButton}`).forEach((el) => {
            el.classList.remove(this.api.styles.settingsButtonActive)
          })
          button.classList.add(this.api.styles.settingsButtonActive)
        })
        wrapper.appendChild(button)
      })

      return wrapper
    }

    save(element) {
      const saved = super.save(element)
      return {
        text: saved.text,
        variant: this.variant.key,
        class: this.variant.cssClass,
      }
    }
  }
}

export function buildContentSectionToolEntry(options = {}, { inlineToolbar } = {}) {
  const Tool = defineContentSectionTool(options)
  return {
    content_section: {
      class: Tool,
      inlineToolbar,
      config: {
        variants: options.variants,
        defaultVariant: options.defaultVariant,
      },
    },
  }
}