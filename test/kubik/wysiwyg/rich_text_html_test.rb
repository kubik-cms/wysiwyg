# frozen_string_literal: true

require "test_helper"

class Kubik::Wysiwyg::RichTextHTMLTest < ActiveSupport::TestCase
  test "normalizes adjacent paragraphs" do
    html = "<p>First</p><p>Second</p>"
    normalized = Kubik::Wysiwyg::RichTextHTML.normalize(html)

    assert_includes normalized, "First"
    assert_includes normalized, "Second"
    assert_operator normalized.scan("<p").size, :>=, 2
  end

  test "promotes div blocks to paragraphs" do
    html = "<div>First</div><p>Second</p>"
    normalized = Kubik::Wysiwyg::RichTextHTML.normalize(html)

    assert_match(/<p[^>]*>First<\/p>/, normalized)
    assert_match(/<p[^>]*>Second<\/p>/, normalized)
  end

  test "wraps loose text before block elements" do
    html = "First<p>Second</p>"
    normalized = Kubik::Wysiwyg::RichTextHTML.normalize(html)

    assert_match(/<p[^>]*>First<\/p>/, normalized)
    assert_match(/<p[^>]*>Second<\/p>/, normalized)
  end

  test "simple_format for plain multiline text" do
    html = "First line\n\nSecond line"
    normalized = Kubik::Wysiwyg::RichTextHTML.normalize(html)

    assert_match(/First line/, normalized)
    assert_match(/Second line/, normalized)
    assert_operator normalized.scan("<p").size, :>=, 2
  end

  test "merges root bold into preceding paragraph" do
    html = "<p>Hello </p><b>world</b>"
    normalized = Kubik::Wysiwyg::RichTextHTML.normalize(html)

    assert_no_match(%r{</p>\s*<b>}, normalized)
    assert_match(/<p[^>]*>Hello .*<b>world<\/b>/m, normalized)
  end

  test "merges trailing text after root inline into paragraph" do
    html = "<p>Hello</p><b>bold</b> tail"
    normalized = Kubik::Wysiwyg::RichTextHTML.normalize(html.gsub("\n", ""))

    assert_match(/<p[^>]*>Hello.*<b>bold<\/b>.*tail/m, normalized.gsub("\n", ""))
  end
end