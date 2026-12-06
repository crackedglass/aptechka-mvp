\set care_course_id 1e956dca-1396-4beb-8cb5-000000000030
\set medication_plan_id 1e956dca-1396-4beb-8cb5-000000000031
\set procedure_plan_id 1e956dca-1396-4beb-8cb5-000000000032

-- Anchor the schedule to the first load so subsequent runs keep the same dates.
SELECT created_at AS fixture_created_at,
       (created_at AT TIME ZONE :'fixture_zone')::date AS fixture_day
FROM app_user
WHERE id = :'manager_id'
\gset

INSERT INTO course (id, patient_id, title, start_date, active, created_by, created_at)
VALUES (:'care_course_id', :'care_patient_id', 'Тестовый курс', :'fixture_day'::date - 1,
        true, :'manager_id', :'fixture_created_at')
ON CONFLICT (id) DO NOTHING;

INSERT INTO course_med (id, course_id, position, name, strength, form, unit, dose, times, days)
VALUES ('1e956dca-1396-4beb-8cb5-000000000033', :'care_course_id', 0,
        'Тестовый препарат', 'Тестовая концентрация', 'таблетки', 'табл.', 1, '09:00,18:00', 14)
ON CONFLICT (id) DO NOTHING;

-- Match the version-1 payloads read by TrackingStore. Plan versions use their stream sequence.
WITH schedule AS (
    SELECT plan_id::uuid AS plan_id, version, start_day, day_end, times, instruction,
           start_day::timestamp AT TIME ZONE :'fixture_zone' AS effective
    FROM (VALUES
        (:'medication_plan_id', 1, :'fixture_day'::date - 1, NULL::date,
         ARRAY['09:00', '18:00'],
         '{"kind":"MEDICATION","title":"Тестовый препарат","dose":1,"unit":"табл.","weekdays":["MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY","SUNDAY"]}'::jsonb),
        (:'procedure_plan_id', 2, :'fixture_day'::date + 1, :'fixture_day'::date + 1,
         ARRAY['11:00'],
         '{"kind":"PROCEDURE","title":"Тестовая процедура","instructions":"Проверить тестовую запись","weekdays":[]}'::jsonb)
    ) AS entries(plan_id, version, start_day, day_end, times, instruction)
), occurrences AS (
    SELECT seq, actor::uuid AS actor, action, day, slot_time, notification,
           (day + slot_time) AT TIME ZONE :'fixture_zone' AS scheduled
    FROM (VALUES
        (3, :'caregiver_id', 'REPORT', :'fixture_day'::date - 1, time '09:00', 'PREVIOUS_DAY'),
        (4, :'manager_id', 'CANCEL', :'fixture_day'::date, time '18:00', NULL)
    ) AS entries(seq, actor, action, day, slot_time, notification)
), events AS (
    SELECT version AS seq, :'manager_id'::uuid AS actor, 'PLAN' AS kind,
           jsonb_build_object(
               'plan', plan_id, 'effective', effective, 'stop', false, 'exceptions', jsonb_build_array(),
               'replacement', jsonb_build_object(
                   'plan', plan_id, 'version', version, 'zone', :'fixture_zone', 'from', effective,
                   'instruction', instruction || jsonb_build_object(
                       'start', start_day, 'end', day_end, 'times', times)
               )
           ) AS payload
    FROM schedule
    UNION ALL
    SELECT seq, actor, 'OCCURRENCE',
           jsonb_build_object(
               'slot', jsonb_build_object(
                   'plan', :'medication_plan_id'::uuid, 'version', 1, 'day', day,
                   'time', to_char(slot_time, 'HH24:MI'), 'scheduled', scheduled
               ),
               'action', action, 'actual', CASE WHEN action = 'REPORT' THEN scheduled END,
               'author', actor, 'authorName', display_name, 'notification', notification
           )
    FROM occurrences
    JOIN app_user ON app_user.id = occurrences.actor
)
INSERT INTO tracking_event (patient_id, seq, schema_version, actor, recorded_at, kind, payload)
SELECT :'tracking_patient_id'::uuid, seq, 1, actor, :'fixture_created_at'::timestamptz, kind, payload::text
FROM events
WHERE NOT EXISTS (SELECT FROM tracking_event WHERE patient_id = :'tracking_patient_id'::uuid)
ON CONFLICT (patient_id, seq) DO NOTHING;
