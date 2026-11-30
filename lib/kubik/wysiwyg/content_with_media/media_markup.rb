# frozen_string_literal: true

module Kubik
  module Wysiwyg
    module ContentWithMedia
      module MediaMarkup
        module_function

        def render_tab(media_tab)
          return "" unless media_tab.is_a?(Hash)

          media_tab = media_tab.stringify_keys
          markup = item_markup(media_tab)
          markup.to_s
        end

        def item_markup(item, gallery: false)
          return "" unless item.is_a?(Hash)

          item = item.stringify_keys
          return video_markup(item) if item["media_type"].to_s == "video"

          media_id = item.dig("media", "id") || item.dig("image", "id")
          url = image_url(media_id, item, gallery: gallery)
          return "" if url.blank?

          alt = ERB::Util.html_escape(item["alt_text"].to_s)
          caption = item["caption"].to_s.strip
          credit = item["credit"].to_s.strip
          layout = gallery ? "full-width" : (item["layout"].presence || "default")
          layout_class = layout == "full-width" ? "image-container--full-width" : "image-container--original"
          media_style = item["media_style"].presence || "default"
          style_class = "image-container--media-#{ERB::Util.html_escape(media_style)}"

          img = %(<img src="#{ERB::Util.html_escape(url)}" alt="#{alt}">)
          media_inner = img
          media_inner += credit_markup(credit) if credit.present?

          inner = %(<div class="image-container__media">#{media_inner}</div>)
          inner += %(<p class="image-caption">#{ERB::Util.html_escape(caption)}</p>) if caption.present?

          %(<figure class="image-container #{layout_class} #{style_class}">#{inner}</figure>)
        end

        def credit_markup(credit)
          escaped = ERB::Util.html_escape(credit)
          body =
            if credit.match?(%r{\Ahttps?://}i)
              %(<a href="#{escaped}" target="_blank" rel="noreferrer">#{escaped}</a>)
            else
              escaped
            end
          %(<p class="image-credit">#{body}</p>)
        end

        def video_markup(item)
          url = item["video_url"].to_s.strip
          return "" if url.blank?

          embed_url = video_embed_url(url, item["video_provider"].to_s)
          %(<div class="section__media section__media--video"><iframe src="#{ERB::Util.html_escape(embed_url)}" title="Video"></iframe></div>)
        end

        def video_embed_url(url, provider)
          return url if url.include?("/embed/") || url.include?("player.vimeo.com")

          case provider
          when "youtube"
            youtube_embed_url(url)
          when "vimeo"
            vimeo_embed_url(url)
          else
            url
          end
        end

        def youtube_embed_url(url)
          id = url[%r{(?:v=|youtu\.be/)([\w-]{11})}, 1]
          id ? "https://www.youtube.com/embed/#{id}" : url
        end

        def vimeo_embed_url(url)
          id = url[%r{vimeo\.com/(?:video/)?(\d+)}, 1]
          id ? "https://player.vimeo.com/video/#{id}" : url
        end

        def image_url(media_id, _item = {}, gallery: false)
          return if media_id.blank?
          return unless defined?(Kubik::MediaUpload)

          upload = Kubik::MediaUpload.find_by(id: media_id)
          return if upload.blank?

          style = gallery ? :landscape_800 : :l_fit
          upload.image_url(style)
        rescue StandardError
          nil
        end
      end
    end
  end
end