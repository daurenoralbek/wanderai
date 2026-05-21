export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  { code: 'kk', name: 'Kazakh', native: 'Қазақша', flag: '🇰🇿' },
  { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', native: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', native: 'Português', flag: '🇵🇹' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe', flag: '🇹🇷' },
  { code: 'zh', name: 'Chinese', native: '中文', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', native: '한국어', flag: '🇰🇷' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦' },
] as const;

export type LocaleCode = (typeof LANGUAGES)[number]['code'];

type Dict = Record<string, string>;

const en: Dict = {
  'nav.signIn': 'Sign in',
  'nav.signUp': 'Sign up',
  'nav.signOut': 'Sign out',

  'hero.title.line1': 'Love travel,',
  'hero.title.line2': 'hate planning?',
  'hero.subtitle':
    'Plan your next adventure in seconds with the power of AI. Just tell us where, how long, and what you love.',
  'hero.feature.free': 'Free to use',
  'hero.feature.instant': 'Instant results',
  'hero.feature.personalized': 'Personalized',

  'form.destination.label': 'Destination',
  'form.destination.placeholder': 'Where do you want to go?',
  'form.days.label': 'How many days?',
  'form.days.unit': 'days (1–30)',
  'form.preferences.label': 'What are you into?',
  'form.submit': 'Plan trip',
  'form.submit.loading': 'Planning…',

  'pref.food': 'Food',
  'pref.outdoors': 'Outdoors',
  'pref.active': 'Active',
  'pref.petFriendly': 'Pet friendly',
  'pref.vegetarian': 'Vegetarian',
  'pref.nightlife': 'Nightlife',
  'pref.culture': 'Culture',
  'pref.indoors': 'Indoors',
  'pref.relaxation': 'Relaxation',
  'pref.childFriendly': 'Child friendly',
  'pref.vegan': 'Vegan',

  'howItWorks.label': 'How it works',
  'howItWorks.title': 'Adventure awaits',
  'howItWorks.card1':
    'Enter your destination and get an itinerary in seconds.',
  'howItWorks.card2':
    'Read your itinerary and refine your trip with a chat.',

  'examples.label': 'Example trips',
  'examples.title': 'Get inspired',
  'examples.viewItinerary': 'View itinerary',

  'reviews.label': 'Reviews',
  'reviews.title': 'Read what our users are saying',
  'reviews.happyTraveler': 'Happy traveler',

  'cta.title': 'Sign up and start planning your next adventure',
  'cta.subtitle':
    'Save your trips, get personalized suggestions, and unlock unlimited refinements. Free forever.',

  'footer.tagline': 'Plan smarter, wander further.',

  'trip.back': 'Back',
  'trip.regenerate': 'Regenerate',
  'trip.startOver': 'Start over',
  'trip.itineraryHeader': 'Your itinerary',
  'trip.day': 'Day',
  'trip.days': 'days',
  'trip.dayOne': 'day',
  'trip.morning': 'Morning',
  'trip.afternoon': 'Afternoon',
  'trip.evening': 'Evening',
  'trip.tip': 'Tip:',
  'trip.highlights': 'Trip highlights',
  'trip.loading.title': 'Crafting your {duration}-day adventure',
  'trip.loading.subtitle':
    'Our AI is hand-picking activities, restaurants, and hidden gems for you.',
  'trip.error.title': 'We hit a snag',
  'trip.error.tryAgain': 'Try again',
  'trip.error.planNew': 'Plan a new trip',
  'trip.map.title': 'Map view',
  'trip.map.unavailable': 'Map coordinates will appear here once your trip generates.',

  'chat.title': 'Refine your trip',
  'chat.subtitle': 'Ask anything or request changes',
  'chat.placeholder':
    'Suggest changes or ask questions about your trip…',
  'chat.suggestions.intro': 'Try one of these to get started:',
  'chat.suggestion.day2': 'Make day 2 more relaxing',
  'chat.suggestion.veg': 'Add vegetarian dinner options',
  'chat.suggestion.sideTrip': 'Suggest a half-day side trip',
  'chat.suggestion.pack': 'What should I pack?',

  'signUp.title': 'Create your account',
  'signUp.subtitle':
    'Save your trips, refine endlessly, and never lose an idea.',
  'signUp.name': 'Name',
  'signUp.email': 'Email',
  'signUp.password': 'Password',
  'signUp.password.hint': 'At least 8 characters',
  'signUp.submit': 'Sign up',
  'signUp.submitting': 'Creating account…',
  'signUp.alreadyHaveAccount': 'Already have an account?',

  'signIn.title': 'Welcome back',
  'signIn.subtitle': 'Sign in to keep planning.',
  'signIn.submit': 'Sign in',
  'signIn.submitting': 'Signing in…',
  'signIn.newHere': 'New here?',

  'common.show': 'Show',
  'common.hide': 'Hide',
};

