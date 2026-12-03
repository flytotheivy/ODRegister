ALTER TABLE layer1.account
    DROP CONSTRAINT ck_account_9,
    ADD CONSTRAINT ck_account_9 CHECK (
        status <> 'approved' OR role <> 'institution_user' OR (
            domain_policy_id IS NOT NULL
            AND (approval_reference IS NULL OR length(btrim(approval_reference)) > 0)
        )
    );
