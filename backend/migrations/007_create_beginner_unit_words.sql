CREATE TABLE IF NOT EXISTS beginner_unit_words (
  unit_number TINYINT UNSIGNED NOT NULL,
  position SMALLINT UNSIGNED NOT NULL,
  word_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (unit_number, position),
  UNIQUE KEY uq_beginner_unit_word (unit_number, word_id),
  KEY idx_beginner_unit_word_id (word_id),
  CONSTRAINT chk_beginner_unit_number CHECK (unit_number BETWEEN 1 AND 10),
  FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
) ENGINE=InnoDB;
