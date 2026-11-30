import Wysiwyg from '@kubik-cms/wysiwyg';

const { defineBlock, presets } = Wysiwyg;

function activeAdminPath() {
  const meta = document.querySelector("meta[name='active-admin-path']");
  return meta?.content || '/admin';
}

function normalizeSearchPath(adminSearchPath) {
  const base = activeAdminPath().replace(/\/$/, '');
  let path = adminSearchPath.startsWith('/') ? adminSearchPath : `/${adminSearchPath}`;
  if (!path.startsWith(base)) {
    path = `${base}${path}`;
  }
  if (!path.endsWith('/wysiwyg_search')) {
    path = `${path.replace(/\/$/, '')}/wysiwyg_search`;
  }
  return path;
}

function defaultRecordItemFields(model, adminSearchPath) {
  return [
    {
      name: 'record',
      label: 'Record',
      model,
      type: 'resource',
      src: normalizeSearchPath(adminSearchPath),
      section: 'thumb',
    },
  ];
}

/** Content tab: title + title heading level (paired), intro, link fields, optional extras. */
export function recordListContentTab({
  titleHeadingLevels,
  defaultTitleHeadingLevel = 'h2',
  contentLinks = 'default',
  contentTabExtraFields = [],
} = {}) {
  const introAndLinks = presets.contentTab([], { links: contentLinks }).fields.filter(
    (field) => field.name !== 'title',
  );

  const titleHeadingLevelFields = presets.titleWithHeadingLevel({
    titleName: 'title',
    levelName: 'title_header_level',
    ...(titleHeadingLevels ? { levels: titleHeadingLevels } : {}),
    defaultLevel: defaultTitleHeadingLevel,
  });

  return {
    name: 'content',
    label: 'Content',
    fields: [...titleHeadingLevelFields, ...introAndLinks, ...contentTabExtraFields],
  };
}

function recordListSettingsTab({
  layouts = [],
  extras = [],
  layoutDefault,
  layoutIncludeBlank,
} = {}) {
  const fields = [];

  if (layouts.length > 0) {
    fields.push({
      name: 'layout',
      label: 'Layout',
      type: 'select',
      options: layouts,
      ...(layoutDefault != null ? { default: layoutDefault } : {}),
      ...(layoutIncludeBlank === false ? { include_blank: false } : {}),
    });
  }

  fields.push(
    { name: 'additional_classes', type: 'text', label: 'Additional classes' },
    { name: 'element_id', type: 'text', label: 'Element ID' },
    ...extras,
  );

  return { name: 'settings', label: 'Settings', fields };
}

/**
 * Record list blocks with title + heading level on the Content tab.
 * Public default heading remains h2 when unset (see WysiwygRenderer::HeadingTag).
 */
export default function defineAppRecordListBlock({
  toolbox,
  sanitize = { intro: { br: true } },
  widget_name,
  model,
  adminSearchPath,
  itemFields,
  itemSections,
  queries = [],
  layouts = [],
  settingsExtras = [],
  addLabel = 'Add item',
  allowLiveQuery = true,
  allowSnapshot = false,
  titleHeadingLevels,
  defaultTitleHeadingLevel = 'h2',
  contentLinks = 'default',
  contentTabExtraFields = [],
  layoutDefault,
  layoutIncludeBlank,
}) {
  if (toolbox !== false && !toolbox) {
    throw new Error('defineAppRecordListBlock requires toolbox, widget_name, model, and adminSearchPath');
  }
  if (!widget_name || !model || !adminSearchPath) {
    throw new Error('defineAppRecordListBlock requires widget_name, model, and adminSearchPath');
  }

  const fields = (itemFields || defaultRecordItemFields(model, adminSearchPath)).map((field) => {
    if (field.type === 'resource' && !field.src) {
      return { ...field, src: normalizeSearchPath(adminSearchPath) };
    }
    return field;
  });

  const toolboxConfig = toolbox === false ? { title: '', icon: '' } : toolbox;

  return defineBlock({
    toolbox: toolboxConfig,
    sanitize,
    widgetConfig: {
      widget_name,
      widget_model: model,
      icon: toolbox === false ? '' : toolbox.icon,
      tabs: [
        presets.recordListItemsTab({
          model,
          adminSearchPath,
          itemFields: fields,
          ...(itemSections ? { sections: itemSections } : {}),
          addLabel,
          queries,
          allowLiveQuery,
          allowSnapshot,
        }),
        recordListContentTab({
          titleHeadingLevels,
          defaultTitleHeadingLevel,
          contentLinks,
          contentTabExtraFields,
        }),
        recordListSettingsTab({
          layouts,
          extras: settingsExtras,
          layoutDefault,
          layoutIncludeBlank,
        }),
      ],
    },
  });
}