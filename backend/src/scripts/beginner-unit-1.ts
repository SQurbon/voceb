export const beginnerUnitOne = `
American - amerikalik - американец
Arabic - arab millatiga mansub - араб (национальность)
artist - rassom - художник
aunt - xola, amma - тетя
boss - boshliq, xo‘jayin - босс
British - britaniyalik - британец
brother - aka, uka - брат
brother-in-law - qayn-og‘a, pochcha - шурин
business management - biznes boshqaruvi - управление бизнесом
car mechanic - avto-mexanik - автомеханик
child - bola - ребёнок
children - bolalar - дети
Chinese - xitoylik - китайский
communicate - muloqot qilmoq - общаться
country - mamlakat - страна
cousin - amakivachcha, tog‘avachcha - кузен, двоюродная сестра / брат
daughter - qiz farzand - дочь
designer - dizayner - дизайнер
Emirati - BAA fuqarosi - гражданин ОАЭ
family name - familiyasi, sharifi - фамилия
father - ota, dada - отец
fluent - ravon - свободно, бегло
French - fransuz - француз
genetic - irsiy - генетический
granddaughter - nevara qiz - внучка
grandfather - bobo - дед
grandmother - buvi, momo - бабушка
grandson - o‘g‘il nevara - внук
Greek - grek - грек
Hungarian - vengriyalik - венгер
husband - er - муж
introduce - tanishtirmoq - представить, познакомить
Italian - italiyalik - итальянец
Japanese - yaponiyalik - япон
last name - familiya, sharif - фамилия
Lebanese - livanlik - ливанец
married - turmush qurgan - замужем, женат
Mexican - meksikalik - мексиканец
mother - ona - мама
nationality - millat - национальность
neighbour - qo‘shni - сосед
nephew - jiyan (o‘g‘il bola) - племянник
niece - jiyan (qiz bola) - племянница
Nigerian - nigeriyalik - нигериец
Pakistani - pokistonlik - пакистанец
Polish - polshalik - поляк
Portuguese - portugaliyalik - португалец
restaurant - restoran - ресторан
Russian - rus - русский
saxophone - saksofon - саксофон
single - turmush qurmagan, bo‘ydoq - не женат, не замужем
sister - opa, singil - сестра
son - o‘g‘il - сын
Spanish - ispaniyalik - испанец
stepfather - o‘gay ota - отчим
supermarket - supermarket - супермаркет
Turkish - turk, turkiyalik - турк
twin - egizak - близнец(ы)
typical - odatiy - обычный, типичный
uncle - amaki, tog‘a - дядя
unemployed - ishsiz - безработный
Urdu - Urdu - Урду
Vietnamese - vyetnamlik - вьетнамец
wife - xotin - жена
`.trim().split('\n').map((line) => {
  const [english, uzbek, russian, extra] = line.split(' - ')
  if (!english || !uzbek || !russian || extra !== undefined) {
    throw new Error(`1-unit yozuvi noto‘g‘ri: ${line}`)
  }
  return { english, uzbek, russian }
})
