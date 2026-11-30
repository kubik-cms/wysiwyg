# frozen_string_literal: true

module Kubik
  module Wysiwyg
    # Host apps can register paragraph CSS classes and editor labels via
    # KubikWysiwyg.config.paragraph_styles (see kubik_wysiwyg/configuration.rb).
    module ParagraphStyleRegistry
      Entry = Struct.new(:key, :label, :css_class, :aliases, keyword_init: true) do
        def all_classes
          ([css_class] + Array(aliases)).compact.flat_map { |c| c.to_s.split(/\s+/) }.uniq
        end
      end

      module_function

      def entries
        Array(KubikWysiwyg.config.paragraph_styles).map do |h|
          h = h.symbolize_keys
          Entry.new(
            key: h[:key].to_s,
            label: h[:label].to_s,
            css_class: h[:css_class].to_s,
            aliases: Array(h[:aliases])
          )
        end
      end

      def label_for_class(css)
        return if css.blank?

        tokens = css.to_s.split(/\s+/)
        entries.each do |entry|
          return entry.label if (entry.all_classes & tokens).any?
        end
        nil
      end

      def intro_paragraph?(css)
        label_for_class(css).to_s.downcase.include?("intro")
      end
    end
  end
end