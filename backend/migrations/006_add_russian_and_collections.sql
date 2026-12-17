ALTER TABLE words
  MODIFY COLUMN level ENUM('A1', 'A2', 'B1', 'B2', 'C1', 'C2') NOT NULL,
  ADD COLUMN russian VARCHAR(255) NULL AFTER uzbek,
  ADD COLUMN is_ielts BOOLEAN NOT NULL DEFAULT FALSE AFTER level,
  ADD INDEX idx_words_level_id (level, id),
  ADD INDEX idx_words_ielts_id (is_ielts, id);
