CREATE TABLE IF NOT EXISTS words (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  english VARCHAR(100) NOT NULL,
  uzbek VARCHAR(255) NOT NULL,
  level ENUM('A1', 'A2') NOT NULL,
  topic VARCHAR(100) NOT NULL,
  example_en TEXT NOT NULL,
  example_uz TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_words_english_uzbek (english, uzbek),
  KEY idx_words_level_topic (level, topic),
  KEY idx_words_topic (topic)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;
