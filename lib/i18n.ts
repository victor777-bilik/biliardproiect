export type Lang = "ro" | "en" | "ru";

export interface Translations {
  nav: {
    about: string;
    prices: string;
    gallery: string;
    instructors: string;
    contact: string;
    reserve: string;
  };
  hero: {
    tagline: string;
    heading1: string;
    heading2: string;
    sub: string;
    ctaReserve: string;
    ctaPrices: string;
    scrollHint: string;
    welcomeHeading: string;
    welcomeTable: string;
    discover: string;
    modes: { american: string; ruseasca: string; snooker: string };
    modesLabel: string;
  };
  about: {
    label: string;
    heading: string;
    description: string;
    cards: Array<{ title: string; desc: string }>;
  };
  prices: {
    label: string;
    heading: string;
    tableRent: string;
    subscriptions: string;
    extras: string;
    tarife: Array<{ interval: string; pret: string }>;
    abonamente: Array<{
      name: string;
      price: string;
      period: string;
      highlighted?: boolean;
      benefits: string[];
    }>;
    popular: string;
  };
  gallery: {
    label: string;
    heading: string;
    images: string[];
  };
  instructors: {
    label: string;
    heading: string;
    description: string;
    helpsLabel: string;
    contactLabel: string;
    list: Array<{
      name: string;
      role: string;
      bio: string;
      helps: string[];
      phone: string;
      email: string;
    }>;
  };
  contact: {
    label: string;
    heading: string;
    sentHeading: string;
    sentDesc: string;
    sending: string;
    errorMsg: string;
    fieldName: string;
    fieldNamePlaceholder: string;
    fieldPhone: string;
    fieldDate: string;
    fieldTime: string;
    fieldTables: string;
    tableOptions: string[];
    submit: string;
    schedule: string;
    scheduleRows: Array<{ day: string; hours: string }>;
    findUs: string;
    address: string;
    phoneLabel: string;
    emailLabel: string;
    mapPlaceholder: string;
    directions: string;
  };
  footer: {
    copyright: string;
  };
}

