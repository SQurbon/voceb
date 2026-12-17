import 'dotenv/config'
import type { ResultSetHeader } from 'mysql2'
import { beginnerUnitOne } from './beginner-unit-1.js'
import { database } from '../database.js'

const words = [
  { english: 'apple', uzbek: 'olma', russian: 'яблоко', isIelts: false, level: 'A1', topic: 'food', exampleEn: 'I eat an apple.', exampleUz: 'Men olma yeyman.' },
  { english: 'book', uzbek: 'kitob', russian: 'книга', isIelts: false, level: 'A1', topic: 'education', exampleEn: 'This is my book.', exampleUz: 'Bu mening kitobim.' },
  { english: 'water', uzbek: 'suv', russian: 'вода', isIelts: false, level: 'A1', topic: 'food', exampleEn: 'Please drink some water.', exampleUz: 'Iltimos, biroz suv iching.' },
  { english: 'house', uzbek: 'uy', russian: 'дом', isIelts: false, level: 'A1', topic: 'home', exampleEn: 'Their house is near the park.', exampleUz: 'Ularning uyi bog‘ yaqinida.' },
  { english: 'friend', uzbek: 'do‘st', russian: 'друг', isIelts: false, level: 'A1', topic: 'people', exampleEn: 'My friend lives in Tashkent.', exampleUz: 'Do‘stim Toshkentda yashaydi.' },
  { english: 'family', uzbek: 'oila', russian: 'семья', isIelts: false, level: 'A1', topic: 'people', exampleEn: 'My family is very kind.', exampleUz: 'Mening oilam juda mehribon.' },
  { english: 'happy', uzbek: 'xursand', russian: 'счастливый', isIelts: false, level: 'A1', topic: 'feelings', exampleEn: 'She is happy today.', exampleUz: 'U bugun xursand.' },
  { english: 'small', uzbek: 'kichik', russian: 'маленький', isIelts: false, level: 'A1', topic: 'descriptions', exampleEn: 'We have a small garden.', exampleUz: 'Bizning kichik bog‘imiz bor.' },
  { english: 'school', uzbek: 'maktab', russian: 'школа', isIelts: false, level: 'A1', topic: 'education', exampleEn: 'The children walk to school.', exampleUz: 'Bolalar maktabga piyoda borishadi.' },
  { english: 'morning', uzbek: 'ertalab', russian: 'утром', isIelts: false, level: 'A1', topic: 'time', exampleEn: 'I exercise every morning.', exampleUz: 'Men har kuni ertalab mashq qilaman.' },
  { english: 'food', uzbek: 'ovqat', russian: 'еда', isIelts: false, level: 'A1', topic: 'food', exampleEn: 'The food smells delicious.', exampleUz: 'Ovqatdan mazali hid kelmoqda.' },
  { english: 'city', uzbek: 'shahar', russian: 'город', isIelts: false, level: 'A1', topic: 'places', exampleEn: 'This city is very old.', exampleUz: 'Bu shahar juda qadimiy.' },
  { english: 'play', uzbek: 'o‘ynamoq', russian: 'играть', isIelts: false, level: 'A1', topic: 'free time', exampleEn: 'The children play outside.', exampleUz: 'Bolalar tashqarida o‘ynashadi.' },
  { english: 'light', uzbek: 'yorug‘', russian: 'светлый', isIelts: false, level: 'A1', topic: 'descriptions', exampleEn: 'This room is light and warm.', exampleUz: 'Bu xona yorug‘ va iliq.' },
  { english: 'light', uzbek: 'yengil', russian: 'лёгкий', isIelts: false, level: 'A1', topic: 'descriptions', exampleEn: 'This bag is light.', exampleUz: 'Bu sumka yengil.' },
  { english: 'arrive', uzbek: 'yetib kelmoq', russian: 'прибывать', isIelts: false, level: 'A2', topic: 'travel', exampleEn: 'We arrive at the station at noon.', exampleUz: 'Biz bekatga tush paytida yetib kelamiz.' },
  { english: 'borrow', uzbek: 'qarzga olmoq', russian: 'брать взаймы', isIelts: false, level: 'A2', topic: 'daily life', exampleEn: 'Can I borrow your pen?', exampleUz: 'Ruchkangizni qarzga olsam bo‘ladimi?' },
  { english: 'careful', uzbek: 'ehtiyotkor', russian: 'осторожный', isIelts: false, level: 'A2', topic: 'descriptions', exampleEn: 'Be careful when you cross the road.', exampleUz: 'Yo‘lni kesib o‘tayotganda ehtiyot bo‘ling.' },
  { english: 'decide', uzbek: 'qaror qilmoq', russian: 'решать', isIelts: false, level: 'A2', topic: 'daily life', exampleEn: 'We need to decide today.', exampleUz: 'Bugun qaror qilishimiz kerak.' },
  { english: 'different', uzbek: 'boshqacha', russian: 'другой', isIelts: false, level: 'A2', topic: 'descriptions', exampleEn: 'This answer is different.', exampleUz: 'Bu javob boshqacha.' },
  { english: 'enough', uzbek: 'yetarli', russian: 'достаточно', isIelts: false, level: 'A2', topic: 'daily life', exampleEn: 'We have enough time.', exampleUz: 'Bizda yetarli vaqt bor.' },
  { english: 'explain', uzbek: 'tushuntirmoq', russian: 'объяснять', isIelts: false, level: 'A2', topic: 'education', exampleEn: 'Please explain this word.', exampleUz: 'Iltimos, bu so‘zni tushuntiring.' },
  { english: 'healthy', uzbek: 'sog‘lom', russian: 'здоровый', isIelts: false, level: 'A2', topic: 'health', exampleEn: 'Walking is a healthy habit.', exampleUz: 'Piyoda yurish sog‘lom odat.' },
  { english: 'invite', uzbek: 'taklif qilmoq', russian: 'приглашать', isIelts: false, level: 'A2', topic: 'people', exampleEn: 'I want to invite my neighbours.', exampleUz: 'Qo‘shnilarimni taklif qilmoqchiman.' },
  { english: 'remember', uzbek: 'eslamoq', russian: 'помнить', isIelts: false, level: 'A2', topic: 'daily life', exampleEn: 'Please remember my name.', exampleUz: 'Iltimos, ismimni eslab qoling.' },
  { english: 'return', uzbek: 'qaytarmoq', russian: 'возвращать', isIelts: false, level: 'A2', topic: 'daily life', exampleEn: 'Please return the book tomorrow.', exampleUz: 'Iltimos, kitobni ertaga qaytaring.' },
  { english: 'weather', uzbek: 'ob-havo', russian: 'погода', isIelts: false, level: 'A2', topic: 'nature', exampleEn: 'The weather is sunny today.', exampleUz: 'Bugun havo quyoshli.' },
  { english: 'choose', uzbek: 'tanlamoq', russian: 'выбирать', isIelts: false, level: 'A2', topic: 'daily life', exampleEn: 'You can choose any colour.', exampleUz: 'Istalgan rangni tanlashingiz mumkin.' },
  { english: 'improve', uzbek: 'yaxshilamoq', russian: 'улучшать', isIelts: false, level: 'A2', topic: 'education', exampleEn: 'Reading can improve your English.', exampleUz: 'Mutolaa ingliz tilingizni yaxshilashi mumkin.' },
  { english: 'journey', uzbek: 'sayohat', russian: 'путешествие', isIelts: false, level: 'A2', topic: 'travel', exampleEn: 'Our journey takes two hours.', exampleUz: 'Sayohatimiz ikki soat davom etadi.' },
  { english: 'achieve', uzbek: 'erishmoq', russian: 'достигать', isIelts: false, level: 'B1', topic: 'education', exampleEn: 'She worked hard to achieve her goal.', exampleUz: 'U maqsadiga erishish uchun ko‘p mehnat qildi.' },
  { english: 'reliable', uzbek: 'ishonchli', russian: 'надёжный', isIelts: false, level: 'B1', topic: 'descriptions', exampleEn: 'We need a reliable source.', exampleUz: 'Bizga ishonchli manba kerak.' },
  { english: 'evidence', uzbek: 'dalil', russian: 'доказательство', isIelts: true, level: 'B2', topic: 'education', exampleEn: 'The evidence supports this claim.', exampleUz: 'Dalillar bu fikrni tasdiqlaydi.' },
  { english: 'decline', uzbek: 'pasayish', russian: 'снижение', isIelts: true, level: 'B2', topic: 'education', exampleEn: 'The chart shows a decline in sales.', exampleUz: 'Diagramma savdo hajmining pasayishini ko‘rsatadi.' },
  { english: 'mitigate', uzbek: 'yumshatmoq', russian: 'смягчать', isIelts: true, level: 'C1', topic: 'nature', exampleEn: 'These measures can mitigate the effects of flooding.', exampleUz: 'Bu choralar suv toshqini oqibatlarini yumshatishi mumkin.' },
  { english: 'coherent', uzbek: 'izchil', russian: 'связный', isIelts: true, level: 'C1', topic: 'education', exampleEn: 'The essay presents a coherent argument.', exampleUz: 'Inshoda izchil fikr bayon qilingan.' },
  { english: 'pervasive', uzbek: 'keng tarqalgan', russian: 'повсеместный', isIelts: false, level: 'C2', topic: 'descriptions', exampleEn: 'The influence of social media is pervasive.', exampleUz: 'Ijtimoiy tarmoqlarning ta’siri keng tarqalgan.' },
] as const

