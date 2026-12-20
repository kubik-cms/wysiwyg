## [Unreleased]

## [0.2.15] - 2026-12-20

### Added

- `Kubik::Wysiwyg::WidgetData` — legacy widget tab/repeater/link/resource normalization for Kubik admin; wired into `WysiwygWidgetComponent` and `Common::Repeater`.
- `KubikWysiwyg.config.register_widget_admin_data_normalizer` for host-specific widget prep.

### Fixed

- `Kubik::WysiwygAutocomplete.apply_filter` always uses `wysiwyg_autocomplete_filter` when defined (including blank `q`), so media-library document pickers list recent files without typing.

### Ruby gem

- Bump **kubik_wysiwyg** to **0.2.15**.

## [0.2.14] - 2026-12-20

### Added

- Host admin persistence (package + Sprockets): `applyKubikWysiwygRichTextParagraphFixes`, `applyKubikWysiwygWidgetSaveFixes`, `applyLinksRepeaterCollapsedOnLoad`; record-list autocomplete expand folded into `applyRecordListWidgetAdminEnhancements`.
- `Kubik::Wysiwyg::RichTextHTML.normalize` (Ruby, pairs with `normalizeRichTextHtml` in JS).
- Links/data-attributes repeater rows render collapsed; expansion is client-side only.

### Package

- Bump `@kubik-cms/wysiwyg` to **0.1.33**. Run `cd package && npm run build`, then `bin/kubik-gems sync --link-js`.

### Ruby gem

- Bump **kubik_wysiwyg** to **0.2.14**.

## [0.2.13] - 2026-12-20

### Added

- Shared widget inline WYSIWYG helpers: `widgetContentWysiwygSanitize`, `contentTabWysiwygSanitize`, `contentWysiwygField` (package + `kubik_wysiwyg/widget_content_wysiwyg_sanitize.js`). Aligns Editor.js save rules with Ruby rich-text sanitization.

### Package

- Bump `@kubik-cms/wysiwyg` to **0.1.32**. Run `cd package && npm run build`, then `bin/kubik-gems sync --link-js` in host apps.

### Ruby gem

- Bump **kubik_wysiwyg** to **0.2.13**.

## [0.2.12] - 2026-12-16

### Fixed

- Widget media picker: copying gallery `additional_info` into tab fields (`alt_text`, caption, credit) now extracts plain text from Editor.js payloads (as stored on **kubik_media_library** uploads) and skips empty values, so empty gallery metadata no longer pastes raw JSON into CTA / content-with-media / media-widget fields.

### Package

- Bump `@kubik-cms/wysiwyg` to **0.1.31** (`gallery_metadata_plain_text.js`, `KubikWidgetController`). Run `cd package && npm run build`, then `bin/kubik-gems sync --link-js` in host apps.

### Ruby gem

- Bump **kubik_wysiwyg** to **0.2.12** (Ruby-only hosts: `bundle update kubik_wysiwyg`; admin JS comes from the npm bundle above).

## [0.2.11] - 2026-11-30

### Added

- Content with media: `defineContentWithMediaBlock`, `WysiwygRenderer::ContentWithMedia`, default partial, nested WYSIWYG list toolbar, generator `kubik:wysiwyg_content_with_media`, and `KubikWysiwyg.configure` `content_with_media` hash.
- `Kubik::Wysiwyg::FormattedContentStyles` and `config.paragraph_styles` API.

### Changed

- Host record-list admin fork merged into gem Sprockets asset `kubik_wysiwyg/record_listing_block.js`.

### Package

- **No `@kubik-cms/wysiwyg` npm bump** for this release (record list / content-with-media admin blocks ship as gem Sprockets assets). Publish **@kubik-cms/wysiwyg@0.1.30** separately when `package/src` changes from the prior npm release are ready to go out.

## [0.2.10] - 2026-11-06

### Added

- Expandable navigable-link and links-repeater field templates, admin drag/inline-link JS, and Dart Sass `admin_sass_entry`.
- `KubikWysiwyg::LinkStyle` adapter for host brand style labels.
- Record-list source select blank-option handling and default active tab support.

### Package

- Bump `@kubik-cms/wysiwyg` to **0.1.30**.

### Added

- `Kubik::Wysiwyg::LinkResolver` and nav-link snapshot helpers for resolving WYSIWYG link rows (URL, navigation ref, stale/broken flags).
- Editor fields: `simple_link`, `links_repeater_input`, and `title_with_heading_level` ViewComponents.
- Inline `KubikLinkTool` and navigable link panel HTML for the admin editor package.
- Tests for link resolution (`test/kubik/wysiwyg/link_resolver_test.rb`).

### Changed

- Repeater item styles (`_repeater.scss`) use `--kubik-repeater-*` custom properties; `.kubik-wysiwyg-repeated-item__compact` overrides density (header padding, summary type).
- Navigable link field markup and Stimulus wiring aligned with **kubik_navigation** navigable link editor.
- Tabbed content, field binding, visibility, and shared field chrome (select/text input/navigable link).
- Field presets and widget controller behaviour; `_field_styles.scss` updates.
- Rebuilt `@kubik-cms/wysiwyg` dist (`package/dist/*`).

### Package

- Bump `@kubik-cms/wysiwyg` to **0.1.29**, `npm run build` in `package/`, then `bin/kubik-gems sync --link-js` in host apps.

### Ruby gem

- Bump `kubik_wysiwyg` gemspec patch (currently **0.2.9**); host apps: `bundle update kubik_wysiwyg`.

## [0.2.9] - 2026-11-04

### Added

- Record list block, `WysiwygRenderer::RecordListing`, and record-list model configuration for DB-backed listing widgets.
- Resource reference block for pickable CMS records in the editor.
- Rails generators `kubik:wysiwyg_block` and `kubik:wysiwyg_record_list` with host-app checklist docs.
- Widget field presets, conditional visibility, and field binding for tabbed editor fields.
- Navigable link field component and Stimulus navigable picker (optional kubik_navigation integration).
- `Wysiwyg.applyRecordListWidgetAdminEnhancements()`, record list admin JS, and `_record_list_widget` styles.
- WYSIWYG autocomplete and pickable helpers; agent docs (`docs/AGENTS.md`, `FIELD_PRESETS.md`, `GENERATORS.md`).

### Package

- `@kubik-cms/wysiwyg` **0.1.28** (rebuild `package/` and run `bin/kubik-gems sync --link-js` in host apps).

### Changed

- Widget loading, tabbed content layout, and media-type field refresh in the admin editor.

## [0.2.8] - 2026-10-13

### Added

- `KubikNavigableLinkTool` inline tool and toolbar entry for navigation/resource/url links. Optional; hyperlink still works without kubik_navigation.

## [0.1.0] - 2022-07-26

- Initial release
