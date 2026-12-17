export const elementaryUnitFour = `
above - tepasida - сверху, выше
airport - aeroport - аэропорт
armchair - kreslo - кресло
bank - bank - банк
bathroom - hammom - ванная
bed - krovat - кровать
bedroom - yotoqxona - спальня
behind - orqasida - за, сзади
between - orasida - между
big - katta - большой
booking form - buyurtma berish formasi - бланк брони
bookshop - kitob do‘koni - книжный магазин
building - bino - здание
campsite - oromgoh - лагерь
capital - poytaxt - столица
carpet - gilam - ковер
cheap - arzon - дешевый
chemist's - dorixona - аптека
cinema - kinoteatr - кинотеатр
clean - toza - чистый
cooker - gaz plitasi - плита
dining room - tamaddixona - столовая
dishwasher - idish yuvish mashinasi - посудомоечная машина
easy - oson - легкий
expensive - qimmat - дорогой
fantastic - ajoyib - превосходный
flat - xonadon - квартира
fridge - sovutgich - холодильник
furniture - mebel - мебель
garage - garaj - гараж
hairdresser's - sartaroshxona - парикмахерская
hospital - kasalxona - больница
housemate - xonadosh, hamxona - сосед по дому
in front of - old tomonida - перед
instructions - ko‘rsatmalar - инструкции
kitchen - oshxona - кухня
launderette - kir yuvish shahobchasi - прачечная
lazy - dangasa - ленивый
library - kutubxona - библиотека
light - yorug‘ - светлый
living room - mehmonxona - гостиная
market - bozor - рынок
messy - tartibsiz - беспорядочный
mine - kon - шахта
museum - muzey - музей
next to - yon tomonida - рядом с
old - eski - старый
old-fashioned - eskicha - старомодный
on - (usti)da - на
opal - opal (qimmatbaho tosh) - опал
opposite - qarshisida, ro‘parasida - напротив
organized - tartibli - организованный
palace - saroy - дворец
passport - pasport - паспорт
post office - pochta idorasi - почта
railway station - vokzal - вокзал
scarf - sharf - шарф
shelf - javon - полка
sink - rakovina - раковина
studio flat - bir xonadan tashkil topgan xonadon - студия (тип квартиры)
swimming pool - suzish havzasi - бассейн
table - stol - стол
temple - ibodatxona - храм
terrible - juda yomon, ayanchli - ужасный
theatre - teatr - театр
tidy - orasta - опрятный
toilet - xojatxona - туалет
tour - sayohat, tur, ekskursiya - поездка, тур
tourist - sayyoh - турист
tourist information centre - sayyohlik axborot markazi - туристический информационный центр
town - shahar(cha) - город(ок)
travel - sayohat qilmoq - путешествовать
ugly - xunuk - некрасивый
under - ostida - под
underground - yerosti - подземный
visit - tashrif buyurmoq - посещать
washing machine - kir yuvish mashinasi - стиральная машина
window - oyna, deraza - окно
`.trim().split('\n').map((line) => {
  const [english, uzbek, russian, extra] = line.split(' - ')
  if (!english || !uzbek || !russian || extra !== undefined) {
    throw new Error(`4-unit yozuvi noto‘g‘ri: ${line}`)
  }
  return { english, uzbek, russian }
})
