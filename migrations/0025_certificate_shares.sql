-- M10: how often certificates are shared, per platform. Numbers only: no visitor, address or account is stored.
CREATE TABLE IF NOT EXISTS cloud_certificate_shares (
 certificate_id TEXT NOT NULL REFERENCES cloud_certificates(id) ON DELETE CASCADE,
 platform TEXT NOT NULL CHECK(platform IN ('linkedin-profile','linkedin','x','facebook','whatsapp','copy','image','native')),
 count INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(certificate_id,platform)
);
