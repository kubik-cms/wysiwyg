# frozen_string_literal: true

module Kubik
  class EditorRenderer
    class << self
      def blocks
        @blocks ||= build_blocks.freeze
      end

      def reset_blocks_cache!
        @blocks = nil
        @default_renderer = nil
      end

      def build_blocks
        styled_text = ::WysiwygRenderer::StyledText.new
        base = {
          "listing" => ::WysiwygRenderer::Listing.new,
          "accordion" => ::WysiwygRenderer::Accordion.new,
          "hero" => ::WysiwygRenderer::Hero.new,
          "media" => ::WysiwygRenderer::Media.new,
          "content_with_media" => ::WysiwygRenderer::ContentWithMedia.new,
          "faqs" => ::WysiwygRenderer::Faqs.new,
          "nested_list" => ::WysiwygRenderer::NestedList.new,
          "header" => ::WysiwygRenderer::Header.new,
          "paragraph" => ::WysiwygRenderer::Text.new,
          "intro_paragraph" => styled_text,
          "styled_paragraph" => styled_text,
          "content_section" => ::WysiwygRenderer::ContentSection.new,
          "divider" => ::WysiwygRenderer::Divider.new
        }

        KubikWysiwyg.config.record_list_models.each_key do |widget_name|
          base[widget_name] = ::WysiwygRenderer::RecordListing.new(widget_name: widget_name)
        end

        base
      end

      def default_renderer
        @default_renderer ||= RenderEditorjs::DefaultRenderer.new(blocks)
      end

      def parse_json(json)
        case json
        when Hash
          json
        when String
          return {} if json.blank?

          JSON.parse(json)
        else
          json.present? ? JSON.parse(json.to_s) : {}
        end
      end

      def render_document(json)
        return "" if json.nil?

        document = RenderEditorjs::Document.new(parse_json(json), default_renderer)
        document.render
      end
    end

    def initialize(view_context)
      @view_context = view_context
    end

    def render(json)
      return "" if json.nil?

      Kubik::WysiwygContext.set(view_context: @view_context) do
        self.class.render_document(json)
      end
    end
  end
end
