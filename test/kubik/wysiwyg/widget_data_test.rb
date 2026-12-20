# frozen_string_literal: true

require "test_helper"

class Kubik::Wysiwyg::WidgetDataTest < ActiveSupport::TestCase
  test "normalize_tab_data wraps flat repeated tab arrays" do
    data = { "items" => [{ "title" => "Q" }] }
    tabs = [{ "name" => "items", "repeated" => true }]

    normalized = Kubik::Wysiwyg::WidgetData.normalize_tab_data(data, tabs)

    assert_equal "Q", normalized.dig("items", "repeated_items", 0, "title")
  end

  test "normalize_media_widget_data wraps legacy items for kubik admin" do
    data = {
      "items" => [
        { "media" => { "id" => 12 }, "alt_text" => "Hero", "media_type" => "image" }
      ],
      "title" => "Gallery title"
    }

    normalized = Kubik::Wysiwyg::WidgetData.normalize_media_widget_data(data)

    assert_equal 12, normalized.dig("media", "repeated_items", 0, "media", "id")
    assert_equal "Gallery title", normalized.dig("content", "title")
    assert_nil normalized["items"]
  end

  test "normalize_call_to_action_widget_data unwraps stored repeated_items links for admin" do
    data = {
      "content" => {
        "links" => {
          "repeated_items" => [{ "text" => "Book", "url" => "/book", "style" => "" }]
        }
      }
    }

    normalized = Kubik::Wysiwyg::WidgetData.normalize_call_to_action_widget_data(data)

    assert_equal "Book", normalized.dig("content", "links", 0, "text")
    assert_equal "/book", normalized.dig("content", "links", 0, "url")
  end

  test "normalize_repeater_tab_data accepts flat items arrays" do
    data = Kubik::Wysiwyg::WidgetData.normalize_repeater_tab_data(
      tab: { name: "items", fields: [], repeated: true },
      widget_id: "faq_widget-test",
      data: { "items" => [{ "title" => "Q", "description" => "A" }] },
      config: { tabs: [{ name: "items", repeated: true, fields: [] }] }
    )

    assert_equal "Q", data.dig("items", "repeated_items", 0, "title")
  end
end