# frozen_string_literal: true

module WysiwygRenderer
  class ContentWithMedia
    include ActionView::Helpers::SanitizeHelper
    include ActionView::Helpers::TagHelper

    def render(data)
      data = Kubik::Wysiwyg::BlockData.strip_ui(data) if defined?(Kubik::Wysiwyg::BlockData)
      view = Kubik::WysiwygContext.view_context
      return "" unless view

      media_tab = data["media"]
      media_tab = media_tab.stringify_keys if media_tab.is_a?(Hash)
      media_html = Kubik::Wysiwyg::ContentWithMedia::MediaMarkup.render_tab(media_tab)
      content = data.is_a?(Hash) ? (data["content"] || {}) : {}
      title = content["title"].to_s
      intro = content["intro"].to_s
      body = content["body"].to_s
      return "" if media_html.blank? && title.blank? && intro.blank? && body.blank?

      settings = (data["settings"] || {}).stringify_keys
      config = KubikWysiwyg.config.content_with_media || {}
      appearance = Kubik::Wysiwyg::ContentWithMedia::Settings.resolve_appearance(
        settings,
        registry: config[:appearances] || Kubik::Wysiwyg::ContentWithMedia::Settings::DEFAULT_APPEARANCES,
        legacy_resolver: config[:legacy_appearance_resolver]
      )
      media_layout = media_tab.is_a?(Hash) ? media_tab["media_layout"].presence : nil
      media_layout = Kubik::Wysiwyg::ContentWithMedia::Settings.normalize_media_layout(media_layout)
      media_fill_raw = media_tab.is_a?(Hash) ? media_tab["media_fill"] : nil
      media_fill = Kubik::Wysiwyg::ContentWithMedia::Settings.normalize_media_fill(media_fill_raw, media_layout)

      partial = config[:render_partial].presence || "kubik/wysiwyg/content_with_media/default"
      links = content_with_media_links(content, view)

      view.render(
        partial: partial,
        locals: {
          title: title,
          title_header_level: content["title_header_level"],
          intro_html: sanitize_rich(intro),
          body_html: sanitize_rich(body),
          links: links,
          media_html: media_html,
          media_position: settings["media_position"].presence || "left",
          presentation: appearance[:presentation],
          theme: appearance[:theme],
          legacy_band: appearance[:legacy_band],
          media_layout: media_layout,
          media_fill: media_fill,
          additional_classes: settings["additional_classes"].to_s.strip,
          element_id: settings["element_id"].to_s.strip,
          wrapper_data: wrapper_data(settings)
        }
      )
    end

    private

    def sanitize_rich(html)
      return "" if html.blank?

      sanitize(html, tags: %w[p br ul ol li b strong i em u a], attributes: %w[href target rel class data-kubik-nav data-kubik-link-style])
    end

    def content_with_media_links(content, _view)
      tab = content.is_a?(Hash) ? content.stringify_keys : {}
      rows = tab.dig("links", "repeated_items") || tab["links"]
      rows = Array(rows).select { |r| r.is_a?(Hash) }
      return [] if rows.empty?

      if defined?(Kubik::Wysiwyg::LinkResolver)
        Kubik::Wysiwyg::LinkResolver.normalize_rows(rows).filter_map { |row| link_row_to_hash(row) }
      else
        rows.filter_map { |row| link_row_to_hash(row.stringify_keys) }
      end
    end

    def link_row_to_hash(row)
      row = row.stringify_keys if row.respond_to?(:stringify_keys)
      url = row["url"].presence || row["href"].presence
      text = row["text"].presence || row["link_text"].presence
      return if url.blank? && text.blank?

      { text: text, url: url, target: row["target"], rel: row["rel"], style: row["style"] }.compact
    end

    def wrapper_data(settings)
      settings = (settings || {}).stringify_keys
      attrs = settings["data_attributes"]
      return {} unless attrs.is_a?(Array)

      attrs.each_with_object({}) do |pair, hash|
        next unless pair.is_a?(Hash)

        key = pair["key"].to_s.strip
        value = pair["value"].to_s
        hash[key] = value if key.present?
      end
    end
  end
end