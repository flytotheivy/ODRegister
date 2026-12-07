ALTER TABLE layer1.planned_dataset
    ADD COLUMN is_hvd boolean,
    ADD COLUMN hvd_category text,
    ADD COLUMN hvd_portal_url text,
    ADD CONSTRAINT ck_planned_dataset_hvd CHECK ((is_hvd IS TRUE OR (hvd_category IS NULL AND hvd_portal_url IS NULL)) AND (hvd_category IS NULL OR hvd_category IN ('geospatial','earth_observation_environment','meteorological','statistics','companies_company_ownership','mobility')) AND (hvd_portal_url IS NULL OR length(hvd_portal_url) BETWEEN 1 AND 512));

COMMENT ON COLUMN layer1.planned_dataset.is_hvd IS 'Institution declaration of high-value dataset status [restricted]';
COMMENT ON COLUMN layer1.planned_dataset.hvd_category IS 'High-value dataset category code [restricted]';
COMMENT ON COLUMN layer1.planned_dataset.hvd_portal_url IS 'Optional national portal dataset detail link [restricted]';
