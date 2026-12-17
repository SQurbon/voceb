CREATE TABLE IF NOT EXISTS user_practice_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  word_id INT UNSIGNED NOT NULL,
  attempt_id BINARY(16) NOT NULL,
  answer ENUM('known', 'repeat') NOT NULL,
  practiced_at DATETIME(3) NOT NULL,
  UNIQUE KEY uq_user_attempt (user_id, attempt_id),
  KEY idx_user_recent (user_id, practiced_at DESC, id DESC),
  FOREIGN KEY (user_id, word_id) REFERENCES user_word_progress(user_id, word_id) ON DELETE CASCADE
) ENGINE=InnoDB;
