# frozen_string_literal: true

module Kubik
  module WysiwygEditor
    class Common::Field::DataAttributesRepeaterInput < ViewComponent::Base
      include FieldBinding

      def initialize(field, data, widget_id, tab, index = nil, header_field: false)
        @field = field
        @data = data.deep_symbolize_keys
        @widget_id = widget_id
        @tab = tab
        @index = index
        @field_label = @field[:label] || @field[:name].humanize
        @header_field = header_field
        @store_key = @field[:name].to_sym
        @prefix = @field[:prefix].presence || "data"
        raw = @data.dig(@tab[:name].to_sym, @store_key) || []
        @rows = compact_rows(raw)
      end

      def tab_name
        @tab[:name]
      end

      def row_field_name(row_index, attribute)
        "#{tab_name}.#{@field[:name]}.#{row_index}.#{attribute}"
      end

      def add_row_label
        @rows.present? ? "Add another data attribute" : "Add data attribute"
      end

      def row_expanded?(row)
        row.to_h.with_indifferent_access.dig(:_ui, :expanded) == true
      end

      def row_summary(row, row_index)
        row = row.to_h.with_indifferent_access
        key = row[:key].to_s.strip
        value = row[:value].to_s.strip
        if key.present? && value.present?
          return %(#{@prefix}-#{key}="#{value}")
        end

        "data #{row_index + 1}"
      end

      private

      def compact_rows(rows)
        Array.wrap(rows).reject do |row|
          row = row.to_h.with_indifferent_access
          next false if row.dig(:_ui, :expanded) == true

          row[:key].to_s.strip.blank? && row[:value].to_s.strip.blank?
        end
      end
    end
  end
end