const kk: Dict = {
  'nav.signIn': 'Кіру',
  'nav.signUp': 'Тіркелу',
  'nav.signOut': 'Шығу',

  'hero.title.line1': 'Саяхатты жақсы көресіз,',
  'hero.title.line2': 'жоспарлауды жек көресіз бе?',
  'hero.subtitle':
    'Жасанды интеллект көмегімен келесі саяхатыңызды бірнеше секундта жоспарлаңыз. Қайда, қанша күн және не ұнайтыныңызды айтыңыз.',
  'hero.feature.free': 'Тегін',
  'hero.feature.instant': 'Жылдам нәтиже',
  'hero.feature.personalized': 'Жекелендірілген',

  'form.destination.label': 'Бағыт',
  'form.destination.placeholder': 'Қайда барғыңыз келеді?',
  'form.days.label': 'Қанша күн?',
  'form.days.unit': 'күн (1–30)',
  'form.preferences.label': 'Не қызықтырады?',
  'form.submit': 'Саяхатты жоспарлау',
  'form.submit.loading': 'Жоспарлауда…',

  'pref.food': 'Тағам',
  'pref.outdoors': 'Табиғат',
  'pref.active': 'Белсенді',
  'pref.petFriendly': 'Үй жануарларымен',
  'pref.vegetarian': 'Вегетариандық',
  'pref.nightlife': 'Түнгі өмір',
  'pref.culture': 'Мәдениет',
  'pref.indoors': 'Бөлме ішінде',
  'pref.relaxation': 'Демалыс',
  'pref.childFriendly': 'Балалармен',
  'pref.vegan': 'Веган',

  'howItWorks.label': 'Қалай жұмыс істейді',
  'howItWorks.title': 'Шытырман оқиғалар күтуде',
  'howItWorks.card1':
    'Бағытыңызды енгізіңіз және секундтарда маршрут алыңыз.',
  'howItWorks.card2':
    'Маршрутты оқып, чат арқылы саяхатыңызды жетілдіріңіз.',

  'examples.label': 'Мысал саяхаттар',
  'examples.title': 'Шабыт алыңыз',
  'examples.viewItinerary': 'Маршрутты көру',

  'reviews.label': 'Пікірлер',
  'reviews.title': 'Қолданушыларымыз не дейді',
  'reviews.happyTraveler': 'Бақытты саяхатшы',

  'cta.title': 'Тіркеліп, келесі саяхатыңызды жоспарлаңыз',
  'cta.subtitle':
    'Саяхаттарыңызды сақтаңыз, жекелендірілген ұсыныстар алыңыз және шексіз нақтылауларды ашыңыз. Мәңгі тегін.',

  'footer.tagline': 'Ақылды жоспарлаңыз, алысқа саяхаттаңыз.',

  'trip.back': 'Артқа',
  'trip.regenerate': 'Қайтадан жасау',
  'trip.startOver': 'Қайта бастау',
  'trip.itineraryHeader': 'Сіздің маршрутыңыз',
  'trip.day': 'Күн',
  'trip.days': 'күн',
  'trip.dayOne': 'күн',
  'trip.morning': 'Таң',
  'trip.afternoon': 'Түс',
  'trip.evening': 'Кеш',
  'trip.tip': 'Кеңес:',
  'trip.highlights': 'Саяхат жетістіктері',
  'trip.loading.title': '{duration} күндік саяхатыңыз жасалуда',
  'trip.loading.subtitle':
    'Біздің ЖИ сіз үшін іс-шараларды, мейрамханаларды және жасырын маржандарды таңдауда.',
  'trip.error.title': 'Қателік орын алды',
  'trip.error.tryAgain': 'Қайталау',
  'trip.error.planNew': 'Жаңа саяхат жоспарлау',
  'trip.map.title': 'Картадан көру',
  'trip.map.unavailable': 'Карта координаттары саяхат жасалғаннан кейін шығады.',

  'chat.title': 'Саяхатты жетілдіру',
  'chat.subtitle': 'Сұраңыз немесе өзгерістер енгізіңіз',
  'chat.placeholder':
    'Өзгерістерді ұсыныңыз немесе саяхат туралы сұраңыз…',
  'chat.suggestions.intro': 'Бастау үшін біреуін көріңіз:',
  'chat.suggestion.day2': '2-ші күнді тыныш етіңіз',
  'chat.suggestion.veg': 'Вегетариандық кешкі ас қосыңыз',
  'chat.suggestion.sideTrip': 'Жарты күндік қосымша саяхат ұсыныңыз',
  'chat.suggestion.pack': 'Не алып баруым керек?',

  'signUp.title': 'Аккаунт құру',
  'signUp.subtitle':
    'Саяхаттарыңызды сақтаңыз, шексіз жетілдіріңіз, идеяларыңызды жоғалтпаңыз.',
  'signUp.name': 'Аты',
  'signUp.email': 'Email',
  'signUp.password': 'Құпиясөз',
  'signUp.password.hint': 'Кемінде 8 таңба',
  'signUp.submit': 'Тіркелу',
  'signUp.submitting': 'Аккаунт жасалуда…',
  'signUp.alreadyHaveAccount': 'Аккаунтыңыз бар ма?',

  'signIn.title': 'Қош келдіңіз',
  'signIn.subtitle': 'Жоспарлауды жалғастыру үшін кіріңіз.',
  'signIn.submit': 'Кіру',
  'signIn.submitting': 'Кіруде…',
  'signIn.newHere': 'Жаңа қолданушысыз ба?',

  'common.show': 'Көрсету',
  'common.hide': 'Жасыру',
};

