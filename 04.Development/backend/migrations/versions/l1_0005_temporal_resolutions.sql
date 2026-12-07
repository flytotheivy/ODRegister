ALTER TABLE layer1.planned_dataset
    DROP CONSTRAINT ck_planned_dataset_metadata_4,
    ADD CONSTRAINT ck_planned_dataset_metadata_4 CHECK (temporal_resolution IS NULL OR temporal_resolution IN ('unknown','punctual','continuous','hourly','four_times_a_day','three_times_a_day','semidaily','daily','four_times_a_week','three_times_a_week','semiweekly','weekly','biweekly','three_times_a_month','semimonthly','monthly','bimonthly','quarterly','three_times_a_year','semiannual','annual','biennial','triennial','quadrennial','quinquennial','decennial','irregular','other'));

COMMENT ON COLUMN layer1.planned_dataset.temporal_resolution IS 'Temporal resolution or update-frequency code [public]';
