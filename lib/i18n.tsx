'use client'

import { createContext, useContext, useEffect, useState } from 'react'

export type Lang = 'kk' | 'ru' | 'en'

export const languages: { code: Lang; label: string; name: string }[] = [
  { code: 'kk', label: 'ҚАЗ', name: 'Қазақша' },
  { code: 'ru', label: 'РУС', name: 'Русский' },
  { code: 'en', label: 'ENG', name: 'English' },
]

const kk = {
  nav: {
    links: ['Тұрақтар', 'Артықшылықтар', 'Салыстыру', 'Бағалар', 'Сұрақтар'],
    book: 'Орын брондау',
    home: 'Тұрақ.kz басты бет',
    main: 'Негізгі мәзір',
    mobile: 'Мобильді мәзір',
    open: 'Мәзірді ашу',
    close: 'Мәзірді жабу',
    language: 'Тілді таңдау',
  },
  hero: {
    badge: 'Ақтауда қазір 312 бос орын бар',
    titleA: 'Көлігіңізге орын — ',
    titleB: '30 секундта',
    text: 'Ақтау қаласындағы автотұрақтарды нақты уақытта көріп, алдын ала брондаңыз. Қазақ, орыс және ағылшын тілдерінде, Kaspi арқылы төлем және ешқандай жасырын комиссия жоқ.',
    find: 'Бос орын табу',
    why: 'Неліктен біз?',
    stats: ['автотұрақ', 'орын', 'брондау уақыты'],
    sec: 'сек',
    imageAlt: 'Бос орындары жасыл белгімен көрсетілген заманауи автотұрақ',
    cardPlace: 'Теміржол вокзалы, Ақтау',
    guarded: 'Күзетіледі',
    free: 'бос',
  },
  booking: {
    eyebrow: 'Нақты уақыт картасы',
    title: 'Орныңызды картадан таңдаңыз',
    text: 'Басқа сайттардан айырмашылығы — біз нақты қай орын бос екенін көрсетеміз. Таңдаңыз, уақытты белгілеңіз, болды.',
    lots: { station: 'Теміржол вокзалы', embankment: 'Жағалау', airport: 'Әуежай' },
    city: 'Ақтау',
    perHour: '₸/сағ',
    chooseLot: 'Автотұрақты таңдау',
    legendFree: 'Бос',
    legendTaken: 'Бос емес',
    legendSelected: 'Таңдалған',
    ev: 'Электр зарядтау',
    accessible: 'Мүгедектерге арналған',
    freeSpots: 'бос орын',
    spotLabel: (id: string, taken: boolean) => `${id} орны, ${taken ? 'бос емес' : 'бос'}`,
    entrance: 'Кіреберіс',
    form: 'Брондау',
    lot: 'Тұрақ',
    spot: 'Орын',
    notSelected: 'Таңдалмаған',
    duration: 'Ұзақтығы',
    hours: 'сағ',
    day: '1 күн',
    plate: 'Көлік нөмірі',
    format: 'Пішімі: 123 ABC 02',
    total: 'Барлығы',
    pay: 'Kaspi арқылы төлеу',
    cancel: '15 минут ішінде тегін бас тарту',
    success: 'Орын брондалды!',
  },
  advantages: {
    eyebrow: 'Артықшылықтар',
    title: 'Басқа сайттардан неміз артық?',
    items: [
      ['Үш тілде интерфейс', 'Сайт толығымен қазақ, орыс және ағылшын тілдерінде. Тілді бір батырмамен ауыстырасыз.'],
      ['Нақты уақыттағы карта', 'Датчиктер арқылы әр орынның бос немесе бос емес екенін секунд сайын жаңартамыз.'],
      ['Kaspi және Halyk төлемі', 'Қазақстандықтарға таныс төлем жүйелері. Карта деректерін енгізудің қажеті жоқ.'],
      ['Жасырын комиссия жоқ', 'Көрген бағаңызды төлейсіз. Сервистік алым мен қосымша төлемдер жоқ.'],
      ['Электромобильге зарядтау', 'Әр тұрақта ЭК зарядтау орындары бар. Оларды картадан бөлек сүзгімен табуға болады.'],
      ['24/7 бейнебақылау', 'Барлық серіктес тұрақтар күзетіледі, көлігіңіз сақтандырылған.'],
    ],
  },
  comparison: {
    eyebrow: 'Салыстыру',
    title: 'Тұрақ.kz және басқа сервистер',
    feature: 'Мүмкіндік',
    others: 'Басқа сайттар',
    yes: 'Иә',
    no: 'Жоқ',
    rows: [
      'Қазақша интерфейс',
      'Нақты орынды картадан таңдау',
      'Kaspi арқылы төлем',
      'Сервистік комиссия',
      'Тегін бас тарту',
      'Электромобиль зарядтау сүзгісі',
      'Айлық абонемент',
    ],
    some: 'Кейбірінде',
    minutes: '15 минут',
  },
  pricing: {
    how: 'Қалай жұмыс істейді?',
    steps: [
      ['Тұрақты табыңыз', 'Жақын маңдағы бос орындарды картадан көріңіз.'],
      ['Орынды брондаңыз', 'Картадан нақты орынды және уақытты белгілеңіз.'],
      ['QR арқылы кіріңіз', 'Шлагбаум нөміріңізді автоматты түрде таниды.'],
    ],
    title: 'Ашық бағалар',
    popular: 'Танымал',
    choose: 'Таңдау',
    plans: [
      { name: 'Сағаттық', unit: '/ сағаттан', features: ['Кез келген тұрақ', '15 минут тегін бас тарту', 'Kaspi төлемі'] },
      { name: 'Күндік', unit: '/ күн', features: ['24 сағат шектеусіз', '40% үнемдеу', 'Кіру-шығу шексіз', 'SMS еске салғыш'] },
      { name: 'Айлық абонемент', unit: '/ ай', features: ['Тұрақты бекітілген орын', 'ЭК зарядтау тегін', 'Жеке менеджер'] },
    ],
  },
  faq: {
    title: 'Жиі қойылатын сұрақтар',
    items: [
      ['Брондаудан бас тартуға бола ма?', 'Иә, брондаудан кейін 15 минут ішінде тегін бас тартып, ақшаңызды толық қайтара аласыз.'],
      ['Қандай төлем тәсілдері бар?', 'Kaspi Pay, Halyk Bank, Visa және Mastercard карталары қабылданады.'],
      ['Уақытым біткенде не болады?', 'Аяқталуына 15 минут қалғанда SMS келеді. Бір батырмамен уақытты ұзартуға болады.'],
      ['Шлагбаумнан қалай өтемін?', 'Камера көлік нөміріңізді автоматты түрде таниды. Қажет болса, QR кодты көрсетсеңіз жеткілікті.'],
    ],
  },
  footer: {
    tagline: 'Ақтаудағы ақылды автотұрақ платформасы',
    rights: '© 2026 Тұрақ.kz. Барлық құқықтар қорғалған.',
  },
}