const ru: Dict = {
  'nav.signIn': 'Войти',
  'nav.signUp': 'Регистрация',
  'nav.signOut': 'Выйти',

  'hero.title.line1': 'Любите путешествовать,',
  'hero.title.line2': 'но не планировать?',
  'hero.subtitle':
    'Спланируйте следующее приключение за секунды с помощью ИИ. Просто скажите куда, на сколько и что любите.',
  'hero.feature.free': 'Бесплатно',
  'hero.feature.instant': 'Мгновенный результат',
  'hero.feature.personalized': 'Персонализировано',

  'form.destination.label': 'Направление',
  'form.destination.placeholder': 'Куда хотите поехать?',
  'form.days.label': 'Сколько дней?',
  'form.days.unit': 'дней (1–30)',
  'form.preferences.label': 'Что вас интересует?',
  'form.submit': 'Спланировать поездку',
  'form.submit.loading': 'Планирование…',

  'pref.food': 'Еда',
  'pref.outdoors': 'Природа',
  'pref.active': 'Активный отдых',
  'pref.petFriendly': 'С питомцами',
  'pref.vegetarian': 'Вегетарианское',
  'pref.nightlife': 'Ночная жизнь',
  'pref.culture': 'Культура',
  'pref.indoors': 'В помещении',
  'pref.relaxation': 'Релакс',
  'pref.childFriendly': 'С детьми',
  'pref.vegan': 'Веган',

  'howItWorks.label': 'Как это работает',
  'howItWorks.title': 'Приключения ждут',
  'howItWorks.card1':
    'Введите направление и получите маршрут за секунды.',
  'howItWorks.card2':
    'Читайте маршрут и улучшайте поездку через чат.',

  'examples.label': 'Примеры поездок',
  'examples.title': 'Вдохновитесь',
  'examples.viewItinerary': 'Посмотреть маршрут',

  'reviews.label': 'Отзывы',
  'reviews.title': 'Что говорят наши пользователи',
  'reviews.happyTraveler': 'Довольный путешественник',

  'cta.title': 'Зарегистрируйтесь и начните планировать',
  'cta.subtitle':
    'Сохраняйте поездки, получайте персональные подсказки и безлимитные уточнения. Бесплатно навсегда.',

  'footer.tagline': 'Планируйте умнее, путешествуйте дальше.',

  'trip.back': 'Назад',
  'trip.regenerate': 'Перегенерировать',
  'trip.startOver': 'Сначала',
  'trip.itineraryHeader': 'Ваш маршрут',
  'trip.day': 'День',
  'trip.days': 'дней',
  'trip.dayOne': 'день',
  'trip.morning': 'Утро',
  'trip.afternoon': 'День',
  'trip.evening': 'Вечер',
  'trip.tip': 'Совет:',
  'trip.highlights': 'Изюминки поездки',
  'trip.loading.title': 'Создаём ваш {duration}-дневный маршрут',
  'trip.loading.subtitle':
    'ИИ подбирает мероприятия, рестораны и скрытые жемчужины.',
  'trip.error.title': 'Что-то пошло не так',
  'trip.error.tryAgain': 'Повторить',
  'trip.error.planNew': 'Новая поездка',
  'trip.map.title': 'Карта',
  'trip.map.unavailable':
    'Координаты появятся, когда маршрут будет создан.',

  'chat.title': 'Улучшить поездку',
  'chat.subtitle': 'Спросите или внесите изменения',
  'chat.placeholder': 'Предложите изменения или задайте вопрос…',
  'chat.suggestions.intro': 'Попробуйте одно из:',
  'chat.suggestion.day2': 'Сделайте день 2 более спокойным',
  'chat.suggestion.veg': 'Добавьте вегетарианские ужины',
  'chat.suggestion.sideTrip': 'Предложите поездку на полдня',
  'chat.suggestion.pack': 'Что взять с собой?',

  'signUp.title': 'Создайте аккаунт',
  'signUp.subtitle':
    'Сохраняйте поездки, улучшайте бесконечно, не теряйте идеи.',
  'signUp.name': 'Имя',
  'signUp.email': 'Email',
  'signUp.password': 'Пароль',
  'signUp.password.hint': 'Минимум 8 символов',
  'signUp.submit': 'Зарегистрироваться',
  'signUp.submitting': 'Создание аккаунта…',
  'signUp.alreadyHaveAccount': 'Уже есть аккаунт?',

  'signIn.title': 'С возвращением',
  'signIn.subtitle': 'Войдите, чтобы продолжить.',
  'signIn.submit': 'Войти',
  'signIn.submitting': 'Вход…',
  'signIn.newHere': 'Впервые здесь?',

  'common.show': 'Показать',
  'common.hide': 'Скрыть',
};

