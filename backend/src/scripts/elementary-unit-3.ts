export const elementaryUnitThree = `
address - manzil - адрес
administrator - ma’mur - администратор
again - yana - снова
airline - aviakompaniya - авиакомпания
answer - javob - ответ
author - muallif - автор
baker - novvoy - пекарь
beginner - boshlang‘ich bosqich o‘quvchisi - начинающий
builder - quruvchi - строитель
bus driver - avtobus haydovchisi - водитель автобуса
businessman - tadbirkor - бизнесмен
businesswoman - tadbirkor ayol - бизнес-леди
calm - tinch, bosiq - спокойный
chef - bosh oshpaz - шеф-повар
cleaner - farrosh - уборщик
clever - aqlli - умный
colleague - hamkasb - коллега
company - kompaniya - компания
dancer - raqqos(a) - танцовщик
dentist - tish shifokori - дантист
driver - haydovchi - водитель
earn - pul ishlab topmoq - зарабатывать
factory - zavod - завод
farmer - dehqon - фермер
fix - tuzatmoq - чинить
forest - o‘rmon - лес
forget - unutmoq - забывать
hairdresser - sartarosh - парикмахер
important - muhim - важный
inside - ichkarida - внутри
internet - internet - интернет
journalist - jurnalist - журналист
later - keyinroq - позднее
lonely - yolg‘iz - одинокий
lookout - kuzatuvchi - наблюдатель
lucky - omadli - удачный
magazine - jurnal - журнал
manager - ish boshqaruvchi - управляющий
money - pul - деньги
Mp3 player - mp3 pleyer - мп3 плейер
musician - sozanda - музыкант
nurse - hamshira - медсестра
office worker - idora xodimi - рабочий офиса
painter - musavvir - художник
part-time - yarim-stavkada - на неполную ставку
photographer - fotosuratchi - фотограф
piano - pianino - пианино
pilot - uchuvchi - пилот
place of work - ish joyi - место работы
police officer - militsiya zobiti - офицер полиции
retired - nafaqaga chiqqan - на пенсии
salary - ish haqi, maosh - оплата труда
silent - ovozsiz - неозвученный
singer - qo‘shiqchi - певец, певица
student - talaba, o‘quvchi - студент
teacher - o‘qituvchi - учитель
ticket - chipta - билет
tower - minora - башня
uniform - maxsus kiyim - униформа
unusual - noodatiy - необыкновенный
well-paid - yaxshi maoshli - хорошо оплачиваемый
winner - g‘olib - победитель
work freelance - mustaqil ishlamoq - работать фрилансером
work long hours - uzoq vaqt ishlamoq - работать долгие часы
writer - yozuvchi - писатель
`.trim().split('\n').map((line) => {
  const [english, uzbek, russian, extra] = line.split(' - ')
  if (!english || !uzbek || !russian || extra !== undefined) {
    throw new Error(`3-unit yozuvi noto‘g‘ri: ${line}`)
  }
  return { english, uzbek, russian }
})
