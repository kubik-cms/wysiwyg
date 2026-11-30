# frozen_string_literal: true

module Kubik
  module Wysiwyg
    module ContentWithMedia
      module Settings
        DEFAULT_APPEARANCES = %w[
          plain boxed_default boxed_brown boxed_purple boxed_ghost
        ].freeze

        module_function

        def normalize_media_layout(raw)
          layout = raw.to_s.strip
          layout = "with-body" if layout == "with_body"
          layout = "full-column" if layout == "full_column"
          layout.in?(%w[with-body full-column]) ? layout : "full-column"
        end

        def normalize_media_fill(raw, media_layout)
          fill = raw.to_s.strip
          fill = "natural" if fill == "natural_height"
          if fill.blank?
            return media_layout == "with-body" ? "natural" : "fill"
          end

          fill.in?(%w[natural fill]) ? fill : "fill"
        end

        def resolve_appearance(settings, registry: DEFAULT_APPEARANCES, legacy_resolver: nil)
          settings = (settings || {}).stringify_keys
          if legacy_resolver.respond_to?(:call)
            resolved = legacy_resolver.call(settings)
            return resolved if resolved.is_a?(Hash)
          end

          appearance = settings["appearance"].presence || "plain"
          appearance = "plain" unless registry.include?(appearance)

          if appearance.start_with?("boxed_")
            theme = appearance.delete_prefix("boxed_")
            { presentation: "boxed", theme: theme, legacy_band: false, appearance: appearance }
          else
            { presentation: "plain", theme: "default", legacy_band: false, appearance: "plain" }
          end
        end
      end
    end
  end
end