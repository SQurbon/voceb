export const elementaryUnitFive = `
baker's - nonvoyxona - пекарня
boring - zerikarli - скучный
butcher's - go‘sht do‘koni - мясная лавка
button - tugma - кнопка, пуговица
careful - ehtiyotkor - осторожный
carefully - ehtiyotkorlik bilan - осторожно
cash - naqd pul - наличные
changing room - kiyim almashtirish xonasi - раздевалка
clear - tiniq - ясно
clearly - aniq (holda) - четко
coat - palto - пальто
correct - to‘g‘ri - верный, правильный
correctly - to‘g‘ri (holda) - верно
dangerously - xavfli tarzda - опасно
designer shoes - maxsus tikilgan oyoq kiyim(lar) - дизайнерская обувь
disappointed - xafa, hafsalasi pir bo‘lgan - разочарованный
dress - ko‘ylak (ayollar) - платье
gloves - qo‘lqop - перчатки
good - yaxshi - хороший
great - katta, buyuk - большой
hat - shlyapa - шляпа
heavy - og‘ir - тяжелый
hoodie - qaytarma qalpoqli kiyim, tolstovka - толстовка с капюшоном
information - ma’lumot - информация
jacket - kurtka; pidjak - куртка, пиджак
jeans - jinsi shim - джинсы
jewellery - zargarlik buyumlari - украшения
meat - go‘sht - мясо
newsagent's - matbuot do‘koni - газетный киоск
online - internetda, onlayn - в интернете, онлайн
poor - qoniqarsiz, nochor, zaif - не удовлетворительный, не хороший
postcard - tabriknoma - почтовая карточка, открытка
quiet - jim, sokin - тихий
quietly - past ovozda - тихо
rain water - yomg‘ir suvi - дождевая вода
reading glasses - o‘qish ko‘zoynagi - очки для чтения
receipt - kvitansiya - квитанция
recommend - tavsiya qilmoq - рекомендовать
relax - dam olmoq - расслабляться
return - qaytarib bermoq - возвращать
sales - arzonlashtirilgan mollar sotuvi - распродажа
serious - jiddiy - серьёзный
`.trim().split('\n').map((line) => {
  const [english, uzbek, russian, extra] = line.split(' - ')
  if (!english || !uzbek || !russian || extra !== undefined) {
    throw new Error(`5-unit yozuvi noto‘g‘ri: ${line}`)
  }
  return { english, uzbek, russian }
})
