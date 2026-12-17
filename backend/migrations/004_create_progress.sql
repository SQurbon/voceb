CREATE TABLE IF NOT EXISTS user_word_progress (
  user_id INT UNSIGNED NOT NULL,
  word_id INT UNSIGNED NOT NULL,
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  known_streak INT UNSIGNED NOT NULL DEFAULT 0,
  last_answer ENUM('known', 'repeat'),
  last_practiced_at DATETIME(3),
  next_review_at DATETIME(3),
  PRIMARY KEY (user_id, word_id),
  KEY idx_user_review (user_id, next_review_at, word_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (word_id) REFERENCES words(id) ON DELETE CASCADE
) ENGINE=InnoDB;
