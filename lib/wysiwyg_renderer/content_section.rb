# frozen_string_literal: true

module WysiwygRenderer
  class ContentSection < RenderEditorjs::Blocks::Paragraph
    def render(data)
      return unless valid?(data)

      css_class = data["class"].presence || "content-section"
      content_tag("div", class: css_class) do
        sanitize(data["text"]).html_safe
      end
    end
  end
end