async function seed() {
  try {
    const connection = await database.getConnection()
    try {
      await connection.beginTransaction()
      for (const word of words) {
        await connection.execute(
          `INSERT INTO words (english, uzbek, russian, level, is_ielts, topic, example_en, example_uz)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?) AS incoming
           ON DUPLICATE KEY UPDATE russian = COALESCE(words.russian, incoming.russian)`,
          [
            word.english,
            word.uzbek,
            word.russian,
            word.level,
            word.isIelts,
            word.topic,
            word.exampleEn,
            word.exampleUz,
          ],
        )
      }
      for (const [index, word] of beginnerUnitOne.entries()) {
        const [result] = await connection.execute<ResultSetHeader>(
          `INSERT INTO words (english, uzbek, russian, level, topic, example_en, example_uz)
           VALUES (?, ?, ?, 'A2', 'elementary unit 1', '', '')
           ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), russian = ?`,
          [word.english, word.uzbek, word.russian, word.russian],
        )
        await connection.execute(
          `INSERT INTO elementary_unit_words (unit_number, position, word_id)
           VALUES (1, ?, ?) ON DUPLICATE KEY UPDATE word_id = ?`,
          [index + 1, result.insertId, result.insertId],
        )
      }
      await connection.commit()
      console.log(`${words.length} ta namuna va 1-unitdagi ${beginnerUnitOne.length} ta so‘z tekshirildi.`)
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }
  } finally {
    await database.end()
  }
}

seed().catch((error: unknown) => {
  console.error('Seed bajarilmadi. Avval npm run migrate buyrug‘ini bajaring:', error)
  process.exitCode = 1
})
