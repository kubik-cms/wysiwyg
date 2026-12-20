import KubikWidgetController from '../controllers/kubik_widget_controller'
import PluginFactory from '../plugins/plugin_factory'

const IFRAME_SRC = /src\s*=\s*['"]([^'"]+)['"]/i

function widgetDataElement(blockContent) {
  if (blockContent?.hasAttribute?.('data-kubik-widget-data-value')) return blockContent
  return (
    blockContent?.querySelector?.('[data-kubik-widget-data-value]') ||
    blockContent?.closest?.('[data-kubik-widget-data-value]')
  )
}

export function extractIframeSrc(html) {
  const match = (html || '').match(IFRAME_SRC)
  return match?.[1]?.trim() || ''
}

export function normalizePodcastWidgetData(data) {
  if (!data || typeof data !== 'object') return data

  const next = { ...data }
  const content = { ...(next.content || {}) }
  const raw = (content.url || '').trim()

  if (raw && raw.includes('<iframe')) {
    const src = extractIframeSrc(raw)
    if (src) content.url = src
    if (!content.iframe) content.iframe = raw
  }

  next.content = content
  return next
}

export function flushWidgetFormFieldsFromDom(controller) {
  if (!controller?.element) return

  controller.element.querySelectorAll('input[name], textarea[name], select[name]').forEach((field) => {
    if (!field.name) return
    controller.updateField({ currentTarget: field })
  })

  controller.element.querySelectorAll('input[data-kubik-name]:not([name])').forEach((field) => {
    const name = field.dataset.kubikName
    if (!name) return
    controller.updateField({ currentTarget: Object.assign(field, { name }) })
  })
}

function buildWidgetSavePayload(plugin, controller) {
  const tabs = plugin.config?.tabs || plugin.constructor?.widgetConfig?.tabs || []
  const source = controller.dataValue || {}
  let widgetData = {}

  tabs.forEach((tab) => {
    const tabName = tab.name || tab['name']
    if (!tabName) return
    widgetData[tabName] = source[tabName] ?? source[tabName?.toString()]
  })

  if (source._ui) {
    widgetData._ui = source._ui
  } else if (source.expanded !== undefined) {
    widgetData._ui = { expanded: source.expanded }
  }

  const widgetName = plugin.config?.widget_name || plugin.constructor?.widgetConfig?.widget_name
  if (widgetName === 'podcast') {
    widgetData = normalizePodcastWidgetData(widgetData)
  }

  return widgetData
}

export function applyKubikWysiwygWidgetSaveFixes() {
  if (!KubikWidgetController.__kubikWidgetFormFlushPatched) {
    const previousFlush = KubikWidgetController.prototype.flushRepeaterFieldsFromDom
    KubikWidgetController.prototype.flushRepeaterFieldsFromDom = function flushAllWidgetFormFieldsFromDom() {
      previousFlush?.call(this)
      flushWidgetFormFieldsFromDom(this)
    }
    KubikWidgetController.__kubikWidgetFormFlushPatched = true
  }

  if (PluginFactory.__kubikWidgetSavePatched) return

  const previousSave = PluginFactory.prototype.save

  PluginFactory.prototype.save = function saveWithControllerState(blockContent) {
    const dataEl = widgetDataElement(blockContent)
    const app = window.KubikInterfaceStimulus
    let controller = null

    if (dataEl && app) {
      controller = app.getControllerForElementAndIdentifier(dataEl, 'kubik-widget')
      controller?.flushRepeaterFieldsFromDom?.()
    }

    if (controller?.dataValue) {
      return buildWidgetSavePayload(this, controller)
    }

    return previousSave.call(this, dataEl || blockContent)
  }

  PluginFactory.__kubikWidgetSavePatched = true
}