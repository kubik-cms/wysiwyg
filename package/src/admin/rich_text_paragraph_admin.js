import set from 'lodash/set'
import KubikWidgetController from '../controllers/kubik_widget_controller'
import { normalizeRichTextHtml } from '../rich_text_html'

function syncWysiwygFieldFromDom(controller, editor) {
  const name = editor.dataset.fieldName
  if (!name) return

  const html = editor.innerHTML ?? ''
  const normalized = normalizeRichTextHtml(html)
  if (normalized !== html) {
    editor.innerHTML = normalized
  }
  controller.dataValue = set({ ...controller.dataValue }, name, normalized)
}

export function flushWysiwygFieldsFromDom(controller) {
  if (!controller?.element) return

  controller.element
    .querySelectorAll('.input.input-wysiwyg[contenteditable="true"]')
    .forEach((editor) => syncWysiwygFieldFromDom(controller, editor))
}

export function applyKubikWysiwygRichTextParagraphFixes() {
  if (KubikWidgetController.__kubikRichTextParagraphPatched) return

  const originalUpdateWysiwygField = KubikWidgetController.prototype.updateWysiwygField
  KubikWidgetController.prototype.updateWysiwygField = function updateWysiwygFieldWithNormalization(event) {
    const editor = event.currentTarget
    const name = editor?.dataset?.fieldName
    if (name) {
      const html = editor.innerHTML ?? ''
      const normalized = normalizeRichTextHtml(html)
      if (normalized !== html) {
        editor.innerHTML = normalized
      }
      this.dataValue = set({ ...this.dataValue }, name, normalized)
      return
    }
    return originalUpdateWysiwygField.call(this, event)
  }

  const originalFlush = KubikWidgetController.prototype.flushRepeaterFieldsFromDom
  KubikWidgetController.prototype.flushRepeaterFieldsFromDom = function flushRepeaterAndWysiwygFromDom() {
    originalFlush?.call(this)
    flushWysiwygFieldsFromDom(this)
  }

  KubikWidgetController.__kubikRichTextParagraphPatched = true
}