const es: Dict = {
  'nav.signIn': 'Iniciar sesión',
  'nav.signUp': 'Registrarse',
  'nav.signOut': 'Cerrar sesión',
  'hero.title.line1': '¿Amas viajar,',
  'hero.title.line2': 'odias planificar?',
  'hero.subtitle':
    'Planifica tu próxima aventura en segundos con IA. Dinos a dónde, cuántos días y qué te gusta.',
  'hero.feature.free': 'Gratis',
  'hero.feature.instant': 'Resultados al instante',
  'hero.feature.personalized': 'Personalizado',
  'form.destination.label': 'Destino',
  'form.destination.placeholder': '¿Adónde quieres ir?',
  'form.days.label': '¿Cuántos días?',
  'form.preferences.label': '¿Qué te interesa?',
  'form.submit': 'Planear viaje',
  'pref.food': 'Comida',
  'pref.outdoors': 'Aire libre',
  'pref.active': 'Activo',
  'pref.petFriendly': 'Pet friendly',
  'pref.vegetarian': 'Vegetariano',
  'pref.nightlife': 'Vida nocturna',
  'pref.culture': 'Cultura',
  'pref.indoors': 'Interior',
  'pref.relaxation': 'Relax',
  'pref.childFriendly': 'Con niños',
  'pref.vegan': 'Vegano',
  'howItWorks.label': 'Cómo funciona',
  'howItWorks.title': 'La aventura te espera',
  'examples.label': 'Viajes de ejemplo',
  'examples.title': 'Inspírate',
  'reviews.label': 'Reseñas',
  'reviews.title': 'Lo que dicen nuestros usuarios',
  'cta.title': 'Regístrate y planifica tu próxima aventura',
};

const fr: Dict = {
  'nav.signIn': 'Connexion',
  'nav.signUp': "S'inscrire",
  'nav.signOut': 'Déconnexion',
  'hero.title.line1': 'Amour des voyages,',
  'hero.title.line2': 'horreur de la planification ?',
  'hero.subtitle':
    "Planifiez votre prochaine aventure en quelques secondes grâce à l'IA. Dites-nous où, combien de temps et ce que vous aimez.",
  'hero.feature.free': 'Gratuit',
  'hero.feature.instant': 'Résultats instantanés',
  'hero.feature.personalized': 'Personnalisé',
  'form.destination.label': 'Destination',
  'form.destination.placeholder': 'Où voulez-vous aller ?',
  'form.days.label': 'Combien de jours ?',
  'form.preferences.label': "Qu'est-ce qui vous intéresse ?",
  'form.submit': 'Planifier le voyage',
  'pref.food': 'Cuisine',
  'pref.outdoors': 'Plein air',
  'pref.active': 'Actif',
  'pref.petFriendly': 'Animaux acceptés',
  'pref.vegetarian': 'Végétarien',
  'pref.nightlife': 'Vie nocturne',
  'pref.culture': 'Culture',
  'pref.indoors': 'Intérieur',
  'pref.relaxation': 'Détente',
  'pref.childFriendly': 'Enfants bienvenus',
  'pref.vegan': 'Végan',
};

