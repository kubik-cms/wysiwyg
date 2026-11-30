import Header from '@editorjs/header'
import NestedList from '@editorjs/nested-list'
import Underline from '@editorjs/underline'
import Embed from '@editorjs/embed'
import Quote from '@editorjs/quote'

import { DEFAULT_INLINE_TOOLBAR, WIDGET_INLINE_TOOLBAR } from './inline_toolbar'
import KubikLinkTool from './kubik_link_tool'
import { createKubikParagraphClass } from './kubik_paragraph'

/**
 * Standard Editor.js block/inline tools shared across Kubik host apps.
 * Merge with app-specific widget tools in wysiwyg_tools.js.
 *
 * paragraphStyles — optional list of { key, label, cssClass } shown in the default
 * paragraph block settings (similar to header levels).
 */
export function buildBaseEditorTools({
  widgetInlineToolbar = WIDGET_INLINE_TOOLBAR,
  richInlineToolbar = DEFAULT_INLINE_TOOLBAR,
  paragraphStyles = [],
} = {}) {
  const ParagraphTool = createKubikParagraphClass({ styles: paragraphStyles })

  return {
    paragraph: {
      class: ParagraphTool,
      inlineToolbar: widgetInlineToolbar,
      config: paragraphStyles.length ? { styles: paragraphStyles } : {},
    },
    kubikLink: {
      class: KubikLinkTool,
    },
    embed: {
      class: Embed,
      config: {
        services: {
          youtube: true,
          vimeo: true,
          twitter: true,
          instagram: true,
        },
      },
    },
    header: {
      class: Header,
      config: {
        placeholder: 'Add header text',
        levels: [2, 3, 4, 5, 6],
        defaultLevel: 2,
      },
      inlineToolbar: richInlineToolbar,
    },
    nested_list: {
      class: NestedList,
      inlineToolbar: richInlineToolbar,
    },
    quote: {
      class: Quote,
      inlineToolbar: richInlineToolbar,
      shortcut: 'CMD+SHIFT+O',
      config: {
        quotePlaceholder: 'Enter a quote',
        captionPlaceholder: "Quote's author",
      },
    },
    underline: Underline,
  }
}
