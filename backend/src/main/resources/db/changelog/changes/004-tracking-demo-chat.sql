--liquibase formatted sql
--changeset aptechka:004-tracking-demo-chat
ALTER TABLE tracking_message ADD COLUMN demo_caregiver boolean NOT NULL DEFAULT false;
