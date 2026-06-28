
INSERT INTO public.ai_providers (code, name, base_url, default_model, status) VALUES
  ('together', 'Together AI', 'https://api.together.xyz/v1', 'meta-llama/Llama-3.3-70B-Instruct-Turbo-Free', 'planned'),
  ('cerebras', 'Cerebras', 'https://api.cerebras.ai/v1', 'llama-3.3-70b', 'planned'),
  ('mistral', 'Mistral AI', 'https://api.mistral.ai/v1', 'mistral-small-latest', 'planned'),
  ('cohere', 'Cohere', 'https://api.cohere.ai/compatibility/v1', 'command-r-08-2024', 'planned'),
  ('xai', 'xAI Grok', 'https://api.x.ai/v1', 'grok-2-latest', 'planned'),
  ('perplexity', 'Perplexity', 'https://api.perplexity.ai', 'sonar', 'planned'),
  ('sambanova', 'SambaNova', 'https://api.sambanova.ai/v1', 'Meta-Llama-3.3-70B-Instruct', 'planned'),
  ('hyperbolic', 'Hyperbolic', 'https://api.hyperbolic.xyz/v1', 'meta-llama/Llama-3.3-70B-Instruct', 'planned'),
  ('huggingface', 'HuggingFace Inference', 'https://api-inference.huggingface.co/v1', 'meta-llama/Llama-3.3-70B-Instruct', 'planned')
ON CONFLICT (code) DO NOTHING;
