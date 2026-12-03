# Planned dataset metadata extension — version 3.0

- Additive PostgreSQL migration: l1_0003, following l1_0002. Eight nullable columns in planned_dataset; no credential or business-data reset.
- Fields: publication_formats (text[]), publication_format_other (text), data_nature (text), temporal_resolution (text), coverage_mode (text), coverage_start/end (date), contains_personal_data (boolean).
- Formats: CSV/XLSX/JSON/XML/GEOJSON/RDF/API/PDF/ZIP/OTHER, unique nonempty selection. Other text required for submission when OTHER is selected.
- Nature: raw/statistical/mixed. Temporal resolution: annual/quarterly/monthly/weekly/daily/irregular/other.
- Coverage: range requires start/end in order; as_of requires one reference date stored in coverage_start; ongoing requires start and no end. Dates are ISO calendar dates, not timestamps. Planned publication quarter is unchanged.
- Submission and amendment require complete metadata, contains_personal_data=false and personal_data_confirmation=true. Incomplete drafts and a Yes response without confirmation may be privately saved. Content changes clear the UI declaration; explicit current-content reconfirmation is recorded by the server.
- Legacy records remain readable with null metadata and their existing IDs, first-submitted timestamps and historical snapshots. Complete all datasets on the next amendment. No fabricated backfill.
- New snapshots use version 2. Historical version-1 snapshots remain unchanged.
- Public and protected annual JSON default to schema_version 2.0, preserving the established record shape. Request `?schema_version=3.0` (plus the existing protected profile parameter) for the eight extra fields. UI downloads explicitly select 3.0. One dataset remains one record regardless of format count.
- Public records omit all account/contact data; internal standard omits account emails; institutional-email preserves the existing administrator-only email profile. Successful protected preparation is audited.
- New schemas/examples: contracts/schemas/*-feed-v3.schema.json and contracts/examples/*-2027-v3.example.json. Existing 2.0 schemas/examples are unchanged.
- Apply migrations using the dedicated migration principal before deploying the matching app. Do not run migration during API startup. Keep the least-privileged app principal.
- Preserve a private verified backup before upgrading. The metadata_preservation helper captures a consistent logical backup and tests restoration only into layer1_restore; it never restores over the shared preview database.
- Roll back application code first if necessary, preserving the added nullable columns and data. Destructive downgrade is disabled. An older app does not enforce the new completeness rule, so use a controlled write window during rollback.
- UI: Serbian EDS styling retained; descriptions and labels in EN/sr-Latn/sr-Cyrl. Serbian wording remains a translation draft pending native review.
