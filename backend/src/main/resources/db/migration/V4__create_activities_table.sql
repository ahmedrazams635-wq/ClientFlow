CREATE TABLE activities (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    lead_id         BIGINT REFERENCES leads (id) ON DELETE CASCADE,
    contact_id      BIGINT REFERENCES contacts (id) ON DELETE CASCADE,
    type            VARCHAR(20) NOT NULL,
    subject         VARCHAR(200) NOT NULL,
    description     TEXT,
    activity_date   TIMESTAMPTZ NOT NULL,
    follow_up_date  TIMESTAMPTZ,
    completed       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_activities_type CHECK (type IN ('NOTE', 'CALL', 'MEETING', 'EMAIL', 'FOLLOW_UP'))
);

CREATE INDEX idx_activities_user_id ON activities (user_id);
CREATE INDEX idx_activities_lead_id ON activities (lead_id);
CREATE INDEX idx_activities_contact_id ON activities (contact_id);
CREATE INDEX idx_activities_user_activity_date ON activities (user_id, activity_date DESC);
