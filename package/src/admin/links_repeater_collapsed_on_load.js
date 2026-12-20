import KubikWidgetController from '../controllers/kubik_widget_controller'
import KubikRepeaterController from '../controllers/kubik_repeater_controller'

const EXPANDABLE_REPEATER_SELECTOR =
  '.kubik-wysiwyg-links-repeater--expandable, .kubik-wysiwyg-data-attributes-repeater--expandable'
const ROW_SELECTOR = `${EXPANDABLE_REPEATER_SELECTOR} .kubik-wysiwyg-repeated-item[data-kubik-links-repeater-field-value], ${EXPANDABLE_REPEATER_SELECTOR} .kubik-wysiwyg-repeated-item[data-kubik-data-attributes-repeater-field-value]`

const EXPAND_LAST_ROW_FLAG = '_kubikWysiwygExpandLastRepeaterRow'

function stimulusApplication() {
  return window.KubikInterfaceStimulus
}

function isExpandableRepeaterRow(element) {
  return Boolean(
    element?.dataset?.kubikLinksRepeaterFieldValue ||
      element?.dataset?.kubikDataAttributesRepeaterFieldValue,
  )
}

function linkRowsArray(raw) {
  if (Array.isArray(raw)) return raw
  if (raw && typeof raw === 'object' && Array.isArray(raw.repeated_items)) return raw.repeated_items
  return []
}

export function normalizeWidgetLinksRepeaterData(controller) {
  const tabs = controller.setupValue?.config?.tabs || []
  if (!tabs.length || !controller.dataValue) return

  let dataValue = controller.dataValue
  let changed = false

  tabs.forEach((tab) => {
    ;(tab.fields || []).forEach((field) => {
      if (field.type !== 'links_repeater') return
      const tabData = dataValue[tab.name]
      if (!tabData) return

      const fieldName = field.name
      const rows = linkRowsArray(tabData[fieldName])
      if (tabData[fieldName] === rows) return

      dataValue = {
        ...dataValue,
        [tab.name]: { ...tabData, [fieldName]: rows },
      }
      changed = true
    })
  })

  if (changed) controller.dataValue = dataValue
}

function expandableRepeaterFieldNames(setupValue) {
  const tabs = setupValue?.config?.tabs || []
  const fields = []
  tabs.forEach((tab) => {
    ;(tab.fields || []).forEach((field) => {
      if (field.type === 'links_repeater' || field.type === 'data_attributes_repeater') {
        fields.push({ tab: tab.name, field: field.name })
      }
    })
  })
  return fields
}

export function stripLinksExpandedFromDataValue(dataValue, setupValue) {
  if (!dataValue || typeof dataValue !== 'object') return dataValue

  let next = { ...dataValue }
  expandableRepeaterFieldNames(setupValue).forEach(({ tab, field }) => {
    const tabData = next[tab]
    if (!tabData || !Array.isArray(tabData[field])) return

    const rows = tabData[field].map((row) => {
      if (!row || typeof row !== 'object') return row
      const nextRow = { ...row }
      if (nextRow._ui && typeof nextRow._ui === 'object') {
        const ui = { ...nextRow._ui }
        delete ui.expanded
        if (Object.keys(ui).length) nextRow._ui = ui
        else delete nextRow._ui
      }
      return nextRow
    })

    next = { ...next, [tab]: { ...tabData, [field]: rows } }
  })

  return next
}

function setRowExpanded(row, expanded) {
  const expandedClass = row.dataset.kubikRepeaterExpandedClass || 'kubik-widget-expanded'
  row.classList.toggle(expandedClass, expanded)
  row.dataset.kubikRepeaterExpandedValue = expanded ? 'true' : 'false'

  const app = stimulusApplication()
  if (!app) return
  const repeater = app.getControllerForElementAndIdentifier(row, 'kubik-repeater')
  if (repeater) repeater.expandedValue = expanded
}

function collapseAllLinkRows(frame) {
  frame.querySelectorAll(ROW_SELECTOR).forEach((row) => {
    if (row.dataset.kubikRepeaterExpandedValue === 'true') return
    setRowExpanded(row, false)
  })
}

export function applyLinksRepeaterRowState(frame) {
  if (!frame?.querySelector?.(EXPANDABLE_REPEATER_SELECTOR)) return

  if (frame[EXPAND_LAST_ROW_FLAG]) {
    frame[EXPAND_LAST_ROW_FLAG] = false
    const rows = [...frame.querySelectorAll(ROW_SELECTOR)]
    rows.forEach((row, index) => setRowExpanded(row, index === rows.length - 1))
    return
  }

  collapseAllLinkRows(frame)
}

function scanLinksRepeaterFrames(scope = document) {
  scope.querySelectorAll('turbo-frame.kubik-wysiwyg-component').forEach((frame) => {
    requestAnimationFrame(() => applyLinksRepeaterRowState(frame))
  })
}

