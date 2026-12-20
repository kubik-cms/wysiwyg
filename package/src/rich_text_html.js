const INLINE_TAGS = new Set(['B', 'STRONG', 'EM', 'I', 'U', 'A', 'SPAN', 'SUB', 'SUP'])

function significantSibling(node, direction) {
  let sibling = direction === 'prev' ? node.previousSibling : node.nextSibling
  while (sibling && sibling.nodeType === Node.TEXT_NODE && !String(sibling.textContent ?? '').trim()) {
    sibling = direction === 'prev' ? sibling.previousSibling : sibling.nextSibling
  }
  return sibling
}

function mergeRootInlineNodes(root) {
  let moved = true
  while (moved) {
    moved = false
    for (const child of [...root.childNodes]) {
      if (child.nodeType !== Node.ELEMENT_NODE || !INLINE_TAGS.has(child.tagName)) continue

      const prev = significantSibling(child, 'prev')
      if (prev?.nodeName === 'P') {
        prev.appendChild(child)
        moved = true
        break
      }

      const next = significantSibling(child, 'next')
      if (next?.nodeName === 'P') {
        next.insertBefore(child, next.firstChild)
        moved = true
        break
      }

      const p = document.createElement('p')
      child.replaceWith(p)
      p.appendChild(child)
      moved = true
      break
    }
  }
}

function wrapLooseTextNodes(root) {
  for (const node of [...root.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue
    if (!String(node.textContent ?? '').trim()) {
      node.remove()
      continue
    }

    const prev = significantSibling(node, 'prev')
    if (prev?.nodeName === 'P') {
      prev.appendChild(document.createTextNode(node.textContent))
      node.remove()
      continue
    }

    const next = significantSibling(node, 'next')
    if (next?.nodeName === 'P') {
      next.insertBefore(document.createTextNode(node.textContent), next.firstChild)
      node.remove()
      continue
    }

    const p = document.createElement('p')
    p.textContent = node.textContent
    node.replaceWith(p)
  }
}

/** Normalize widget inline WYSIWYG HTML (paragraphs, loose text, root inlines). */
export function normalizeRichTextHtml(html) {
  const raw = String(html ?? '').trim()
  if (!raw) return ''

  const root = document.createElement('div')
  root.innerHTML = raw

  root.querySelectorAll('div').forEach((div) => {
    if (div.querySelector('p, ul, ol, blockquote, table')) return
    const p = document.createElement('p')
    while (div.firstChild) p.appendChild(div.firstChild)
    div.replaceWith(p)
  })

  mergeRootInlineNodes(root)
  wrapLooseTextNodes(root)

  return root.innerHTML.trim()
}