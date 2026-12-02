package com.clientflow.lead;

/** The sales pipeline stages, in their natural forward order. */
public enum LeadStatus {
    NEW,
    CONTACTED,
    QUALIFIED,
    PROPOSAL,
    WON,
    LOST
}