type Dict = typeof kk

const ru: Dict = {
  nav: {
    links: ['Парковки', 'Преимущества', 'Сравнение', 'Цены', 'Вопросы'],
    book: 'Забронировать',
    home: 'Тұрақ.kz главная',
    main: 'Главное меню',
    mobile: 'Мобильное меню',
    open: 'Открыть меню',
    close: 'Закрыть меню',
    language: 'Выбор языка',
  },
  hero: {
    badge: 'Сейчас в Актау 312 свободных мест',
    titleA: 'Место для вашей машины — ',
    titleB: 'за 30 секунд',
    text: 'Смотрите свободные места на парковках Актау в реальном времени и бронируйте заранее. Интерфейс на казахском, русском и английском, оплата через Kaspi и никаких скрытых комиссий.',
    find: 'Найти место',
    why: 'Почему мы?',
    stats: ['парковок', 'мест', 'время брони'],
    sec: 'сек',
    imageAlt: 'Современная парковка со свободными местами, отмеченными зелёным',
    cardPlace: 'Ж/д вокзал, Актау',
    guarded: 'Охраняется',
    free: 'свободно',
  },
  booking: {
    eyebrow: 'Карта в реальном времени',
    title: 'Выберите место на карте',
    text: 'В отличие от других сайтов, мы показываем, какое именно место свободно. Выберите, укажите время — готово.',
    lots: { station: 'Ж/д вокзал', embankment: 'Набережная', airport: 'Аэропорт' },
    city: 'Актау',
    perHour: '₸/час',
    chooseLot: 'Выбор парковки',
    legendFree: 'Свободно',
    legendTaken: 'Занято',
    legendSelected: 'Выбрано',
    ev: 'Электрозарядка',
    accessible: 'Для людей с инвалидностью',
    freeSpots: 'свободных мест',
    spotLabel: (id: string, taken: boolean) => `Место ${id}, ${taken ? 'занято' : 'свободно'}`,
    entrance: 'Въезд',
    form: 'Бронирование',
    lot: 'Парковка',
    spot: 'Место',
    notSelected: 'Не выбрано',
    duration: 'Длительность',
    hours: 'ч',
    day: '1 день',
    plate: 'Номер авто',
    format: 'Формат: 123 ABC 02',
    total: 'Итого',
    pay: 'Оплатить через Kaspi',
    cancel: 'Бесплатная отмена в течение 15 минут',
    success: 'Место забронировано!',
  },
  advantages: {
    eyebrow: 'Преимущества',
    title: 'Чем мы лучше других сайтов?',
    items: [
      ['Интерфейс на трёх языках', 'Сайт полностью на казахском, русском и английском. Язык переключается одной кнопкой.'],
      ['Карта в реальном времени', 'Датчики обновляют статус каждого места каждую секунду.'],
      ['Оплата Kaspi и Halyk', 'Привычные платёжные системы. Не нужно вводить данные карты.'],
      ['Без скрытых комиссий', 'Платите ту цену, что видите. Никаких сервисных сборов.'],
      ['Зарядка электромобилей', 'На каждой парковке есть места с зарядкой — их легко найти фильтром.'],
      ['Видеонаблюдение 24/7', 'Все партнёрские парковки охраняются, ваш автомобиль застрахован.'],
    ],
  },
  comparison: {
    eyebrow: 'Сравнение',
    title: 'Тұрақ.kz и другие сервисы',
    feature: 'Возможность',
    others: 'Другие сайты',
    yes: 'Да',
    no: 'Нет',
    rows: [
      'Интерфейс на казахском',
      'Выбор конкретного места на карте',
      'Оплата через Kaspi',
      'Сервисная комиссия',
      'Бесплатная отмена',
      'Фильтр зарядки для электромобилей',
      'Месячный абонемент',
    ],
    some: 'У некоторых',
    minutes: '15 минут',
  },
  pricing: {
    how: 'Как это работает?',
    steps: [
      ['Найдите парковку', 'Посмотрите свободные места поблизости на карте.'],
      ['Забронируйте место', 'Выберите конкретное место и время на карте.'],
      ['Въезжайте по QR', 'Шлагбаум автоматически распознает ваш номер.'],
    ],
    title: 'Прозрачные цены',
    popular: 'Популярный',
    choose: 'Выбрать',
    plans: [
      { name: 'Почасовой', unit: '/ от часа', features: ['Любая парковка', 'Бесплатная отмена 15 минут', 'Оплата Kaspi'] },
      { name: 'Дневной', unit: '/ день', features: ['24 часа без ограничений', 'Экономия 40%', 'Безлимитный въезд-выезд', 'SMS-напоминание'] },
      { name: 'Месячный абонемент', unit: '/ месяц', features: ['Закреплённое место', 'Бесплатная электрозарядка', 'Личный менеджер'] },
    ],
  },
  faq: {
    title: 'Частые вопросы',
    items: [
      ['Можно ли отменить бронь?', 'Да, в течение 15 минут после бронирования можно бесплатно отменить и получить полный возврат.'],
      ['Какие способы оплаты есть?', 'Принимаем Kaspi Pay, Halyk Bank, карты Visa и Mastercard.'],
      ['Что будет, когда время закончится?', 'За 15 минут до окончания придёт SMS. Продлить время можно одной кнопкой.'],
      ['Как проехать через шлагбаум?', 'Камера автоматически распознает номер. При необходимости достаточно показать QR-код.'],
    ],
  },
  footer: {
    tagline: 'Умная парковочная платформа Актау',
    rights: '© 2026 Тұрақ.kz. Все права защищены.',
  },
}

