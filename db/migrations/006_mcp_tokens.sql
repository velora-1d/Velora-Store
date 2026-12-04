CREATE TABLE IF NOT EXISTS mcp_tokens (
  id VARCHAR(191) PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,
  token_prefix VARCHAR(24) NOT NULL,
  created_by VARCHAR(191) REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL
);

CREATE INDEX IF NOT EXISTS mcp_tokens_active_idx ON mcp_tokens(revoked_at, created_at DESC);
