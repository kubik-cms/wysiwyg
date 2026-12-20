import KubikWidgetController from "./controllers/kubik_widget_controller"
import KubikRepeaterController from "./controllers/kubik_repeater_controller"
import KubikKeyValueRepeaterController from "./controllers/kubik_key_value_repeater_controller"
import KubikAutocompleteController from "./controllers/kubik_autocomplete_controller"
import PluginFactory from "./plugins/plugin_factory"
import { defineBlock } from "./define_block"
import { presets } from "./block_presets"
import { defineRecordListBlock } from "./record_list_block"
import { defineResourceReferenceBlock } from "./resource_reference_block"
import { DEFAULT_INLINE_TOOLBAR, WIDGET_INLINE_TOOLBAR } from "./editor/inline_toolbar"
import { ensureEditorJsInlineIcons } from "./editor/editor_icons"
import { buildBaseEditorTools } from "./editor/base_editor_tools"
import KubikLinkTool from "./editor/kubik_link_tool"
import {
  defineStyledParagraphTool,
  buildStyledParagraphToolEntries,
} from "./editor/styled_paragraph_tool"
import {
  defineContentSectionTool,
  buildContentSectionToolEntry,
} from "./editor/content_section_tool"
import { createKubikParagraphClass } from "./editor/kubik_paragraph"
import {
  STYLED_PARAGRAPH_ICON,
  CONTENT_SECTION_ICON,
} from "./editor/content_block_icons"
import {
  resolveStyleFromData,
  styleLabel,
  applyStyleEditorHints,
} from "./editor/paragraph_style_registry"
import { applyRecordListWidgetAdminEnhancements } from "./admin/record_list_widget_admin"
import {
  applyKubikWysiwygRichTextParagraphFixes,
  flushWysiwygFieldsFromDom,
} from "./admin/rich_text_paragraph_admin"
import {
  applyKubikWysiwygWidgetSaveFixes,
  extractIframeSrc,
  flushWidgetFormFieldsFromDom,
  normalizePodcastWidgetData,
} from "./admin/widget_save_admin"
import {
  applyLinksRepeaterCollapsedOnLoad,
  applyLinksRepeaterRowState,
  normalizeWidgetLinksRepeaterData,
  stripLinksExpandedFromDataValue,
} from "./admin/links_repeater_collapsed_on_load"
import applyKubikWysiwygWidgetLoading from "./admin/widget_loading"
import installMediaTypeChangeRefresh from "./admin/media_type_field_refresh"
import { normalizeRichTextHtml } from "./rich_text_html"
import * as fieldPresets from "./field_presets"
import {
  widgetContentWysiwygSanitize,
  contentTabWysiwygSanitize,
  contentWysiwygField,
  DEFAULT_CONTENT_WYSIWYG_HINT,
} from "./widget_content_wysiwyg_sanitize"

export default {
  KubikLinkTool,
  KubikWidgetController,
  KubikRepeaterController,
  KubikKeyValueRepeaterController,
  PluginFactory,
  KubikAutocompleteController,
  defineBlock,
  defineRecordListBlock,
  defineResourceReferenceBlock,
  presets,
  DEFAULT_INLINE_TOOLBAR,
  WIDGET_INLINE_TOOLBAR,
  ensureEditorJsInlineIcons,
  buildBaseEditorTools,
  defineStyledParagraphTool,
  buildStyledParagraphToolEntries,
  defineContentSectionTool,
  buildContentSectionToolEntry,
  createKubikParagraphClass,
  STYLED_PARAGRAPH_ICON,
  CONTENT_SECTION_ICON,
  resolveStyleFromData,
  styleLabel,
  applyStyleEditorHints,
  applyRecordListWidgetAdminEnhancements,
  applyKubikWysiwygRichTextParagraphFixes,
  applyKubikWysiwygWidgetSaveFixes,
  applyLinksRepeaterCollapsedOnLoad,
  applyLinksRepeaterRowState,
  normalizeWidgetLinksRepeaterData,
  stripLinksExpandedFromDataValue,
  flushWysiwygFieldsFromDom,
  flushWidgetFormFieldsFromDom,
  normalizePodcastWidgetData,
  extractIframeSrc,
  applyKubikWysiwygWidgetLoading,
  installMediaTypeChangeRefresh,
  normalizeRichTextHtml,
  fieldPresets,
  widgetContentWysiwygSanitize,
  contentTabWysiwygSanitize,
  contentWysiwygField,
  DEFAULT_CONTENT_WYSIWYG_HINT,
}

export {
  KubikLinkTool,
  KubikWidgetController,
  KubikRepeaterController,
  KubikKeyValueRepeaterController,
  PluginFactory,
  KubikAutocompleteController,
  defineBlock,
  defineRecordListBlock,
  defineResourceReferenceBlock,
  presets,
  DEFAULT_INLINE_TOOLBAR,
  WIDGET_INLINE_TOOLBAR,
  ensureEditorJsInlineIcons,
  buildBaseEditorTools,
  defineStyledParagraphTool,
  buildStyledParagraphToolEntries,
  defineContentSectionTool,
  buildContentSectionToolEntry,
  createKubikParagraphClass,
  STYLED_PARAGRAPH_ICON,
  CONTENT_SECTION_ICON,
  resolveStyleFromData,
  styleLabel,
  applyStyleEditorHints,
  applyRecordListWidgetAdminEnhancements,
  applyKubikWysiwygRichTextParagraphFixes,
  applyKubikWysiwygWidgetSaveFixes,
  applyLinksRepeaterCollapsedOnLoad,
  applyLinksRepeaterRowState,
  normalizeWidgetLinksRepeaterData,
  stripLinksExpandedFromDataValue,
  flushWysiwygFieldsFromDom,
  flushWidgetFormFieldsFromDom,
  normalizePodcastWidgetData,
  extractIframeSrc,
  applyKubikWysiwygWidgetLoading,
  installMediaTypeChangeRefresh,
  normalizeRichTextHtml,
  fieldPresets,
  widgetContentWysiwygSanitize,
  contentTabWysiwygSanitize,
  contentWysiwygField,
  DEFAULT_CONTENT_WYSIWYG_HINT,
}