const ro: Translations = {
  nav: {
    about: "Despre noi",
    prices: "Prețuri",
    gallery: "Galerie",
    instructors: "Instructori",
    contact: "Contact",
    reserve: "Rezervă o masă",
  },
  hero: {
    tagline: "Din 2012 în inima orașului",
    heading1: "Eleganță. Precizie.",
    heading2: "Pasiune.",
    sub: "Aici fiecare lovitură contează.",
    ctaReserve: "Rezervă o masă",
    ctaPrices: "Vezi prețurile",
    scrollHint: "Derulează pentru spargere",
    welcomeHeading: "Bun venit la",
    welcomeTable: "masă",
    discover: "Descoperă clubul",
    modes: {
      american: "Pool american",
      ruseasca: "Piramidă rusească",
      snooker: "Snooker",
    },
    modesLabel: "Alege-ți jocul",
  },
  about: {
    label: "Despre noi",
    heading: "Mai mult decât un club",
    description:
      "De peste un deceniu, locul unde pasionații de biliard se întâlnesc, joacă și se relaxează.",
    cards: [
      {
        title: "Mese profesionale 9ft",
        desc: "12 mese de turneu, postav Simonis 860 și bile Aramith.",
      },
      {
        title: "Lounge & Bar",
        desc: "Cocktailuri, cafea de specialitate și whisky rar, la masă.",
      },
      {
        title: "Turnee săptămânale",
        desc: "Joi seara: turneu open cu premii, pentru toate nivelurile.",
      },
      {
        title: "Instructor dedicat",
        desc: "Lecții individuale sau de grup, de la prima lovitură la jocul de poziție.",
      },
    ],
  },
  prices: {
    label: "Tarife",
    heading: "Prețuri corecte, joc pe măsură",
    tableRent: "Închiriere masă",
    subscriptions: "Abonamente",
    extras:
      "Închiriere tac profesional: 10 lei · Lecție cu instructor: 80 lei / oră",
    tarife: [
      { interval: "Luni – Vineri, 12:00 – 18:00", pret: "30 lei / oră" },
      { interval: "Luni – Vineri, 18:00 – 02:00", pret: "40 lei / oră" },
      { interval: "Weekend & sărbători", pret: "45 lei / oră" },
      {
        interval: "Happy Hour (Luni – Joi, 12:00 – 16:00)",
        pret: "20 lei / oră",
      },
    ],
    abonamente: [
      {
        name: "Membru",
        price: "150 lei",
        period: "/ lună",
        benefits: [
          "10 ore de joc incluse",
          "Reducere 15% la bar",
          "Prioritate la rezervări",
        ],
      },
      {
        name: "Royal",
        price: "300 lei",
        period: "/ lună",
        highlighted: true,
        benefits: [
          "Ore de joc nelimitate",
          "Reducere 25% la bar",
          "Înscriere gratuită la turnee",
          "Dulap personal pentru tac",
        ],
      },
      {
        name: "Student",
        price: "90 lei",
        period: "/ lună",
        benefits: [
          "8 ore de joc incluse",
          "Valabil cu carnet de student",
          "Acces la liga amatori",
        ],
      },
    ],
    popular: "Popular",
  },
  gallery: {
    label: "Galerie",
    heading: "O privire înăuntru",
    images: [
      "Sala principală",
      "Mese de turneu",
      "Lounge & Bar",
      "Turneul de joi",
      "Zona VIP",
      "Colecția de tacuri",
    ],
  },
  instructors: {
    label: "Instructori",
    heading: "Învață de la cei mai buni",
    description:
      "Antrenori cu experiență de turneu, gata să te ducă la nivelul următor — de la prima lovitură la jocul de poziție.",
    helpsLabel: "Te ajută cu",
    contactLabel: "Contact direct",
    list: [
      {
        name: "Andrei Munteanu",
        role: "Antrenor principal",
        bio: "Fost campion național, peste 15 ani de experiență competițională.",
        helps: ["Tehnică de bază", "Joc de poziție", "Mental de joc"],
        phone: "+373 69 123 456",
        email: "andrei@billiardhall.md",
      },
      {
        name: "Victor Rusu",
        role: "Instructor snooker",
        bio: "Specialist în snooker, lucrează cu juniori și jucători avansați.",
        helps: ["Snooker", "Control bilă albă", "Break-uri lungi"],
        phone: "+373 69 234 567",
        email: "victor@billiardhall.md",
      },
      {
        name: "Elena Cojocaru",
        role: "Instructor pool",
        bio: "Campioană la pool 9-ball, axată pe pregătirea pentru turnee.",
        helps: ["Pool 8 & 9", "Efecte și spin", "Pregătire turnee"],
        phone: "+373 69 345 678",
        email: "elena@billiardhall.md",
      },
    ],
  },
  contact: {
    label: "Contact & Rezervări",
    heading: "Masa ta te așteaptă",
    sentHeading: "Rezervare trimisă!",
    sentDesc: "Te sunăm în scurt timp pentru confirmare.",
    sending: "Se trimite…",
    errorMsg: "Ceva n-a mers. Sună-ne direct la 022 509 499.",
    fieldName: "Nume",
    fieldNamePlaceholder: "Numele tău",
    fieldPhone: "Telefon",
    fieldDate: "Data",
    fieldTime: "Ora",
    fieldTables: "Număr de mese",
    tableOptions: ["1 masă", "2 mese", "3 mese", "4 sau mai multe"],
    submit: "Trimite rezervarea",
    schedule: "Program",
    scheduleRows: [
      { day: "Luni – Joi", hours: "10:00 – 02:00" },
      { day: "Vineri – Sâmbătă", hours: "10:00 – 04:00" },
      { day: "Duminică", hours: "10:00 – 02:00" },
    ],
    findUs: "Ne găsești la",
    address: "Strada Calea Ieșilor 10, Chișinău",
    phoneLabel: "Telefon:",
    emailLabel: "Email:",
    mapPlaceholder: "Hartă — adaugă embed-ul Google Maps aici",
    directions: "Arată direcția",
  },
  footer: {
    copyright: "Billiard Hall",
  },
};

