--liquibase formatted sql
--changeset aptechka:003-tracking-household
CREATE TABLE tracking_stock_lot (
    patient_id uuid NOT NULL REFERENCES tracking_patient(id),
    id bigint NOT NULL,
    name varchar(200) NOT NULL,
    quantity integer NOT NULL CHECK (quantity > 0),
    unit varchar(60) NOT NULL,
    PRIMARY KEY (patient_id, id)
);
CREATE TABLE tracking_message (
    patient_id uuid NOT NULL REFERENCES tracking_patient(id),
    id bigint NOT NULL,
    author uuid NOT NULL REFERENCES app_user(id),
    author_name varchar(100) NOT NULL,
    recorded timestamp with time zone NOT NULL,
    body varchar(2000) NOT NULL,
    PRIMARY KEY (patient_id, id)
);
