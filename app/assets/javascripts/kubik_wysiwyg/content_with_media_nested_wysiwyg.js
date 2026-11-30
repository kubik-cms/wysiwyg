const LIST_TOOLBAR_ACTIONS = [
  { command: 'insertUnorderedList', label: 'Bullet list', icon: 'format_list_bulleted', ordered: false },
  { command: 'insertOrderedList', label: 'Numbered list', icon: 'format_list_numbered', ordered: true },
]

const CONTENT_WITH_MEDIA_FRAME =
  'turbo-frame.kubik-wysiwyg-component[data-kubik-widget-setup-value*="content_with_media"]'

const WYSIWYG_EDITOR_SELECTOR = '.input.input-wysiwyg[contenteditable="true"]'

const GRAMMARLY_DISABLE_ATTRS = {
  'data-gramm': 'false',
  'data-gramm_editor': 'false',
  'data-enable-grammarly': 'false',
  'data-lt-installed': 'false',
}

function disableThirdPartyAssistants(editor) {
  Object.entries(GRAMMARLY_DISABLE_ATTRS).forEach(([name, value]) => {
    editor.setAttribute(name, value)
  })
}

function runEditorCommand(editor, command) {
  editor.focus()
  document.execCommand(command, false, null)
  editor.dispatchEvent(new Event('input', { bubbles: true }))
}

function selectionBlocks(editor) {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || !editor.contains(selection.anchorNode)) return []

  const range = selection.getRangeAt(0)
  const blocks = []
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (node.nodeName !== 'P' && node.nodeName !== 'DIV' && node.nodeName !== 'LI') {
        return NodeFilter.FILTER_SKIP
      }
      if (!range.intersectsNode(node)) return NodeFilter.FILTER_SKIP
      return NodeFilter.FILTER_ACCEPT
    },
  })

  while (walker.nextNode()) blocks.push(walker.currentNode)
  if (blocks.length === 0 && editor.childNodes.length > 0) {
    const fallback = document.createElement('p')
    if (editor.textContent.trim() === '') {
      editor.appendChild(fallback)
    } else if (range.commonAncestorContainer === editor) {
      fallback.textContent = editor.textContent
      editor.textContent = ''
      editor.appendChild(fallback)
    }
    blocks.push(fallback)
    selection.selectAllChildren(fallback)
  }

  return blocks
}

function toggleListManually(editor, ordered) {
  const blocks = selectionBlocks(editor)
  if (blocks.length === 0) return false

  const parent = blocks[0].parentNode || editor
  const anchor = blocks[0]
  const list = document.createElement(ordered ? 'ol' : 'ul')

  blocks.forEach((block) => {
    const li = document.createElement('li')
    while (block.firstChild) li.appendChild(block.firstChild)
    if (!li.textContent.trim()) li.appendChild(document.createElement('br'))
    list.appendChild(li)
  })

  parent.insertBefore(list, anchor)
  blocks.forEach((block) => block.remove())

  editor.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}

function applyListCommand(editor, action) {
  disableThirdPartyAssistants(editor)
  editor.focus()
  if (runEditorCommand(editor, action.command)) return
  toggleListManually(editor, action.ordered)
}

function bindListToolbar(toolbar, editor) {
  if (toolbar.dataset.listToolsBound === 'true') return
  toolbar.dataset.listToolsBound = 'true'

  toolbar.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest('[data-kubik-list-command]')
      if (!button || !toolbar.contains(button)) return

      event.preventDefault()
      event.stopPropagation()

      const command = button.dataset.kubikListCommand
      const action = LIST_TOOLBAR_ACTIONS.find((item) => item.command === command)
      if (!action) return

      applyListCommand(editor, action)
    },
    true,
  )
}

function appendListTools(toolbar, editor) {
  if (toolbar.dataset.listToolsEnhanced === 'true') return
  toolbar.dataset.listToolsEnhanced = 'true'

  bindListToolbar(toolbar, editor)

  LIST_TOOLBAR_ACTIONS.forEach((action) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'kubik-wysiwyg-rich-text-field__tool'
    button.dataset.kubikListCommand = action.command
    button.title = action.label
    button.setAttribute('aria-label', action.label)
    button.innerHTML = `<span class="material-symbols-outlined" aria-hidden="true">${action.icon}</span>`
    toolbar.appendChild(button)
  })
}

function contentWithMediaFrames(root = document) {
  const frames = new Set()

  if (root instanceof Element) {
    if (root.matches(CONTENT_WITH_MEDIA_FRAME)) frames.add(root)
    root.querySelectorAll(CONTENT_WITH_MEDIA_FRAME).forEach((frame) => frames.add(frame))
  } else if (root instanceof Document) {
    root.querySelectorAll(CONTENT_WITH_MEDIA_FRAME).forEach((frame) => frames.add(frame))
  }

  return [...frames]
}

function wysiwygEditorsInScope(root = document) {
  const editors = []

  if (root instanceof Element && root.matches(WYSIWYG_EDITOR_SELECTOR)) editors.push(root)
  if (root instanceof Element || root instanceof Document) {
    root.querySelectorAll(WYSIWYG_EDITOR_SELECTOR).forEach((editor) => editors.push(editor))
  }

  return editors
}

function ensureListToolsForEditor(editor, attempt = 0) {
  const frame = editor.closest('turbo-frame.kubik-wysiwyg-component')
  if (!frame || !frame.matches(CONTENT_WITH_MEDIA_FRAME)) return

  disableThirdPartyAssistants(editor)

  const shell = editor.closest('.kubik-wysiwyg-rich-text-field')
  const toolbar = shell?.querySelector('.kubik-wysiwyg-rich-text-field__toolbar')
  if (!toolbar) {
    if (attempt < 15) requestAnimationFrame(() => ensureListToolsForEditor(editor, attempt + 1))
    return
  }

  appendListTools(toolbar, editor)
}

function enhanceContentWithMediaListToolbars(root = document) {
  contentWithMediaFrames(root).forEach((frame) => {
    wysiwygEditorsInScope(frame).forEach((editor) => ensureListToolsForEditor(editor))
  })

  wysiwygEditorsInScope(root).forEach((editor) => ensureListToolsForEditor(editor))
}

export default function applyContentWithMediaNestedWysiwygEnhancements() {
  const scan = () => enhanceContentWithMediaListToolbars()

  document.addEventListener('turbo:load', scan)
  document.addEventListener('turbo:frame-load', (event) => {
    if (event.target instanceof Element) enhanceContentWithMediaListToolbars(event.target)
  })

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return
        enhanceContentWithMediaListToolbars(node)
      })
    })
  })
  observer.observe(document.body, { childList: true, subtree: true })
  scan()
}