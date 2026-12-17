export const beginnerUnitTwo = `
agree (with) - rozi bo‘lmoq - согласен (с)
alone - yolg‘iz - один
ask (for) - so‘ramoq - спросить
astronaut - astronavt, samogir - астронавт
beach - sohil - пляж
body clock - biologik soat - биологические часы
break - tanaffus - перерыв
breakfast - nonushta - завтрак
canteen - oshxona - столовая
cereal - yorma - хлопья
class - dars - класс, занятия
dangerous - xavfli - опасный
dirty - kir, iflos - грязный
discount - chegirma - скидка
expert - mutaxassis - эксперт
eyesight - ko‘rish qobiliyati, nigoh - зрение
feel well - o‘zini yaxshi his qilmoq - чувствовать себя хорошо
free - tekin - бесплатный
free time - bo‘sh vaqt - досуг, свободное время
fresh air - toza havo - свежий воздух
get up - o‘rnidan turmoq - вставать
go - bormoq - идти
go clubbing - klubga bormoq - идти в клуб
half past - yarim soat o‘tdi - пол часа прошло
have dinner - kechki ovqatni yemoq - ужинать
have lunch - tushlik qilmoq - обедать
hungry - och (qorin) - голодный
idea - g‘oya - идея
journey - sayohat - путешествие
lab - laboratoriya - лаборатория
late - kech - поздний
listen - tinglamoq - слушать
meeting - majlis - собрание
noisy - shovqinli - шумный
outside - tashqarida - снаружи
pay - to‘lamoq - платить
penguin - pingvin - пингвин
perfect - mukammal - идеальный
Physics - fizika - физика
plan - reja - план
professor - professor - профессор
public transport - jamoat transporti - общественный транспорт
quarter past - chorak o‘tdi - четверть прошло
quarter to - chorak kam - без четверти
read - o‘qimoq - читать
reply - javob - ответ
rise - ko‘tarilmoq - подниматься
sandwich - sendvich, buterbrod - бутерброд
scientific - ilmiy - научный
scientist - olim - учёный
seal - dengiz mushugi - тюлень
shop - do‘kon - магазин
shower - dush - душ
sickness - kasallik - болезнь
sleeping bag - uxlash uchun maxsus qopcha - спальный мешок
soup - sho‘rva - суп
space - samo, fazo - космос
spacesuit - fazogir kiyimi, skafandr - скафандр
start - boshlamoq - начать
stop - to‘xtamoq - остановить
student card - talabalik (o‘quvchilik) guvohnomasi - студенческий билет
think (about) - (haqida) o‘ylamoq - думать (о)
tired - charchagan - уставший
title - unvon - титул
toast - qizdirilgan non - тост
trainee - ish o‘rganuvchi - стажер
volcano - vulqon - вулкан
wait - kutmoq - ждать
wake up - uyg‘onmoq - проснуться
wall - devor - стена
watch a film - kino tomosha qilmoq - смотреть фильм
watch TV - televizor ko‘rmoq - смотреть телевизор
work - ishlamoq - работать
zoology - zoologiya - зоология
`.trim().split('\n').map((line) => {
  const [english, uzbek, russian, extra] = line.split(' - ')
  if (!english || !uzbek || !russian || extra !== undefined) {
    throw new Error(`2-unit yozuvi noto‘g‘ri: ${line}`)
  }
  return { english, uzbek, russian }
})
