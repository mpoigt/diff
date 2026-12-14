BEGIN;

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY,
  "ownerId" UUID NOT NULL,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE IF NOT EXISTS comparison_presets (
  id UUID PRIMARY KEY,
  "ownerId" UUID NOT NULL,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(1000),
  options JSONB NOT NULL DEFAULT '{"ignoreTrailingWhitespace":true,"ignoreCase":false,"ignoreWhitespace":false,"ignoreEmptyLines":false,"contextLines":3}'::jsonb,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL
);

ALTER TABLE diffs
  ADD COLUMN IF NOT EXISTS "projectId" UUID,
  ADD COLUMN IF NOT EXISTS "presetId" UUID,
  ADD COLUMN IF NOT EXISTS "comparisonOptions" JSONB NOT NULL
    DEFAULT '{"ignoreTrailingWhitespace":true,"ignoreCase":false,"ignoreWhitespace":false,"ignoreEmptyLines":false,"contextLines":3}'::jsonb;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'projects_ownerId_fkey') THEN
    ALTER TABLE projects ADD CONSTRAINT "projects_ownerId_fkey"
      FOREIGN KEY ("ownerId") REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'comparison_presets_ownerId_fkey') THEN
    ALTER TABLE comparison_presets ADD CONSTRAINT "comparison_presets_ownerId_fkey"
      FOREIGN KEY ("ownerId") REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'diffs_projectId_fkey') THEN
    ALTER TABLE diffs ADD CONSTRAINT "diffs_projectId_fkey"
      FOREIGN KEY ("projectId") REFERENCES projects(id) ON UPDATE CASCADE ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'diffs_presetId_fkey') THEN
    ALTER TABLE diffs ADD CONSTRAINT "diffs_presetId_fkey"
      FOREIGN KEY ("presetId") REFERENCES comparison_presets(id) ON UPDATE CASCADE ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS projects_owner_id ON projects ("ownerId");
CREATE INDEX IF NOT EXISTS projects_created_at ON projects ("createdAt");
CREATE INDEX IF NOT EXISTS comparison_presets_owner_id ON comparison_presets ("ownerId");
CREATE INDEX IF NOT EXISTS comparison_presets_owner_created_at ON comparison_presets ("ownerId", "createdAt");
CREATE INDEX IF NOT EXISTS diffs_project_id ON diffs ("projectId");
CREATE INDEX IF NOT EXISTS diffs_preset_id ON diffs ("presetId");

COMMIT;
