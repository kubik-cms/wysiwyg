# frozen_string_literal: true

module WysiwygRenderer
  # Default paragraph; optional `class` / `style` from the paragraph style settings.
  class Text < RenderEditorjs::Blocks::Paragraph
    def render(data)
      return unless valid?(data)

      css_classes = [data["class"].presence, alignment_class(data["alignment"])].compact.join(" ")
      content_tag("p", class: css_classes.presence) do
        sanitize(data["text"]).html_safe
      end
    end

    private

    def alignment_class(alignment)
      alignment.present? ? "align-#{alignment}" : nil
    end
  end
end