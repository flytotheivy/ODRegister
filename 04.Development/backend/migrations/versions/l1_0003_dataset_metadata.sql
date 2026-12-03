ALTER TABLE layer1.planned_dataset
ADD COLUMN publication_formats text[] NULL,
ADD COLUMN publication_format_other text NULL,
ADD COLUMN data_nature text NULL,
ADD COLUMN temporal_resolution text NULL,
ADD COLUMN coverage_mode text NULL,
ADD COLUMN coverage_start date NULL,
ADD COLUMN coverage_end date NULL,
ADD COLUMN contains_personal_data boolean NULL;
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_1 CHECK (publication_formats IS NULL OR (array_ndims(publication_formats) = 1 AND array_lower(publication_formats, 1) = 1 AND cardinality(publication_formats) BETWEEN 1 AND 10 AND array_position(publication_formats, NULL) IS NULL AND publication_formats <@ ARRAY['CSV','XLSX','JSON','XML','GEOJSON','RDF','API','PDF','ZIP','OTHER']::text[] AND cardinality(array_positions(publication_formats, 'CSV')) <= 1 AND cardinality(array_positions(publication_formats, 'XLSX')) <= 1 AND cardinality(array_positions(publication_formats, 'JSON')) <= 1 AND cardinality(array_positions(publication_formats, 'XML')) <= 1 AND cardinality(array_positions(publication_formats, 'GEOJSON')) <= 1 AND cardinality(array_positions(publication_formats, 'RDF')) <= 1 AND cardinality(array_positions(publication_formats, 'API')) <= 1 AND cardinality(array_positions(publication_formats, 'PDF')) <= 1 AND cardinality(array_positions(publication_formats, 'ZIP')) <= 1 AND cardinality(array_positions(publication_formats, 'OTHER')) <= 1));
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_2 CHECK (publication_format_other IS NULL OR (publication_formats IS NOT NULL AND length(btrim(publication_format_other)) BETWEEN 1 AND 100 AND 'OTHER' = ANY(publication_formats)));
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_3 CHECK (data_nature IS NULL OR data_nature IN ('raw','statistical','mixed'));
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_4 CHECK (temporal_resolution IS NULL OR temporal_resolution IN ('annual','quarterly','monthly','weekly','daily','irregular','other'));
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_5 CHECK (coverage_mode IS NULL OR coverage_mode IN ('range','as_of','ongoing'));
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_6 CHECK (coverage_end IS NULL OR (coverage_mode IS NOT NULL AND coverage_mode = 'range'));
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_7 CHECK (coverage_start IS NULL OR coverage_end IS NULL OR coverage_start <= coverage_end);
ALTER TABLE layer1.planned_dataset ADD CONSTRAINT ck_planned_dataset_metadata_8 CHECK (contains_personal_data IS DISTINCT FROM TRUE OR NOT personal_data_confirmation);
COMMENT ON COLUMN layer1.planned_dataset.publication_formats IS 'Planned publication format or access method codes [public]';
COMMENT ON COLUMN layer1.planned_dataset.publication_format_other IS 'Other publication format description [public]';
COMMENT ON COLUMN layer1.planned_dataset.data_nature IS 'Raw statistical or mixed data [public]';
COMMENT ON COLUMN layer1.planned_dataset.temporal_resolution IS 'Time unit represented by the data [public]';
COMMENT ON COLUMN layer1.planned_dataset.coverage_mode IS 'Range as-of or ongoing coverage [public]';
COMMENT ON COLUMN layer1.planned_dataset.coverage_start IS 'Coverage start or as-of date [public]';
COMMENT ON COLUMN layer1.planned_dataset.coverage_end IS 'Coverage range end date [public]';
COMMENT ON COLUMN layer1.planned_dataset.contains_personal_data IS 'Whether the planned publication contains personal data [public]';