function patchKubikRepeaterConnect() {
  if (KubikRepeaterController.__kubikLinksRepeaterCollapsedConnect) return

  const previousConnect = KubikRepeaterController.prototype.connect
  KubikRepeaterController.prototype.connect = function connectCollapsedLinksRepeaterRow() {
    if (isExpandableRepeaterRow(this.element)) {
      const expandedClass = this.expandedClass || 'kubik-widget-expanded'
      const expandedFromServer =
        this.element.dataset.kubikRepeaterExpandedValue === 'true' ||
        this.element.classList.contains(expandedClass)
      this.expandedValue = expandedFromServer
      this.element.classList.toggle(expandedClass, expandedFromServer)
      return
    }
    return previousConnect.call(this)
  }

  KubikRepeaterController.__kubikLinksRepeaterCollapsedConnect = true
}

function patchKubikWidgetGetNewWidget() {
  if (KubikWidgetController.__kubikLinksRepeaterCollapsedGetNewWidget) return

  const wrapped = KubikWidgetController.prototype.getNewWidget
  KubikWidgetController.prototype.getNewWidget = function kubikCollapsedLinksRepeaterGetNewWidget() {
    normalizeWidgetLinksRepeaterData(this)

    const frame = this.element
    const appendExpand = Boolean(frame?.[EXPAND_LAST_ROW_FLAG])
    const hasLinksRepeater = typeof this.setLinksRowExpanded === 'function'

    if (hasLinksRepeater && frame && !appendExpand) {
      frame.querySelectorAll(ROW_SELECTOR).forEach((row) => {
        row.classList.remove('kubik-widget-expanded')
      })
      this.dataValue = stripLinksExpandedFromDataValue(this.dataValue, this.setupValue)
    }

    return wrapped.call(this)
  }

  KubikWidgetController.__kubikLinksRepeaterCollapsedGetNewWidget = true
}

function patchAppendLinksRow() {
  const append = KubikWidgetController.prototype.appendLinksRow
  if (!append || append.__kubikAppendLinksRowPatched) return

  const wrapped = append
  function appendLinksRowExpandAfterRefresh(event) {
    normalizeWidgetLinksRepeaterData(this)
    this.element[EXPAND_LAST_ROW_FLAG] = true
    return wrapped.call(this, event)
  }
  appendLinksRowExpandAfterRefresh.__kubikAppendLinksRowPatched = true
  KubikWidgetController.prototype.appendLinksRow = appendLinksRowExpandAfterRefresh
}

function patchRepeaterToggle(methodName, patchKey) {
  const toggle = KubikWidgetController.prototype[methodName]
  if (!toggle || toggle[patchKey]) return

  const wrapped = toggle
  function toggleWithoutPersistingExpand(event) {
    const { expanded } = event.detail || {}
    if (expanded === true) return
    return wrapped.call(this, event)
  }
  toggleWithoutPersistingExpand[patchKey] = true
  KubikWidgetController.prototype[methodName] = toggleWithoutPersistingExpand
}

function patchAppendDataAttributesRow() {
  const append = KubikWidgetController.prototype.appendDataAttributesRow
  if (!append || append.__kubikAppendDataAttributesRowPatched) return

  const wrapped = append
  function appendDataAttributesRowExpandAfterRefresh(event) {
    this.element[EXPAND_LAST_ROW_FLAG] = true
    return wrapped.call(this, event)
  }
  appendDataAttributesRowExpandAfterRefresh.__kubikAppendDataAttributesRowPatched = true
  KubikWidgetController.prototype.appendDataAttributesRow = appendDataAttributesRowExpandAfterRefresh
}

export function applyLinksRepeaterCollapsedOnLoad() {
  patchKubikRepeaterConnect()
  patchKubikWidgetGetNewWidget()
  patchAppendLinksRow()
  patchAppendDataAttributesRow()
  patchRepeaterToggle('linksRepeaterToggle', '__kubikLinksRepeaterTogglePatched')
  patchRepeaterToggle('dataAttributesRepeaterToggle', '__kubikDataAttributesRepeaterTogglePatched')

  scanLinksRepeaterFrames()

  document.addEventListener('turbo:load', () => scanLinksRepeaterFrames())
  document.addEventListener('turbo:frame-load', (event) => {
    if (event.target instanceof Element) scanLinksRepeaterFrames(event.target)
  })

  if (document.__kubikLinksRepeaterCollapsedStreamPatched) return
  document.__kubikLinksRepeaterCollapsedStreamPatched = true

  document.addEventListener(
    'turbo:before-stream-render',
    (event) => {
      const { render } = event.detail
      if (typeof render !== 'function') return
      event.detail.render = (streamElement) => {
        render(streamElement)
        requestAnimationFrame(() => scanLinksRepeaterFrames())
      }
    },
    { capture: true },
  )
}