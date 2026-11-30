import Wysiwyg from '@kubik-cms/wysiwyg';
import mediaManagementFields from 'kubik_wysiwyg/media_management_fields';

const { defineBlock, presets } = Wysiwyg;

const DEFAULT_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" height="48" viewBox="0 -960 960 960" width="48"><path d="M120-160v-60h720v60H120Zm0-580v-60h720v60H120Zm60 409q-24 0-42-18t-18-42v-178q0-24 18-42t42-18h600q24 0 42 18t18 42v178q0 24-18 42t-42 18H180Zm0-60h600v-178H180v178Zm0-178v178-178Z"/></svg>';

const contentWysiwygSanitize = {
  br: true,
  p: true,
  ul: true,
  ol: true,
  li: true,
  b: true,
  strong: true,
  i: true,
  em: true,
  u: true,
  a: {
    href: true,
    target: true,
    rel: true,
    'data-kubik-nav': true,
    'data-kubik-link-style': true,
  },
};

const DEFAULT_APPEARANCES = [
  { value: 'plain', label: 'Plain (no box)' },
  { value: 'boxed_default', label: 'Boxed — default' },
  { value: 'boxed_brown', label: 'Boxed — brown' },
  { value: 'boxed_purple', label: 'Boxed — purple' },
  { value: 'boxed_ghost', label: 'Boxed — ghost' },
];

const DEFAULT_MEDIA_LAYOUTS = [
  {
    value: 'full-column',
    label: 'Beside all content (title, intro, and body)',
  },
  {
    value: 'with-body',
    label: 'Title and intro above; image beside body',
  },
];

/**
 * Content with media widget factory for host apps.
 */
export default function defineContentWithMediaBlock({
  toolbox = { title: 'Content with media', icon: DEFAULT_ICON },
  appearances = DEFAULT_APPEARANCES,
  mediaLayouts = DEFAULT_MEDIA_LAYOUTS,
  mediaStyleOptions = [],
  contentLinks = { maxItems: 4 },
  linkStyleOptions,
  settingsExtras = [],
} = {}) {
  const icon = toolbox.icon || DEFAULT_ICON;
  const linkRepeater = presets.linksRepeater({
    label: 'Link',
    maxItems: contentLinks.maxItems || 4,
    styleOptions: linkStyleOptions || [],
  });

  const mediaFields = [...mediaManagementFields()];
  if (mediaStyleOptions.length > 0) {
    mediaFields.push({
      name: 'media_style',
      label: 'Image frame',
      type: 'select',
      section: 'fields',
      include_blank: false,
      default: 'default',
      options: mediaStyleOptions,
      visible_when: { field: 'media_type', eq: 'image' },
    });
  }
  mediaFields.push(
    {
      name: 'media_layout',
      label: 'Image placement',
      type: 'select',
      section: 'fields',
      include_blank: false,
      default: 'full-column',
      options: mediaLayouts,
      visible_when: { field: 'media_type', eq: 'image' },
    },
    {
      name: 'media_fill',
      label: 'Image height (desktop)',
      type: 'select',
      section: 'fields',
      include_blank: false,
      default: 'fill',
      options: [
        { value: 'fill', label: 'Fill column height (crop to match text)' },
        { value: 'natural', label: 'Natural height (top-aligned with text)' },
      ],
      visible_when: { field: 'media_type', eq: 'image' },
    },
  );

  return defineBlock({
    toolbox: { title: toolbox.title, icon },
    sanitize: {
      content: {
        intro: contentWysiwygSanitize,
        body: contentWysiwygSanitize,
      },
    },
    widgetConfig: {
      widget_name: 'content_with_media',
      icon,
      tabs: [
        {
          name: 'content',
          label: 'Content',
          fields: [
            ...presets.titleWithHeadingLevel({ titleName: 'title', levelName: 'title_header_level' }),
            { name: 'intro', label: 'Intro', type: 'wysiwyg', hint: 'Bold, italic, underline, links, and lists.' },
            {
              name: 'body',
              label: 'Body',
              type: 'wysiwyg',
              hint: 'Bold, italic, underline, links, and lists. Press Enter for a new paragraph.',
            },
            linkRepeater,
          ],
        },
        {
          name: 'media',
          label: 'Media',
          sections: presets.thumbAndFieldsSections(),
          fields: mediaFields,
        },
        presets.settingsTab({
          layouts: [],
          extras: [
            {
              name: 'appearance',
              label: 'Style',
              type: 'select',
              include_blank: false,
              default: 'plain',
              options: appearances,
            },
            {
              name: 'media_position',
              label: 'Media position',
              type: 'select',
              include_blank: false,
              default: 'left',
              options: [
                { value: 'left', label: 'Left' },
                { value: 'right', label: 'Right' },
              ],
            },
            ...presets.standardSettingsExtras().slice(1),
            ...settingsExtras,
          ],
        }),
      ],
    },
  });
}