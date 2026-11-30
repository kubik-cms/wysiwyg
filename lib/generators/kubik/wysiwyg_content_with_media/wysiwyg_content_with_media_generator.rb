# frozen_string_literal: true

require "rails/generators"
require "rails/generators/base"
require_relative "../wysiwyg_generator_helpers"

module Kubik
  module Generators
    class WysiwygContentWithMediaGenerator < Rails::Generators::Base
      include WysiwygGeneratorHelpers

      source_root File.expand_path("templates", __dir__)

      def create_javascript_widget
        template "widget_index.js.tt", "app/javascript/admin/wysiwyg_widgets/content_with_media_widget/index.js"
      end

      def append_bundle_export
        append_wysiwyg_bundle_export(
          export_name: "ContentWithMediaWidget",
          import_path: "admin/wysiwyg_widgets/content_with_media_widget"
        )
      end

      def create_initializer_snippet
        template "content_with_media_initializer.rb.tt",
                 "config/initializers/kubik_wysiwyg_content_with_media.rb"
      end

      def create_merge_snippets
        template "wysiwyg_tools_snippet.js.tt", "docs/wysiwyg_snippets/content_with_media/wysiwyg_tools.js"
      end

      def create_agent_notes
        template "AGENTS.md.tt", "docs/wysiwyg_content_with_media.md"
      end

      def show_next_steps
        say "\nContent with media widget scaffold created.", :green
        say "  1. Merge docs/wysiwyg_snippets/content_with_media/wysiwyg_tools.js into wysiwyg_tools.js"
        say "  2. Customise appearance and link style options in app/javascript/admin/wysiwyg_widgets/content_with_media_widget/index.js"
        say "  3. Optional: override render_partial in config/initializers/kubik_wysiwyg_content_with_media.rb"
        say "  4. Theme SCSS for .content-with-media in your app (see docs/wysiwyg_content_with_media.md)"
        say_wysiwyg_footer
      end
    end
  end
end