-- Uygulama runtime rolu: tablo sahibi DEGIL, bu yuzden RLS her zaman uygulanir.
-- Migration'lar depo_admin (superuser) ile kosulur; tablo bazli grant'lar migration icinde verilir.
CREATE ROLE depo_app LOGIN PASSWORD 'depo_app_dev';
GRANT CONNECT ON DATABASE depo_saas TO depo_app;
GRANT USAGE ON SCHEMA public TO depo_app;
