-- ============================================================
-- Mai en Gris — Setup Supabase
-- À exécuter dans l'éditeur SQL de votre projet Supabase
-- ============================================================

-- 1. Créer la table des contributions
CREATE TABLE contributions (
  id         uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamptz DEFAULT now()             NOT NULL,
  prenom     text,
  km         numeric     NOT NULL CHECK (km > 0),
  message    text        CHECK (char_length(message) <= 280),
  photo_url  text,
  denivele   numeric
);

-- 2. Row Level Security
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;

-- Lecture publique : toutes les contributions sont visibles
CREATE POLICY "lecture publique"
  ON contributions FOR SELECT USING (true);

-- Insertion publique sans modération
CREATE POLICY "insertion publique"
  ON contributions FOR INSERT
  WITH CHECK (km > 0);

-- 3. Temps réel
ALTER PUBLICATION supabase_realtime ADD TABLE contributions;

-- ============================================================
-- Migration si la table EXISTE DÉJÀ (supprimer la validation)
-- ============================================================
-- DROP POLICY IF EXISTS "lecture publique" ON contributions;
-- DROP POLICY IF EXISTS "insertion publique" ON contributions;
-- ALTER TABLE contributions DROP COLUMN IF EXISTS validated;
-- ALTER TABLE contributions DROP CONSTRAINT IF EXISTS contributions_km_check;
-- ALTER TABLE contributions ADD CONSTRAINT contributions_km_check CHECK (km > 0);
-- CREATE POLICY "lecture publique" ON contributions FOR SELECT USING (true);
-- CREATE POLICY "insertion publique" ON contributions FOR INSERT WITH CHECK (km > 0);

-- ============================================================
-- 4. Table settings (clé/valeur pour config dynamique)
-- ============================================================

CREATE TABLE IF NOT EXISTS settings (
  key        text PRIMARY KEY,
  value      text NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Déclencher la mise à jour du timestamp automatiquement
CREATE OR REPLACE FUNCTION update_settings_timestamp()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION update_settings_timestamp();

-- Row Level Security : lecture publique, écriture interdite depuis le client
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "lecture publique settings"
  ON settings FOR SELECT USING (true);

-- Valeur initiale
INSERT INTO settings (key, value) VALUES ('alvarum_amount', '0 €')
  ON CONFLICT (key) DO NOTHING;

-- Fonction SECURITY DEFINER : permet à l'Edge Function de faire l'upsert
-- sans ouvrir le RLS en écriture
CREATE OR REPLACE FUNCTION set_alvarum_amount(p_amount text)
RETURNS void AS $$
BEGIN
  INSERT INTO settings (key, value)
  VALUES ('alvarum_amount', p_amount)
  ON CONFLICT (key) DO UPDATE
    SET value = EXCLUDED.value, updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Réserver l'appel à l'Edge Function (clé service_role), jamais aux visiteurs
REVOKE EXECUTE ON FUNCTION set_alvarum_amount(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION set_alvarum_amount(text) TO service_role;

-- Pas de tâche planifiée : le site appelle la fonction scrape-alvarum à chaque visite.
