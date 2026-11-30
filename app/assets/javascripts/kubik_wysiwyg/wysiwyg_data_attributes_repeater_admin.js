import Wysiwyg from '@kubik-cms/wysiwyg'

const REPEATER_SELECTOR = '.kubik-wysiwyg-data-attributes-repeater--expandable'
const ROW_SELECTOR = `${REPEATER_SELECTOR} .kubik-wysiwyg-repeated-item[data-kubik-data-attributes-repeater-field-value]`

function setRowsAtPath(dataValue, tab, field, rows) {
  return {
    ...dataValue,
    [tab]: {
      ...(dataValue[tab] || {}),
      [field]: rows,
    },
  }
}

function syncDataAttributesRepeaterExpandedFromDom(dataValue, root) {
  if (!root) return dataValue

  let next = dataValue
  root.querySelectorAll(ROW_SELECTOR).forEach((element) => {
    const tab = element.dataset.kubikRepeaterTabValue
    const field = element.dataset.kubikDataAttributesRepeaterFieldValue
    const index = Number(element.dataset.kubikRepeaterIndexValue)
    if (!tab || !field || Number.isNaN(index)) return

    const expanded = element.classList.contains('kubik-widget-expanded')
    const tabData = { ...(next[tab] || {}) }
    const rows = [...(tabData[field] || [])]
    if (!rows[index]) return

    rows[index] = {
      ...rows[index],
      _ui: { ...(rows[index]._ui || {}), expanded },
    }
    next = setRowsAtPath(next, tab, field, rows)
  })

  return next
}

function dataAttributeRowSummaryText(row, placeholderIndex) {
  const keyInput = row.querySelector('input[name$=".key"]')
  const valueInput = row.querySelector('input[name$=".value"]')
  const prefix = row.querySelector('.kubik-wysiwyg-data-attribute-prefix')?.textContent?.trim() || 'data-'
  const key = keyInput?.value?.trim() || ''
  const value = valueInput?.value?.trim() || ''
  if (key && value) {
    return `${prefix}${key}="${value}"`
  }
  return `data ${placeholderIndex}`
}

function syncDataAttributeRowHeader(row) {
  const header = row.querySelector('[data-kubik-repeater-target="header"]')
  if (!header) return

  const placeholderIndex = header.dataset.headerPlaceholder || '1'
  const text = dataAttributeRowSummaryText(row, placeholderIndex)
  const summaryText = header.querySelector('[data-kubik-data-attribute-summary-text]')
  if (summaryText) {
    summaryText.textContent = text
  } else {
    header.textContent = text
  }
}

function bindDataAttributesRepeaterHeaderSync(frame) {
  frame.querySelectorAll(ROW_SELECTOR).forEach((row) => {
    if (row.dataset.dataAttributesRepeaterHeaderBound === 'true') return
    row.dataset.dataAttributesRepeaterHeaderBound = 'true'

    syncDataAttributeRowHeader(row)

    row.querySelectorAll('input[name$=".key"], input[name$=".value"]').forEach((field) => {
      field.addEventListener('input', () => syncDataAttributeRowHeader(row))
      field.addEventListener('change', () => syncDataAttributeRowHeader(row))
    })
  })
}

function enhanceDataAttributesRepeaterFrame(frame) {
  if (!frame.querySelector(REPEATER_SELECTOR)) return
  bindDataAttributesRepeaterHeaderSync(frame)
}

function scanDataAttributesRepeaterFrames(scope = document) {
  scope.querySelectorAll('turbo-frame.kubik-wysiwyg-component').forEach((frame) => {
    if (!frame.querySelector(REPEATER_SELECTOR)) return
    enhanceDataAttributesRepeaterFrame(frame)
  })
}

function patchDataAttributesRepeaterWidgetController() {
  const Controller = Wysiwyg.KubikWidgetController
  if (!Controller || Controller.__kubikDataAttributesRepeaterPatched) return

  const previousGetNewWidget = Controller.prototype.getNewWidget
  if (!previousGetNewWidget.__kubikDataAttributesRepeaterWrapped) {
    Controller.prototype.getNewWidget = function getNewWidgetWithDataAttributesRepeaterSync() {
      this.dataValue = syncDataAttributesRepeaterExpandedFromDom(this.dataValue, this.element)
      return previousGetNewWidget.call(this)
    }
    Controller.prototype.getNewWidget.__kubikDataAttributesRepeaterWrapped = true
  }

  Controller.prototype.setDataAttributesRowExpanded = function setDataAttributesRowExpanded(
    tab,
    field,
    index,
    expanded,
  ) {
    const tabData = { ...(this.dataValue[tab] || {}) }
    const rows = [...(tabData[field] || [])]
    if (!rows[index]) return

    rows[index] = {
      ...rows[index],
      _ui: { ...(rows[index]._ui || {}), expanded },
    }
    this.dataValue = setRowsAtPath(this.dataValue, tab, field, rows)
  }

  Controller.prototype.dataAttributesRepeaterToggle = function dataAttributesRepeaterToggle(event) {
    const { tab, index, expanded } = event.detail
    const field = event.currentTarget.dataset.kubikDataAttributesRepeaterFieldValue
    if (!field || tab == null || index == null) return
    this.setDataAttributesRowExpanded(tab, field, index, expanded)
  }

  Controller.prototype.appendDataAttributesRow = function appendDataAttributesRowExpanded(event) {
    const tab = event.params.tab
    const field = event.params.field
    const rows = [...(this.dataValue?.[tab]?.[field] || [])]
    rows.push({ _ui: { expanded: true } })
    this.dataValue = setRowsAtPath(this.dataValue, tab, field, rows)
    this.getNewWidget()
  }

  const previousConnect = Controller.prototype.connect
  if (!previousConnect.__kubikDataAttributesRepeaterConnectWrapped) {
    Controller.prototype.connect = function connectDataAttributesRepeaterEnhancements() {
      previousConnect.call(this)
      requestAnimationFrame(() => enhanceDataAttributesRepeaterFrame(this.element))
    }
    Controller.prototype.connect.__kubikDataAttributesRepeaterConnectWrapped = true
  }

  Controller.__kubikDataAttributesRepeaterPatched = true
}

export default function applyDataAttributesRepeaterAdminEnhancements() {
  patchDataAttributesRepeaterWidgetController()
  scanDataAttributesRepeaterFrames()
  document.addEventListener('turbo:frame-load', (event) => {
    if (event.target instanceof Element) scanDataAttributesRepeaterFrames(event.target)
  })
  document.addEventListener('turbo:load', () => scanDataAttributesRepeaterFrames())
}