const de: Dict = {
  'nav.signIn': 'Anmelden',
  'nav.signUp': 'Registrieren',
  'nav.signOut': 'Abmelden',
  'hero.title.line1': 'Reisen lieben,',
  'hero.title.line2': 'planen hassen?',
  'hero.subtitle':
    'Plane dein nächstes Abenteuer in Sekunden mit KI. Sag uns wohin, wie lange und was du magst.',
  'hero.feature.free': 'Kostenlos',
  'hero.feature.instant': 'Sofortige Ergebnisse',
  'hero.feature.personalized': 'Personalisiert',
  'form.destination.label': 'Reiseziel',
  'form.destination.placeholder': 'Wohin möchtest du?',
  'form.days.label': 'Wie viele Tage?',
  'form.preferences.label': 'Was interessiert dich?',
  'form.submit': 'Reise planen',
  'pref.food': 'Essen',
  'pref.outdoors': 'Outdoor',
  'pref.active': 'Aktiv',
  'pref.petFriendly': 'Haustierfreundlich',
  'pref.vegetarian': 'Vegetarisch',
  'pref.nightlife': 'Nachtleben',
  'pref.culture': 'Kultur',
  'pref.indoors': 'Indoor',
  'pref.relaxation': 'Entspannung',
  'pref.childFriendly': 'Kinderfreundlich',
  'pref.vegan': 'Vegan',
};

const it: Dict = {
  'nav.signIn': 'Accedi',
  'nav.signUp': 'Registrati',
  'hero.title.line1': 'Ami viaggiare,',
  'hero.title.line2': 'odi pianificare?',
  'hero.subtitle':
    'Pianifica la tua prossima avventura in pochi secondi con l\'IA.',
  'form.submit': 'Pianifica viaggio',
};

const pt: Dict = {
  'nav.signIn': 'Entrar',
  'nav.signUp': 'Cadastrar',
  'hero.title.line1': 'Ama viajar,',
  'hero.title.line2': 'odeia planejar?',
  'hero.subtitle':
    'Planeje sua próxima aventura em segundos com IA.',
  'form.submit': 'Planejar viagem',
};

const tr: Dict = {
  'nav.signIn': 'Giriş yap',
  'nav.signUp': 'Kaydol',
  'hero.title.line1': 'Seyahati seviyor,',
  'hero.title.line2': 'planlamadan nefret mi ediyorsun?',
  'hero.subtitle':
    'Bir sonraki maceranı yapay zeka ile saniyeler içinde planla.',
  'form.submit': 'Geziyi planla',
  'pref.food': 'Yemek',
  'pref.culture': 'Kültür',
  'pref.nightlife': 'Gece hayatı',
};

const zh: Dict = {
  'nav.signIn': '登录',
  'nav.signUp': '注册',
  'hero.title.line1': '爱旅行,',
  'hero.title.line2': '讨厌做计划?',
  'hero.subtitle': '借助 AI,几秒钟内规划你的下一次冒险。',
  'form.submit': '规划旅行',
  'pref.food': '美食',
  'pref.culture': '文化',
  'pref.nightlife': '夜生活',
};

const ja: Dict = {
  'nav.signIn': 'ログイン',
  'nav.signUp': '登録',
  'hero.title.line1': '旅行は好き、',
  'hero.title.line2': '計画は嫌い?',
  'hero.subtitle': 'AIで次の冒険を数秒で計画しましょう。',
  'form.submit': '旅行を計画',
  'pref.food': '食事',
  'pref.culture': '文化',
};

const ko: Dict = {
  'nav.signIn': '로그인',
  'nav.signUp': '회원가입',
  'hero.title.line1': '여행은 좋아하지만',
  'hero.title.line2': '계획은 싫으신가요?',
  'hero.subtitle': 'AI로 다음 모험을 몇 초 만에 계획하세요.',
  'form.submit': '여행 계획',
};

const ar: Dict = {
  'nav.signIn': 'تسجيل الدخول',
  'nav.signUp': 'إنشاء حساب',
  'hero.title.line1': 'تحب السفر،',
  'hero.title.line2': 'وتكره التخطيط؟',
  'hero.subtitle': 'خطط لمغامرتك القادمة في ثوانٍ بقوة الذكاء الاصطناعي.',
  'form.submit': 'خطط للرحلة',
};

const DICTS: Record<LocaleCode, Dict> = {
  en,
  kk,
  ru,
  es,
  fr,
  de,
  it,
  pt,
  tr,
  zh,
  ja,
  ko,
  ar,
};

export function getDict(locale: LocaleCode): Dict {
  return { ...en, ...(DICTS[locale] || {}) };
}

export function languageNameInEnglish(locale: LocaleCode): string {
  return LANGUAGES.find((l) => l.code === locale)?.name || 'English';
}