const en: Dict = {
  nav: {
    links: ['Parking', 'Advantages', 'Compare', 'Pricing', 'FAQ'],
    book: 'Book a spot',
    home: 'Тұрақ.kz home',
    main: 'Main menu',
    mobile: 'Mobile menu',
    open: 'Open menu',
    close: 'Close menu',
    language: 'Choose language',
  },
  hero: {
    badge: '312 spots available in Aktau right now',
    titleA: 'A spot for your car — ',
    titleB: 'in 30 seconds',
    text: 'See free spaces at Aktau parking lots in real time and book ahead. Available in Kazakh, Russian and English, with Kaspi payments and no hidden fees.',
    find: 'Find a spot',
    why: 'Why us?',
    stats: ['parking lots', 'spots', 'to book'],
    sec: 'sec',
    imageAlt: 'Modern parking lot with free spaces marked in green',
    cardPlace: 'Railway Station, Aktau',
    guarded: 'Guarded',
    free: 'free',
  },
  booking: {
    eyebrow: 'Live map',
    title: 'Pick your spot on the map',
    text: 'Unlike other sites, we show exactly which space is free. Pick one, set the time — done.',
    lots: { station: 'Railway Station', embankment: 'Embankment', airport: 'Airport' },
    city: 'Aktau',
    perHour: '₸/hr',
    chooseLot: 'Choose a parking lot',
    legendFree: 'Free',
    legendTaken: 'Taken',
    legendSelected: 'Selected',
    ev: 'EV charging',
    accessible: 'Accessible',
    freeSpots: 'free spots',
    spotLabel: (id: string, taken: boolean) => `Spot ${id}, ${taken ? 'taken' : 'free'}`,
    entrance: 'Entrance',
    form: 'Booking',
    lot: 'Parking',
    spot: 'Spot',
    notSelected: 'Not selected',
    duration: 'Duration',
    hours: 'h',
    day: '1 day',
    plate: 'License plate',
    format: 'Format: 123 ABC 02',
    total: 'Total',
    pay: 'Pay with Kaspi',
    cancel: 'Free cancellation within 15 minutes',
    success: 'Spot booked!',
  },
  advantages: {
    eyebrow: 'Advantages',
    title: 'Why we beat other sites',
    items: [
      ['Three-language interface', 'The whole site is in Kazakh, Russian and English. Switch language with one tap.'],
      ['Real-time map', 'Sensors update the status of every space every second.'],
      ['Kaspi and Halyk payments', 'Familiar local payment systems. No need to enter card details.'],
      ['No hidden fees', 'You pay the price you see. No service charges or extras.'],
      ['EV charging', 'Every lot has charging spots, easy to find with a filter.'],
      ['24/7 video surveillance', 'All partner lots are guarded and your car is insured.'],
    ],
  },
  comparison: {
    eyebrow: 'Compare',
    title: 'Тұрақ.kz vs other services',
    feature: 'Feature',
    others: 'Other sites',
    yes: 'Yes',
    no: 'No',
    rows: [
      'Kazakh-language interface',
      'Pick an exact spot on the map',
      'Kaspi payments',
      'Service fee',
      'Free cancellation',
      'EV charging filter',
      'Monthly pass',
    ],
    some: 'Some',
    minutes: '15 minutes',
  },
  pricing: {
    how: 'How it works',
    steps: [
      ['Find a lot', 'See free spaces nearby on the map.'],
      ['Book a spot', 'Choose an exact space and time on the map.'],
      ['Enter with QR', 'The barrier recognizes your plate automatically.'],
    ],
    title: 'Transparent pricing',
    popular: 'Popular',
    choose: 'Choose',
    plans: [
      { name: 'Hourly', unit: '/ per hour', features: ['Any parking lot', '15-minute free cancellation', 'Kaspi payment'] },
      { name: 'Daily', unit: '/ day', features: ['24 hours unlimited', 'Save 40%', 'Unlimited in & out', 'SMS reminder'] },
      { name: 'Monthly pass', unit: '/ month', features: ['Reserved fixed spot', 'Free EV charging', 'Personal manager'] },
    ],
  },
  faq: {
    title: 'Frequently asked questions',
    items: [
      ['Can I cancel a booking?', 'Yes, within 15 minutes of booking you can cancel for free and get a full refund.'],
      ['What payment methods are accepted?', 'Kaspi Pay, Halyk Bank, Visa and Mastercard.'],
      ['What happens when my time runs out?', 'You get an SMS 15 minutes before the end. Extend your time with one tap.'],
      ['How do I pass the barrier?', 'A camera recognizes your plate automatically. If needed, just show the QR code.'],
    ],
  },
  footer: {
    tagline: 'Smart parking platform for Aktau',
    rights: '© 2026 Тұрақ.kz. All rights reserved.',
  },
}

const dictionaries: Record<Lang, Dict> = { kk, ru, en }

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Dict }>({
  lang: 'kk',
  setLang: () => {},
  t: kk,
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('kk')

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return <LangContext.Provider value={{ lang, setLang, t: dictionaries[lang] }}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}
