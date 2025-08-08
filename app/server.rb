# frozen_string_literal: true

require "bundler/setup"
require "sinatra"
require "json"
require "modelslab"

configure do
  set :bind, ENV.fetch("HOST", "0.0.0.0")
  set :port, ENV.fetch("PORT", 4567).to_i

  ModelsLab.configure do |config|
    config.api_key = ENV["MODELSLAB_API_KEY"]
  end
end

helpers do
  def api_key_present?
    !ModelsLab.configuration.api_key.to_s.strip.empty?
  end

  def parsed_numeric(value)
    return nil if value.nil? || value.strip.empty?
    Integer(value) rescue Float(value) rescue value
  end

  def build_options_from_params(params)
    options = {}
    options[:width] = parsed_numeric(params["width"]) if params["width"]
    options[:height] = parsed_numeric(params["height"]) if params["height"]
    options[:samples] = parsed_numeric(params["samples"]) if params["samples"]
    options[:num_inference_steps] = parsed_numeric(params["num_inference_steps"]) if params["num_inference_steps"]
    options[:guidance_scale] = parsed_numeric(params["guidance_scale"]) if params["guidance_scale"]
    options[:seed] = parsed_numeric(params["seed"]) if params["seed"]
    options[:enhance_prompt] = params["enhance_prompt"] if params.key?("enhance_prompt") && !params["enhance_prompt"].to_s.strip.empty?
    options
  end

  def extract_image_urls(payload)
    urls = []
    case payload
    when Hash
    # common places
      urls << payload["image"] if payload["image"].is_a?(String)
      urls << payload["image_url"] if payload["image_url"].is_a?(String)
      urls.concat(payload["output"]) if payload["output"].is_a?(Array)
      # search shallowly for strings that look like URLs
      payload.each_value do |v|
        if v.is_a?(String) && v =~ /https?:\/\//
          urls << v
        elsif v.is_a?(Array)
          v.each { |x| urls << x if x.is_a?(String) && x =~ /https?:\/\// }
        end
      end
    when Array
      payload.each { |v| urls << v if v.is_a?(String) && v =~ /https?:\/\// }
    end
    urls.uniq
  end
end

get "/" do
  erb :index
end

post "/generate" do
  unless api_key_present?
    status 400
    @error = "Missing MODELSLAB_API_KEY. Set it in the environment before starting the server."
    return erb :index
  end

  prompt = params["prompt"].to_s
  model_id = params["model_id"].to_s
  options = build_options_from_params(params)

  begin
    client = ModelsLab::Client.new
    @response = client.images.text2img(prompt: prompt, model_id: model_id, options: options)
    @image_urls = extract_image_urls(@response)
  rescue => e
    status 500
    @error = e.message
  end

  erb :result
end

get "/fetch" do
  unless api_key_present?
    status 400
    @error = "Missing MODELSLAB_API_KEY. Set it in the environment before starting the server."
    return erb :index
  end

  request_id = params["request_id"].to_s
  begin
    client = ModelsLab::Client.new
    @response = client.images.fetch_queued_image(request_id: request_id)
    @image_urls = extract_image_urls(@response)
  rescue => e
    status 500
    @error = e.message
  end

  erb :result
end