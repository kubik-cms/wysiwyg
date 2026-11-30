# frozen_string_literal: true

require "test_helper"

class Kubik::Wysiwyg::ContentWithMediaSettingsTest < ActiveSupport::TestCase
  test "normalize_media_layout accepts aliases and defaults to full-column" do
    settings = Kubik::Wysiwyg::ContentWithMedia::Settings
    assert_equal "with-body", settings.normalize_media_layout("with_body")
    assert_equal "full-column", settings.normalize_media_layout("full_column")
    assert_equal "full-column", settings.normalize_media_layout("unknown")
  end

  test "normalize_media_fill follows layout when value blank" do
    settings = Kubik::Wysiwyg::ContentWithMedia::Settings
    assert_equal "fill", settings.normalize_media_fill(nil, "full-column")
    assert_equal "natural", settings.normalize_media_fill(nil, "with-body")
    assert_equal "natural", settings.normalize_media_fill("natural_height", "full-column")
  end

  test "resolve_appearance maps boxed themes" do
    settings = Kubik::Wysiwyg::ContentWithMedia::Settings
    result = settings.resolve_appearance({ "appearance" => "boxed_purple" })
    assert_equal "boxed", result[:presentation]
    assert_equal "purple", result[:theme]
  end

  test "resolve_appearance uses legacy resolver when present" do
    settings = Kubik::Wysiwyg::ContentWithMedia::Settings
    resolver = lambda do |_settings|
      { presentation: "plain", theme: "default", legacy_band: true, appearance: "grey_band" }
    end

    result = settings.resolve_appearance({ "appearance" => "boxed_default" }, legacy_resolver: resolver)
    assert result[:legacy_band]
    assert_equal "grey_band", result[:appearance]
  end
end