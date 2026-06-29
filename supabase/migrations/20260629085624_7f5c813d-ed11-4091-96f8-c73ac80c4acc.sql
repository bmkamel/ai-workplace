
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE IF NOT EXISTS public.integration_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL UNIQUE,
  label TEXT,
  api_key TEXT,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  enabled BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.integration_keys TO service_role;
ALTER TABLE public.integration_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "integration_keys_admin_select" ON public.integration_keys
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.nft_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  certificate_id UUID REFERENCES public.certificates(id) ON DELETE SET NULL,
  chain TEXT NOT NULL DEFAULT 'polygon-amoy',
  tx_hash TEXT, token_id TEXT, contract_address TEXT, metadata_uri TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending', error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.nft_certificates TO authenticated;
GRANT ALL ON public.nft_certificates TO service_role;
ALTER TABLE public.nft_certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nft_certs_owner_select" ON public.nft_certificates
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "nft_certs_admin_select" ON public.nft_certificates
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_integration_keys_updated_at BEFORE UPDATE ON public.integration_keys
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_nft_certificates_updated_at BEFORE UPDATE ON public.nft_certificates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.integration_keys (provider, label, enabled, config) VALUES
  ('openai_realtime','OpenAI Realtime Voice',false,'{"model":"gpt-4o-realtime-preview-2024-12-17","voice":"alloy"}'::jsonb),
  ('elevenlabs','ElevenLabs Voice Cloning',false,'{"default_voice_id":"JBFqnCBsd6RMkjVDRZzb","model_id":"eleven_multilingual_v2"}'::jsonb),
  ('polygon','Polygon Wallet (NFT Certificates)',false,'{"rpc_url":"https://rpc-amoy.polygon.technology","chain":"polygon-amoy","contract_address":""}'::jsonb),
  ('ipfs_pinata','IPFS / Pinata',false,'{"gateway":"https://gateway.pinata.cloud"}'::jsonb),
  ('apple_developer','Apple Developer (Capacitor iOS)',false,'{"team_id":"","bundle_id":"app.lovable.bmk"}'::jsonb),
  ('google_play','Google Play (Capacitor Android)',false,'{"package_name":"app.lovable.bmk"}'::jsonb),
  ('okta_saml','Okta / SAML SSO',false,'{"metadata_url":"","domains":[]}'::jsonb)
ON CONFLICT (provider) DO NOTHING;
