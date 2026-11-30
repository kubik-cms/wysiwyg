# frozen_string_literal: true

module Kubik
  module Wysiwyg
    module FormattedContentStyles
      module_function

      def resolve_paragraph_style(data)
        return if data.blank?

        from_key = data["style"].presence || data[:style].presence
        if from_key
          match = Kubik::Wysiwyg::ParagraphStyleRegistry.entries.find { |s| s.key == from_key.to_s }
          return match if match
        end

        from_class = data["class"].to_s
        return if from_class.blank?

        tokens = from_class.split(/\s+/)
        Kubik::Wysiwyg::ParagraphStyleRegistry.entries.find { |s| (s.all_classes & tokens).any? }
      end

      def normalize_paragraph_data(data)
        data = (data || {}).stringify_keys
        style = resolve_paragraph_style(data)
        return data unless style

        data.merge(
          "class" => style.css_class,
          "style" => style.key
        )
      end

      def intro_paragraph_style?(data)
        resolve_paragraph_style(data)&.key == "intro"
      end

      def script_paragraph_style?(data)
        resolve_paragraph_style(data)&.key == "script"
      end
    end
  end
end