const en: Translations = {
  nav: {
    about: "About us",
    prices: "Prices",
    gallery: "Gallery",
    instructors: "Instructors",
    contact: "Contact",
    reserve: "Reserve a table",
  },
  hero: {
    tagline: "Since 2012, in the heart of the city",
    heading1: "Elegance. Precision.",
    heading2: "Passion.",
    sub: "Where every shot counts.",
    ctaReserve: "Reserve a table",
    ctaPrices: "View prices",
    scrollHint: "Scroll to break",
    welcomeHeading: "Welcome to the",
    welcomeTable: "table",
    discover: "Discover the club",
    modes: {
      american: "American pool",
      ruseasca: "Russian pyramid",
      snooker: "Snooker",
    },
    modesLabel: "Choose your game",
  },
  about: {
    label: "About us",
    heading: "More than a club",
    description:
      "For over a decade, the place where billiard lovers meet, play and unwind.",
    cards: [
      {
        title: "Professional 9ft tables",
        desc: "12 tournament tables, Simonis 860 cloth and Aramith balls.",
      },
      {
        title: "Lounge & Bar",
        desc: "Cocktails, specialty coffee and rare whisky, at your table.",
      },
      {
        title: "Weekly tournaments",
        desc: "Thursdays: open tournament with prizes, for all levels.",
      },
      {
        title: "Dedicated instructor",
        desc: "Private or group lessons, from your first shot to position play.",
      },
    ],
  },
  prices: {
    label: "Rates",
    heading: "Fair prices, game to match",
    tableRent: "Table rental",
    subscriptions: "Memberships",
    extras:
      "Professional cue rental: 10 RON · Lesson with instructor: 80 RON / hour",
    tarife: [
      { interval: "Mon – Fri, 12:00 – 18:00", pret: "30 RON / hour" },
      { interval: "Mon – Fri, 18:00 – 02:00", pret: "40 RON / hour" },
      { interval: "Weekend & holidays", pret: "45 RON / hour" },
      { interval: "Happy Hour (Mon – Thu, 12:00 – 16:00)", pret: "20 RON / hour" },
    ],
    abonamente: [
      {
        name: "Member",
        price: "150 RON",
        period: "/ month",
        benefits: [
          "10 hours of play included",
          "15% bar discount",
          "Reservation priority",
        ],
      },
      {
        name: "Royal",
        price: "300 RON",
        period: "/ month",
        highlighted: true,
        benefits: [
          "Unlimited play hours",
          "25% bar discount",
          "Free tournament entry",
          "Personal cue locker",
        ],
      },
      {
        name: "Student",
        price: "90 RON",
        period: "/ month",
        benefits: [
          "8 hours of play included",
          "Valid with student ID",
          "Access to amateur league",
        ],
      },
    ],
    popular: "Popular",
  },
  gallery: {
    label: "Gallery",
    heading: "A look inside",
    images: [
      "Main hall",
      "Tournament tables",
      "Lounge & Bar",
      "Thursday tournament",
      "VIP area",
      "Cue collection",
    ],
  },
  instructors: {
    label: "Instructors",
    heading: "Learn from the best",
    description:
      "Tournament-tested coaches ready to take your game to the next level — from your first shot to position play.",
    helpsLabel: "Helps you with",
    contactLabel: "Direct contact",
    list: [
      {
        name: "Andrei Munteanu",
        role: "Head coach",
        bio: "Former national champion with over 15 years of competitive experience.",
        helps: ["Fundamentals", "Position play", "Mental game"],
        phone: "+373 69 123 456",
        email: "andrei@billiardhall.md",
      },
      {
        name: "Victor Rusu",
        role: "Snooker instructor",
        bio: "Snooker specialist working with juniors and advanced players.",
        helps: ["Snooker", "Cue ball control", "Long breaks"],
        phone: "+373 69 234 567",
        email: "victor@billiardhall.md",
      },
      {
        name: "Elena Cojocaru",
        role: "Pool instructor",
        bio: "9-ball pool champion focused on tournament preparation.",
        helps: ["8 & 9-ball pool", "Spin & english", "Tournament prep"],
        phone: "+373 69 345 678",
        email: "elena@billiardhall.md",
      },
    ],
  },
  contact: {
    label: "Contact & Reservations",
    heading: "Your table awaits",
    sentHeading: "Reservation sent!",
    sentDesc: "We'll call you shortly to confirm.",
    sending: "Sending…",
    errorMsg: "Something went wrong. Please call us at 022 509 499.",
    fieldName: "Name",
    fieldNamePlaceholder: "Your name",
    fieldPhone: "Phone",
    fieldDate: "Date",
    fieldTime: "Time",
    fieldTables: "Number of tables",
    tableOptions: ["1 table", "2 tables", "3 tables", "4 or more"],
    submit: "Send reservation",
    schedule: "Schedule",
    scheduleRows: [
      { day: "Mon – Thu", hours: "10:00 – 02:00" },
      { day: "Fri – Sat", hours: "10:00 – 04:00" },
      { day: "Sunday", hours: "10:00 – 02:00" },
    ],
    findUs: "Find us at",
    address: "10 Calea Ieșilor St., Chișinău",
    phoneLabel: "Phone:",
    emailLabel: "Email:",
    mapPlaceholder: "Map — add Google Maps embed here",
    directions: "Get directions",
  },
  footer: {
    copyright: "Billiard Hall",
  },
};

