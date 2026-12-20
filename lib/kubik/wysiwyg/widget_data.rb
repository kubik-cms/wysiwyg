# frozen_string_literal: true

module Kubik
  module Wysiwyg
    # Normalizes legacy Editor.js widget payloads for Kubik admin (tabs, repeaters, resource refs).
    module WidgetData
      REPEATED_RESOURCE_FIELD_KEYS = %i[record media partner document].freeze
      IFRAME_SRC = /src\s*=\s*['"]([^'"]+)['"]/i

      module_function

      def normalize_for_admin(widget_name, data)
        return data if data.blank?

        normalizer = KubikWysiwyg.config.widget_admin_data_normalizers[widget_name.to_s]
        data = normalizer.call(data) if normalizer.respond_to?(:call)

        case widget_name.to_s
        when "media"
          data = normalize_media_widget_data(data)
        when "podcast"
          data = normalize_podcast_widget_data(data)
        when "call_to_action"
          data = normalize_call_to_action_widget_data(data)
        end

        data
      end

      def prepare(data)
        data = normalize_widget_resource_refs(plain_symbolized_data(data))
        flatten_content_tab_links_for_editor!(data)
        data
      end

      def normalize_repeater_tab_data(options)
        data = options[:data]
        tab = options[:tab]
        return data unless data.is_a?(Hash) && tab.is_a?(Hash)

        name = (tab[:name] || tab["name"]).to_s
        return data if name.blank?

        string_data = data.respond_to?(:to_unsafe_h) ? data.to_unsafe_h : data
        string_data = string_data.deep_stringify_keys if string_data.respond_to?(:deep_stringify_keys)
        tab_data = string_data[name]
        return data unless tab_data.is_a?(Array)

        tabs = options.dig(:config, :tabs) || options.dig(:config, "tabs")
        normalize_tab_data(string_data, tabs.presence || [tab])
      end

      def flatten_content_tab_links_for_editor!(data)
        return data unless data.is_a?(Hash)

        content = data[:content]
        return data unless content.is_a?(Hash)

        links = content[:links]
        if links.is_a?(Hash) && links[:repeated_items].is_a?(Array)
          content[:links] = links[:repeated_items]
        end

        data
      end

      def plain_symbolized_data(data)
        return {} if data.blank?

        plain =
          if data.respond_to?(:to_unsafe_h)
            data.to_unsafe_h
          elsif data.respond_to?(:to_h)
            data.to_h
          elsif data.is_a?(Hash)
            data
          else
            return {}
          end
        plain.deep_symbolize_keys
      end

      def normalize_widget_resource_refs(data)
        return data unless data.is_a?(Hash)

        data.each_value do |tab_value|
          next unless tab_value.is_a?(Hash)

          repeated = tab_value[:repeated_items]
          if repeated.is_a?(Array)
            repeated.each do |row|
              next unless row.is_a?(Hash)

              REPEATED_RESOURCE_FIELD_KEYS.each { |field| normalize_scalar_resource_ref!(row, field) }
            end
          else
            REPEATED_RESOURCE_FIELD_KEYS.each { |field| normalize_scalar_resource_ref!(tab_value, field) }
          end
        end

        data
      end

      def normalize_scalar_resource_ref!(hash, field)
        return unless hash.key?(field)

        value = hash[field]
        return if value.blank?
        return if value.is_a?(Hash) && value.key?(:id)

        id = scalar_resource_id(value)
        hash[field] = { id: id } if id
      end

      def scalar_resource_id(value)
        case value
        when Integer
          value
        when String
          value.match?(/\A\d+\z/) ? value.to_i : nil
        end
      end

      def normalize_tab_data(data, tabs)
        return data unless data.is_a?(Hash)

        out = data.deep_stringify_keys
        Array(tabs).each do |tab|
          next unless tab.is_a?(Hash) && repeated_tab?(tab)

          name = (tab[:name] || tab["name"]).to_s
          next if name.blank?

          tab_data = out[name]
          next unless tab_data.is_a?(Array)

          out[name] = { "repeated_items" => tab_data }
        end
        out
      end

      def normalize_media_widget_block(block)
        return block unless block.is_a?(Hash) && block["type"].to_s == "media"

        block.merge("data" => normalize_media_widget_data(block["data"]))
      end

      def normalize_media_widget_data(data)
        return data unless data.is_a?(Hash)

        out = data.deep_dup.deep_stringify_keys
        return out if out.dig("media", "repeated_items").present?

        items = out["items"]
        return out unless legacy_media_items?(items)

        out["media"] = { "repeated_items" => items }
        out.delete("items")
        hoist_media_widget_tab_fields!(out)
        out
      end

      def legacy_media_items?(items)
        return false unless items.is_a?(Array) && items.any?

        items.all? do |row|
          next false unless row.is_a?(Hash)

          row = row.stringify_keys
          row.key?("media") || row.key?("media_type") || row.key?("video_url")
        end
      end

      def hoist_media_widget_tab_fields!(data)
        content = (data["content"] || {}).stringify_keys
        %w[title intro].each do |key|
          value = data.delete(key)
          content[key] = value if value.present? && content[key].blank?
        end
        data["content"] = content if content.present?

        settings = (data["settings"] || {}).stringify_keys
        %w[display divider divider_between_media].each do |key|
          value = data.delete(key)
          settings[key] = value if !value.nil? && settings[key].blank?
        end
        data["settings"] = settings if settings.present?
      end

      def normalize_podcast_widget_block(block)
        return block unless block.is_a?(Hash) && block["type"].to_s == "podcast"

        block.merge("data" => normalize_podcast_widget_data(block["data"]))
      end

      def normalize_call_to_action_widget_block(block)
        return block unless block.is_a?(Hash) && block["type"].to_s.in?(%w[cta_widget call_to_action])

        block.merge("data" => normalize_call_to_action_widget_data(block["data"]))
      end

      def normalize_call_to_action_widget_data(data)
        return data unless data.is_a?(Hash)

        out = data.deep_dup.deep_stringify_keys
        %w[key type].each { |key| out.delete(key) }

        content = (out["content"] || {}).stringify_keys
        settings = (out["settings"] || {}).stringify_keys

        %w[title body title_header_level].each do |key|
          value = out.delete(key)
          content[key] = value if value.present? && content[key].blank?
        end

        normalize_call_to_action_links!(content, out)
        normalize_call_to_action_media_tab!(out)
        normalize_call_to_action_settings!(settings, out)

        out["content"] = content if content.present?
        out["settings"] = settings if settings.present?
        out
      end

      def normalize_call_to_action_links!(content, root)
        unwrap_content_links_repeated_items!(content)

        return if content["links"].is_a?(Array) && content["links"].any?

        cta_url = root.delete("cta_url").to_s.strip.presence
        return if cta_url.blank?

        label = root.delete("cta_label").to_s.strip.presence || "Learn more"
        content["links"] = [{ "text" => label, "url" => cta_url, "style" => "" }]
      end

      def unwrap_content_links_repeated_items!(content)
        links = content["links"]
        return unless links.is_a?(Hash) && links["repeated_items"].is_a?(Array)

        content["links"] = links["repeated_items"]
      end

      def normalize_call_to_action_settings!(settings, root)
        %w[theme variant additional_classes element_id].each do |key|
          value = root.delete(key)
          settings[key] = value if value.present? && settings[key].blank?
        end

        return if settings["theme"].present?

        variant = settings.delete("variant")
        settings["theme"] = variant.presence || "default"
      end

      def normalize_call_to_action_media_tab!(data)
        return if call_to_action_media_tab_present?(data["media"])

        legacy_image = data.delete("image")
        media_tab = legacy_cta_image_to_media_tab(legacy_image)
        data["media"] = media_tab if media_tab.present?
      end

      def call_to_action_media_tab_present?(media)
        return false unless media.is_a?(Hash)

        media = media.stringify_keys
        media["media_type"].present? || media.dig("media", "id").present?
      end

      def legacy_cta_image_to_media_tab(image_payload)
        return nil unless image_payload.is_a?(Hash)

        payload = image_payload.stringify_keys
        inner = payload["image"]
        inner = inner["image"] if inner.is_a?(Hash) && inner["image"].is_a?(Hash)
        inner = inner.stringify_keys if inner.is_a?(Hash)
        id = inner&.dig("id")
        return nil if id.blank?

        alt = inner.dig("additional_info", "alt_text").to_s
        {
          "media_type" => "image",
          "media" => { "id" => id },
          "alt_text" => alt
        }
      end

      def normalize_podcast_widget_data(data)
        return data unless data.is_a?(Hash)

        out = data.deep_dup.deep_stringify_keys
        content = (out["content"] || {}).stringify_keys
        split_podcast_embed_field!(content)

        if content["url"].blank?
          display = out["url"].to_s.strip.presence
          display = out["iframe"].to_s.strip.presence if display.blank?
          content["url"] = display if display.present?
        end

        out["content"] = content
        out
      end

      def split_podcast_embed_field!(content)
        raw = content["url"].to_s.strip
        return if raw.blank? || !raw.include?("<iframe")

        content["iframe"] = raw if content["iframe"].blank?
        extracted = extract_iframe_src(raw)
        content["url"] = extracted if extracted.present?
      end

      def extract_iframe_src(html)
        match = html.to_s.match(IFRAME_SRC)
        match&.[](1)&.strip
      end

      def repeated_tab?(tab)
        tab["repeated"] == true || tab[:repeated] == true
      end
    end
  end
end