UPDATE words
SET level = 'A2',
    topic = CONCAT(
      'elementary unit ',
      (SELECT unit_number
       FROM beginner_unit_words
       WHERE beginner_unit_words.word_id = words.id
       LIMIT 1)
    )
WHERE id IN (SELECT word_id FROM beginner_unit_words WHERE unit_number IN (1, 2));
