# frozen_string_literal: true

require "test_helper"

class Kubik::WysiwygAutocompleteTest < ActiveSupport::TestCase
  test "apply_filter calls wysiwyg_autocomplete_filter when query is blank" do
    relation = Object.new
    model = Class.new do
      def self.wysiwyg_autocomplete_filter(_relation, query)
        [:filtered, query]
      end
    end

    result = Kubik::WysiwygAutocomplete.apply_filter(model, relation, "")

    assert_equal [:filtered, ""], result
  end
end