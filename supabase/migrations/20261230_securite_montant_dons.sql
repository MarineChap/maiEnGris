-- À exécuter une fois dans l'éditeur SQL de Supabase.
-- Avant : tout visiteur pouvait changer le montant des dons affiché.
-- La fonction scrape-alvarum utilise la clé service_role et garde donc son accès.
REVOKE EXECUTE ON FUNCTION set_alvarum_amount(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION set_alvarum_amount(text) TO service_role;
