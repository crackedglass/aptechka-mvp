\set manager_id 1e956dca-1396-4beb-8cb5-000000000001
\set caregiver_id 1e956dca-1396-4beb-8cb5-000000000002
\set patient_user_id 1e956dca-1396-4beb-8cb5-000000000003
\set family_id 1e956dca-1396-4beb-8cb5-000000000004
\set tracking_patient_id 1e956dca-1396-4beb-8cb5-000000000010
\set care_patient_id 1e956dca-1396-4beb-8cb5-000000000011
\set fixture_zone Europe/Moscow

-- BCrypt for the shared integration-test password AptechkaTest123!
\set fixture_password_hash {bcrypt}$2a$10$ZQwuYab.dg5xl7yXytCIduCWhWqjEPFXBpnIOS2NM35q95DVT70t2

INSERT INTO app_user (id, email, password_hash, display_name, created_at)
SELECT id::uuid, email, :'fixture_password_hash', display_name, transaction_timestamp()
FROM (VALUES
    (:'manager_id', 'manager@aptechka.test', 'Тестовый менеджер'),
    (:'caregiver_id', 'caregiver@aptechka.test', 'Тестовая сиделка'),
    (:'patient_user_id', 'patient@aptechka.test', 'Тестовый подопечный'),
    (:'family_id', 'family@aptechka.test', 'Тестовый родственник')
) AS accounts(id, email, display_name)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tracking_patient (id, manager, caregiver, patient_login, name, zone)
VALUES (:'tracking_patient_id', :'manager_id', :'caregiver_id', :'patient_user_id',
        'Тестовый подопечный', :'fixture_zone')
ON CONFLICT (id) DO NOTHING;

INSERT INTO patient (id, name, grace_minutes, created_at)
VALUES (:'care_patient_id', 'Тестовый подопечный', 30, transaction_timestamp())
ON CONFLICT (id) DO NOTHING;

INSERT INTO care_member (id, patient_id, user_id, role, created_at)
SELECT id::uuid, :'care_patient_id'::uuid, user_id::uuid, role, transaction_timestamp()
FROM (VALUES
    ('1e956dca-1396-4beb-8cb5-000000000021', :'manager_id', 'OWNER'),
    ('1e956dca-1396-4beb-8cb5-000000000022', :'caregiver_id', 'CAREGIVER'),
    ('1e956dca-1396-4beb-8cb5-000000000023', :'patient_user_id', 'PATIENT'),
    ('1e956dca-1396-4beb-8cb5-000000000024', :'family_id', 'FAMILY')
) AS members(id, user_id, role)
ON CONFLICT (patient_id, user_id) DO NOTHING;
