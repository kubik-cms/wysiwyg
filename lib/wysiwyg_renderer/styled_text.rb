# frozen_string_literal: true

module WysiwygRenderer
  # Dedicated styled paragraph block types (e.g. intro_paragraph).
  class StyledText < RenderEditorjs::Blocks::Paragraph
    def render(data)
      return unless valid?(data)

      css_class = data["class"].presence
      content_tag("p", class: css_class) do
        sanitize(data["text"]).html_safe
      end
    end
  end
end