# frozen_string_literal: true

module Kubik
  module Wysiwyg
    # Normalize widget inline WYSIWYG HTML (intro/body fields) for render and import.
    # Mirrors package/src/rich_text_html.js (admin editor normalization).
    module RichTextHTML
      module_function

      INLINE_ELEMENT_NAMES = %w[b strong em i u a span sub sup].freeze

      def normalize(html)
        raw = html.to_s.strip
        return "" if raw.blank?

        raw = simple_format_plain_text(raw) unless block_markup?(raw)
        fragment = Nokogiri::HTML.fragment(raw)
        promote_divs_to_paragraphs!(fragment)
        merge_root_inline_nodes_into_paragraphs!(fragment)
        wrap_loose_text_nodes!(fragment)
        fragment.to_html
      end

      def block_markup?(html)
        html.match?(/<(p|ul|ol|li|div|br|blockquote|#{INLINE_ELEMENT_NAMES.join('|')})\b/i)
      end

      def simple_format_plain_text(text)
        ActionController::Base.helpers.simple_format(text, {}, sanitize: false)
      end

      def promote_divs_to_paragraphs!(fragment)
        fragment.css("div").each do |div|
          next if div.at_css("p, ul, ol, blockquote, table")

          div.name = "p"
        end
      end

      def merge_root_inline_nodes_into_paragraphs!(fragment)
        loop do
          moved = false

          fragment.children.each do |child|
            next unless child.element?
            next unless INLINE_ELEMENT_NAMES.include?(child.name.downcase)

            prev = significant_previous_sibling(child)
            if prev&.element? && prev.name == "p"
              child.remove
              prev.add_child(child)
              moved = true
              break
            end

            nxt = significant_next_sibling(child)
            if nxt&.element? && nxt.name == "p"
              child.remove
              nxt.prepend_child(child)
              moved = true
              break
            end

            p = Nokogiri::XML::Node.new("p", fragment)
            child.replace(p)
            p.add_child(child)
            moved = true
            break
          end

          break unless moved
        end
      end

      def significant_previous_sibling(node)
        prev = node.previous_sibling
        while prev&.text? && prev.text.strip.blank?
          prev = prev.previous_sibling
        end
        prev
      end

      def significant_next_sibling(node)
        nxt = node.next_sibling
        while nxt&.text? && nxt.text.strip.blank?
          nxt = nxt.next_sibling
        end
        nxt
      end

      def wrap_loose_text_nodes!(fragment)
        fragment.children.to_a.each do |child|
          next unless child.text?
          next if child.text.strip.blank?

          prev = significant_previous_sibling(child)
          if prev&.element? && prev.name == "p"
            prev.add_child(Nokogiri::XML::Text.new(child.text, fragment))
            child.remove
            next
          end

          nxt = significant_next_sibling(child)
          if nxt&.element? && nxt.name == "p"
            nxt.prepend_child(Nokogiri::XML::Text.new(child.text, fragment))
            child.remove
            next
          end

          p = Nokogiri::XML::Node.new("p", fragment)
          p.content = child.text
          child.replace(p)
        end
      end
    end
  end
end