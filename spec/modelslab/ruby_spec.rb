# frozen_string_literal: true

RSpec.describe ModelsLab do
  it "has a version number" do
    expect(ModelsLab::VERSION).not_to be nil
  end

  it "allows configuring the API key" do
    ModelsLab.configure do |config|
      config.api_key = "test-api-key"
    end

    expect(ModelsLab.configuration.api_key).to eq("test-api-key")
  end
end