const ru: Translations = {
  nav: {
    about: "О нас",
    prices: "Цены",
    gallery: "Галерея",
    instructors: "Инструкторы",
    contact: "Контакт",
    reserve: "Забронировать стол",
  },
  hero: {
    tagline: "С 2012 года в сердце города",
    heading1: "Элегантность. Точность.",
    heading2: "Страсть.",
    sub: "Здесь важен каждый удар.",
    ctaReserve: "Забронировать стол",
    ctaPrices: "Посмотреть цены",
    scrollHint: "Прокрутите для удара",
    welcomeHeading: "Добро пожаловать за",
    welcomeTable: "стол",
    discover: "Открыть клуб",
    modes: {
      american: "Американский пул",
      ruseasca: "Русская пирамида",
      snooker: "Снукер",
    },
    modesLabel: "Выберите игру",
  },
  about: {
    label: "О нас",
    heading: "Больше чем клуб",
    description:
      "Вот уже более десяти лет — место, где любители бильярда встречаются, играют и отдыхают.",
    cards: [
      {
        title: "Профессиональные столы 9ft",
        desc: "12 турнирных столов, сукно Simonis 860 и шары Aramith.",
      },
      {
        title: "Lounge & Bar",
        desc: "Коктейли, specialty-кофе и редкий виски — прямо к столу.",
      },
      {
        title: "Еженедельные турниры",
        desc: "По четвергам: открытый турнир с призами, для любого уровня.",
      },
      {
        title: "Личный инструктор",
        desc: "Индивидуальные или групповые уроки — от первого удара до позиционной игры.",
      },
    ],
  },
  prices: {
    label: "Тарифы",
    heading: "Честные цены, достойная игра",
    tableRent: "Аренда стола",
    subscriptions: "Абонементы",
    extras:
      "Аренда профессионального кия: 10 RON · Урок с инструктором: 80 RON / час",
    tarife: [
      { interval: "Пн – Пт, 12:00 – 18:00", pret: "30 RON / час" },
      { interval: "Пн – Пт, 18:00 – 02:00", pret: "40 RON / час" },
      { interval: "Выходные и праздники", pret: "45 RON / час" },
      {
        interval: "Happy Hour (Пн – Чт, 12:00 – 16:00)",
        pret: "20 RON / час",
      },
    ],
    abonamente: [
      {
        name: "Участник",
        price: "150 RON",
        period: "/ месяц",
        benefits: [
          "10 часов игры включено",
          "Скидка 15% в баре",
          "Приоритет в бронировании",
        ],
      },
      {
        name: "Royal",
        price: "300 RON",
        period: "/ месяц",
        highlighted: true,
        benefits: [
          "Неограниченное время игры",
          "Скидка 25% в баре",
          "Бесплатное участие в турнирах",
          "Персональный шкафчик для кия",
        ],
      },
      {
        name: "Студент",
        price: "90 RON",
        period: "/ месяц",
        benefits: [
          "8 часов игры включено",
          "Действительно при наличии студ. билета",
          "Доступ к любительской лиге",
        ],
      },
    ],
    popular: "Популярно",
  },
  gallery: {
    label: "Галерея",
    heading: "Взгляд изнутри",
    images: [
      "Главный зал",
      "Турнирные столы",
      "Lounge & Bar",
      "Турнир по четвергам",
      "VIP-зона",
      "Коллекция киёв",
    ],
  },
  instructors: {
    label: "Инструкторы",
    heading: "Учитесь у лучших",
    description:
      "Тренеры с турнирным опытом, готовые поднять вашу игру на новый уровень — от первого удара до позиционной игры.",
    helpsLabel: "Поможет с",
    contactLabel: "Прямой контакт",
    list: [
      {
        name: "Andrei Munteanu",
        role: "Главный тренер",
        bio: "Бывший чемпион страны с более чем 15-летним соревновательным опытом.",
        helps: ["Основы техники", "Позиционная игра", "Психология игры"],
        phone: "+373 69 123 456",
        email: "andrei@billiardhall.md",
      },
      {
        name: "Victor Rusu",
        role: "Инструктор по снукеру",
        bio: "Специалист по снукеру, работает с юниорами и продвинутыми игроками.",
        helps: ["Снукер", "Контроль битка", "Длинные брейки"],
        phone: "+373 69 234 567",
        email: "victor@billiardhall.md",
      },
      {
        name: "Elena Cojocaru",
        role: "Инструктор по пулу",
        bio: "Чемпионка по пулу 9, специализируется на подготовке к турнирам.",
        helps: ["Пул 8 и 9", "Винты и эффекты", "Подготовка к турнирам"],
        phone: "+373 69 345 678",
        email: "elena@billiardhall.md",
      },
    ],
  },
  contact: {
    label: "Контакт и бронирование",
    heading: "Ваш стол ждёт вас",
    sentHeading: "Бронирование отправлено!",
    sentDesc: "Перезвоним вам в ближайшее время для подтверждения.",
    sending: "Отправка…",
    errorMsg: "Что-то пошло не так. Позвоните нам: 022 509 499.",
    fieldName: "Имя",
    fieldNamePlaceholder: "Ваше имя",
    fieldPhone: "Телефон",
    fieldDate: "Дата",
    fieldTime: "Время",
    fieldTables: "Количество столов",
    tableOptions: ["1 стол", "2 стола", "3 стола", "4 и более"],
    submit: "Отправить бронирование",
    schedule: "Расписание",
    scheduleRows: [
      { day: "Пн – Чт", hours: "10:00 – 02:00" },
      { day: "Пт – Сб", hours: "10:00 – 04:00" },
      { day: "Воскресенье", hours: "10:00 – 02:00" },
    ],
    findUs: "Мы находимся",
    address: "ул. Кяля Йешилор, 10, Кишинёв",
    phoneLabel: "Телефон:",
    emailLabel: "Эл. почта:",
    mapPlaceholder: "Карта — добавьте встроенную карту Google Maps",
    directions: "Маршрут",
  },
  footer: {
    copyright: "Billiard Hall",
  },
};

export const translations: Record<Lang, Translations> = { ro, en, ru };
