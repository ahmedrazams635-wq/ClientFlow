CREATE TABLE leads (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name            VARCHAR(150) NOT NULL,
    email           VARCHAR(255),
    phone           VARCHAR(30),
    company         VARCHAR(150),
    source          VARCHAR(100),
    status          VARCHAR(30)  NOT NULL DEFAULT 'NEW',
    priority        VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
    estimated_value NUMERIC(14, 2),
    notes           TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT chk_leads_status CHECK (status IN ('NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST')),
    CONSTRAINT chk_leads_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    CONSTRAINT chk_leads_estimated_value_non_negative CHECK (estimated_value IS NULL OR estimated_value >= 0)
);

CREATE INDEX idx_leads_user_id ON leads (user_id);
CREATE INDEX idx_leads_user_status ON leads (user_id, status);
CREATE INDEX idx_leads_user_priority ON leads (user_id, priority);
CREATE INDEX idx_leads_user_created_at ON leads (user_id, created_at);
