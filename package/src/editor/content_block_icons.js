/** Default toolbox icons for Kubik content blocks (Material-style, 20px). */

export const STYLED_PARAGRAPH_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 -960 960 960" width="20"><path d="M200-120v-760h560v760H200Zm60-60h440v-640H260v640Zm79.769-180H400v-80h-60.231v80Zm120 0h140v-80H459.769v80Zm-120-140H400v-80h-60.231v80Zm120 0h140v-80H459.769v80Z"/></svg>'

export const CONTENT_SECTION_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 -960 960 960" width="20"><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm120-120h320v-80H320v80Zm0-160h320v-80H320v80Z"/></svg>'

/** Block settings icons (Editor.js header settings pattern, 24px). */
export const PARAGRAPH_STYLE_DEFAULT_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M6 7H18M6 12H18M6 17H14"/></svg>'

export const PARAGRAPH_STYLE_INTRO_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M6 8H18M6 13H18M6 18H12"/></svg>'

export const PARAGRAPH_STYLE_SCRIPT_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M8 7C8 7 9.5 5 12 5C15.5 5 17 7.5 17 10C17 15 12 17 12 17"/><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M9 17H15"/></svg>'

export function paragraphStyleSettingIcon(style) {
  if (!style) return PARAGRAPH_STYLE_DEFAULT_ICON
  if (style.editorIcon) return style.editorIcon

  switch (String(style.key || '').toLowerCase()) {
    case 'intro':
      return PARAGRAPH_STYLE_INTRO_ICON
    case 'script':
    case 'handwriting':
      return PARAGRAPH_STYLE_SCRIPT_ICON
    default:
      return PARAGRAPH_STYLE_DEFAULT_ICON
  }
}