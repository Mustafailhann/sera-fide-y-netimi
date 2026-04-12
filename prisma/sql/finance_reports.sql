-- Aylık Ciro (Toplam Gelir) View'i
CREATE OR REPLACE VIEW monthly_revenue AS
SELECT 
    "sirketId",
    EXTRACT(YEAR FROM "date") AS v_year, 
    EXTRACT(MONTH FROM "date") AS v_month, 
    SUM(amount) AS total_revenue 
FROM "FinanceTransaction" 
WHERE "type" = 'INCOME' AND "isActive" = true
GROUP BY "sirketId", EXTRACT(YEAR FROM "date"), EXTRACT(MONTH FROM "date");

-- Aylık Gider View'i
CREATE OR REPLACE VIEW monthly_expenses AS
SELECT 
    "sirketId",
    EXTRACT(YEAR FROM "date") AS v_year, 
    EXTRACT(MONTH FROM "date") AS v_month, 
    SUM(amount) AS total_expenses 
FROM "FinanceTransaction" 
WHERE "type" = 'EXPENSE' AND "isActive" = true
GROUP BY "sirketId", EXTRACT(YEAR FROM "date"), EXTRACT(MONTH FROM "date");

-- Aylık Kâr / Zarar View'i
CREATE OR REPLACE VIEW monthly_profit_loss AS
SELECT 
    COALESCE(r."sirketId", e."sirketId") AS "sirketId",
    COALESCE(r.v_year, e.v_year) AS v_year,
    COALESCE(r.v_month, e.v_month) AS v_month,
    COALESCE(r.total_revenue, 0) AS total_revenue,
    COALESCE(e.total_expenses, 0) AS total_expenses,
    (COALESCE(r.total_revenue, 0) - COALESCE(e.total_expenses, 0)) AS net_profit
FROM monthly_revenue r
FULL OUTER JOIN monthly_expenses e 
    ON r."sirketId" = e."sirketId" AND r.v_year = e.v_year AND r.v_month = e.v_month;


-- Üretim Maliyetini Çıkaran SQL Fonksiyonu (PostgreSQL Function)
CREATE OR REPLACE FUNCTION calculate_production_cost(
    p_uretimPartiId INT,
    p_sirketId INT,
    p_is_customer_seed BOOLEAN
)
RETURNS DECIMAL AS $$
DECLARE
    v_stok_maliyeti DECIMAL := 0;
    v_genel_gider_payi DECIMAL := 0;
    v_toplam_maliyet DECIMAL := 0;
BEGIN
    -- 1. Stoktan düşen harcamaların maliyeti (Torf, İlaç, Fide, vs.)
    -- StokHareketi tablosundaki 'URETIME_CIKIS' işlemlerini topluyoruz (Birim Fiyat * Miktar)
    SELECT COALESCE(SUM(sh.miktar * sk."birimMaliyet"), 0)
    INTO v_stok_maliyeti
    FROM "StokHareketi" sh
    JOIN "StokKarti" sk ON sh."stokKartiId" = sk.id
    WHERE sh."uretimPartiId" = p_uretimPartiId 
      AND sh."islemTipi" = 'URETIME_CIKIS'
      AND sh."isActive" = true;

    -- EĞER MÜŞTERİ KENDİ TOHUMUNU GETİRMİŞSE, tohum maliteyini sıfırlamamız gerekir 
    -- Eğer "Tohum" kategorilerini ayrıca düşmemiz gerekirse şu şekilde filtre uygularız:
    IF p_is_customer_seed = true THEN
       -- Müşteri tohumunu kendi getirdi. 'StokKarti' kategorisi 'URUN_TOHUM' olan harcamaları çıkart.
       -- (Müşteri kendi getirdiği tohum için ekstra ödeme yapmaz)
       SELECT COALESCE(SUM(sh.miktar * sk."birimMaliyet"), 0)
       INTO v_stok_maliyeti
       FROM "StokHareketi" sh
       JOIN "StokKarti" sk ON sh."stokKartiId" = sk.id
       JOIN "Kategori" k ON sk."kategoriId" = k.id
       WHERE sh."uretimPartiId" = p_uretimPartiId 
         AND sh."islemTipi" = 'URETIME_CIKIS'
         AND k.tip != 'URUN_TOHUM' -- Sadece Tohum HARİCİ materyalleri (Sarf, Kimyasal) maliyete ekleriz.
         AND sh."isActive" = true;
    END IF;

    -- 2. Genel Gider Payı. Uretim Partisi o ayki toplam giderlerin yüzde kaçını almalı vesaire 
    -- (Basitlik açısından o Üretim Partisine direkt işlenen finansal giderleri -nakliye gibi- alıyoruz)
    SELECT COALESCE(SUM(amount), 0)
    INTO v_genel_gider_payi
    FROM "FinanceTransaction"
    WHERE "uretimPartiId" = p_uretimPartiId AND type = 'EXPENSE' AND "isActive" = true;

    -- Sonuç:
    v_toplam_maliyet := v_stok_maliyeti + v_genel_gider_payi;
    
    RETURN v_toplam_maliyet;
END;
$$ LANGUAGE plpgsql;
