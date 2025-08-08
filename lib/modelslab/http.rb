# frozen_string_literal: true

module ModelsLab
  module HTTP
    def json_post(path:, parameters:)
      response = connection.post(path) do |req|
        req.headers["Content-Type"] = "application/json"
        req.body = parameters.to_json
      end
      JSON.parse(response.body)
    rescue JSON::ParserError
      response.body
    end

    def connection
      @connection ||= Faraday.new(url: uri_base) do |builder|
        configure_request_pipeline(builder)
      end
    end

    private

    def configure_request_pipeline(builder)
      builder.request :json
      builder.response :raise_error
      builder.use ModelsLab::MiddlewareErrors
      builder.options.timeout = request_timeout
      apply_extra_headers(builder)
      faraday_middleware&.call(builder)
      builder.adapter Faraday.default_adapter
    end

    def apply_extra_headers(builder)
      extra_headers.each do |key, value|
        builder.headers[key] = value
      end
    end
  end
end
