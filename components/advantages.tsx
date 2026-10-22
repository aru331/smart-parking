import { Languages, Map, Wallet, Zap, Camera, BadgePercent } from 'lucide-react'

const items = [
  { icon: Languages, title: 'Толық қазақша интерфейс', text: 'Сайттың барлық бөлімі, хабарламалар мен түбіртектер мемлекеттік тілде. Орыс тілі де қолжетімді.' },
  { icon: Map, title: 'Нақты уақыттағы карта', text: 'Датчиктер арқылы әр орынның бос немесе бос емес екенін секунд сайын жаңартамыз.' },
  { icon: Wallet, title: 'Kaspi және Halyk төлемі', text: 'Қазақстандықтарға таныс төлем жүйелері. Карта деректерін енгізудің қажеті жоқ.' },
  { icon: BadgePercent, title: 'Жасырын комиссия жоқ', text: 'Көрген бағаңызды төлейсіз. Сервистік алым мен қосымша төлемдер жоқ.' },
  { icon: Zap, title: 'Электромобильге зарядтау', text: 'Әр тұрақта ЭК зарядтау орындары бар. Оларды картадан бөлек сүзгімен табуға болады.' },
  { icon: Camera, title: '24/7 бейнебақылау', text: 'Барлық серіктес тұрақтар күзетіледі, көлігіңіз сақтандырылған.' },
]

export function Advantages() {
  return (
    <section id="advantages" className="scroll-mt-16 bg-secondary py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Артықшылықтар</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-bold md:text-4xl">Басқа сайттардан неміз артық?</h2>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border bg-card p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
