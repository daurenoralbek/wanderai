/**
 * Rule-based travel advisor — the Rule-Based / expert-system component.
 *
 * A deterministic IF-THEN engine: it inspects the trip parameters, the chosen
 * preferences, the destination and the (streamed) itinerary, then fires a set
 * of hand-authored rules. No model, no randomness — given the same input it
 * always produces the same advisories. Complements the LLM (generative) and
 * the MLP (deep-learning) components.
 */

type L = { en: string; kk: string; ru: string };
function tr(locale: string, m: L): string {
  return (m as Record<string, string>)[locale] || m.en;
}

export type Advisory = {
  id: string;
  severity: 'info' | 'tip' | 'warn';
  icon: string;
  title: string;
  message: string;
};

type Slot = { location?: { lat?: number; lng?: number } | null } | null | undefined;
type ItineraryLike = {
  days?: Array<{ morning?: Slot; afternoon?: Slot; evening?: Slot }> | null;
} | null;

export type RuleInput = {
  destination: string;
  durationDays: number;
  preferences: string[];
  itinerary?: ItineraryLike;
  locale: string;
  now?: Date;
};

function has(prefs: string[], ...names: string[]): boolean {
  const set = new Set(prefs.map((p) => p.trim().toLowerCase()));
  return names.some((n) => set.has(n.toLowerCase()));
}

// ---- geo + season inference (rule-based) ----
const SOUTHERN = [
  'australia', 'sydney', 'melbourne', 'new zealand', 'auckland', 'queenstown',
  'argentina', 'buenos aires', 'chile', 'south africa', 'cape town', 'brazil',
  'rio de janeiro', 'peru', 'lima', 'cusco', 'bolivia', 'uruguay',
];
const TROPICAL = [
  'singapore', 'bali', 'indonesia', 'bangkok', 'chiang mai', 'thailand',
  'kuala lumpur', 'malaysia', 'manila', 'philippines', 'hanoi', 'ho chi minh',
  'vietnam', 'cancun', 'havana', 'cuba', 'zanzibar', 'mumbai', 'rio de janeiro',
];
const CONTINENTAL = [
  'kazakhstan', 'almaty', 'astana', 'shymkent', 'turkistan', 'charyn', 'kolsai',
  'uzbekistan', 'tashkent', 'samarkand', 'bukhara', 'khiva', 'kyrgyzstan',
  'bishkek', 'karakol', 'issyk', 'tajikistan', 'dushanbe', 'turkmenistan',
  'ashgabat', 'mongolia', 'russia', 'moscow', 'beijing', 'prague', 'budapest',
  'vienna', 'berlin', 'warsaw',
];

type Season = 'winter' | 'spring' | 'summer' | 'autumn';
type Climate = 'continental' | 'tropical' | 'temperate';

function matches(dest: string, list: string[]): boolean {
  const d = dest.toLowerCase();
  return list.some((k) => d.includes(k));
}

function seasonFor(month: number, southern: boolean): Season {
  // month: 0..11
  const north: Season[] = [
    'winter', 'winter', 'spring', 'spring', 'spring', 'summer',
    'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter',
  ];
  const s = north[month];
  if (!southern) return s;
  const flip: Record<Season, Season> = {
    winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring',
  };
  return flip[s];
}

function seasonAdvisory(input: RuleInput): Advisory | null {
  const climate: Climate = matches(input.destination, TROPICAL)
    ? 'tropical'
    : matches(input.destination, CONTINENTAL)
      ? 'continental'
      : 'temperate';
  const southern = matches(input.destination, SOUTHERN);
  const month = (input.now ?? new Date()).getMonth();
  const season = seasonFor(month, southern);

  let msg: L | null = null;
  if (climate === 'tropical') {
    msg = {
      en: 'Hot and humid year-round with sudden showers — pack light, breathable clothes, a rain jacket and plenty of water.',
      kk: 'Жыл бойы ыстық әрі ылғалды, кенет жаңбыр жаууы мүмкін — жеңіл киім, жаңбырлық және су алыңыз.',
      ru: 'Жарко и влажно круглый год, возможны внезапные ливни — лёгкая одежда, дождевик и побольше воды.',
    };
  } else if (climate === 'continental' && season === 'winter') {
    msg = {
      en: 'Continental winter can be very cold and icy — bring warm layers, a windproof coat and proper footwear.',
      kk: 'Континентальді қыс қатты суық әрі көктайғақ болуы мүмкін — жылы киім, жел өткізбейтін куртка және ыңғайлы аяқ киім.',
      ru: 'Континентальная зима бывает очень холодной и гололёдной — тёплые слои, ветрозащитная куртка и удобная обувь.',
    };
  } else if (climate === 'continental' && season === 'summer') {
    msg = {
      en: 'Continental summer is hot and dry — sun protection, a hat and water are essential, especially midday.',
      kk: 'Континентальді жаз ыстық әрі құрғақ — күннен қорғаныс, бас киім және су міндетті, әсіресе түсте.',
      ru: 'Континентальное лето жаркое и сухое — защита от солнца, головной убор и вода обязательны, особенно в полдень.',
    };
  } else if (season === 'winter') {
    msg = {
      en: 'Expect cool-to-cold days — a warm jacket and an extra layer will keep evenings comfortable.',
      kk: 'Салқын-суық күндер болуы мүмкін — жылы куртка мен қосымша киім кешке ыңғайлы болады.',
      ru: 'Дни прохладные или холодные — тёплая куртка и дополнительный слой пригодятся вечером.',
    };
  } else if (season === 'summer') {
    msg = {
      en: 'Warm, sunny days ahead — sunscreen, sunglasses and water are worth carrying.',
      kk: 'Жылы әрі күнді күндер — күнқағар крем, көзілдірік және су алып жүрген жөн.',
      ru: 'Тёплые солнечные дни — пригодятся солнцезащитный крем, очки и вода.',
    };
  } else {
    msg = {
      en: 'Mild but changeable weather — dress in layers and keep a compact umbrella handy.',
      kk: 'Ауа райы жұмсақ, бірақ құбылмалы — қабат-қабат киініп, шағын қолшатыр алыңыз.',
      ru: 'Погода мягкая, но переменчивая — одевайтесь слоями и держите при себе компактный зонт.',
    };
  }

  const titles: Record<Season, L> = {
    winter: { en: 'Winter packing', kk: 'Қысқы жинау', ru: 'Сборы на зиму' },
    spring: { en: 'Spring weather', kk: 'Көктемгі ауа райы', ru: 'Весенняя погода' },
    summer: { en: 'Summer weather', kk: 'Жазғы ауа райы', ru: 'Летняя погода' },
    autumn: { en: 'Autumn weather', kk: 'Күзгі ауа райы', ru: 'Осенняя погода' },
  };

  return {
    id: 'season',
    severity: 'info',
    icon: '🌦️',
    title: tr(input.locale, titles[season]),
    message: tr(input.locale, msg),
  };
}

function coordinateAdvisory(input: RuleInput): Advisory | null {
  const days = input.itinerary?.days;
  if (!Array.isArray(days) || days.length === 0) return null;
  let total = 0;
  let invalid = 0;
  for (const day of days) {
    for (const slot of [day?.morning, day?.afternoon, day?.evening]) {
      const loc = slot?.location;
      if (!loc) continue;
      total++;
      const { lat, lng } = loc;
      const bad =
        typeof lat !== 'number' || typeof lng !== 'number' ||
        !Number.isFinite(lat) || !Number.isFinite(lng) ||
        Math.abs(lat) > 90 || Math.abs(lng) > 180 ||
        (lat === 0 && lng === 0);
      if (bad) invalid++;
    }
  }
  if (total === 0) return null;
  if (invalid > 0) {
    return {
      id: 'coords',
      severity: 'warn',
      icon: '📍',
      title: tr(input.locale, { en: 'Check the map pins', kk: 'Карта нүктелерін тексеріңіз', ru: 'Проверьте точки на карте' }),
      message: tr(input.locale, {
        en: `${invalid} of ${total} stops have approximate coordinates — double-check those locations before relying on the map.`,
        kk: `${total} нүктенің ${invalid} координаты шамамен берілген — картаға сенбес бұрын ол жерлерді тексеріңіз.`,
        ru: `У ${invalid} из ${total} точек координаты приблизительны — перепроверьте эти места, прежде чем полагаться на карту.`,
      }),
    };
  }
  return {
    id: 'coords',
    severity: 'info',
    icon: '🗺️',
    title: tr(input.locale, { en: 'Stops mapped', kk: 'Нүктелер картада', ru: 'Точки на карте' }),
    message: tr(input.locale, {
      en: `All ${total} stops were geocoded and plotted on the map.`,
      kk: `Барлық ${total} нүкте картаға дәл орналастырылды.`,
      ru: `Все ${total} точек размещены на карте.`,
    }),
  };
}

type Rule = (input: RuleInput) => Advisory | null;

const RULES: Rule[] = [
  seasonAdvisory,

  // Pacing rules
  (input) => {
    const d = input.durationDays;
    if (d >= 10) {
      return {
        id: 'pace-long', severity: 'tip', icon: '🔋',
        title: tr(input.locale, { en: 'Pace yourself', kk: 'Қарқынды реттеңіз', ru: 'Соразмеряйте темп' }),
        message: tr(input.locale, {
          en: `${d} days is a long trip — schedule a lighter rest day every 3–4 days to avoid burnout.`,
          kk: `${d} күн — ұзақ сапар. Шаршамас үшін әр 3–4 күн сайын жеңіл демалыс күнін жоспарлаңыз.`,
          ru: `${d} дней — длинная поездка. Каждые 3–4 дня планируйте более лёгкий день, чтобы не выгореть.`,
        }),
      };
    }
    if (d >= 6) {
      return {
        id: 'pace-mid', severity: 'tip', icon: '🔋',
        title: tr(input.locale, { en: 'Build in a slow day', kk: 'Баяу күн қосыңыз', ru: 'Добавьте спокойный день' }),
        message: tr(input.locale, {
          en: 'Around the midpoint, keep one day light so the trip stays enjoyable.',
          kk: 'Сапардың ортасында бір күнді жеңіл етіп, ләззат алуды сақтаңыз.',
          ru: 'Ближе к середине оставьте один день лёгким, чтобы поездка не утомила.',
        }),
      };
    }
    if (d === 1) {
      return {
        id: 'pace-one', severity: 'tip', icon: '⏱️',
        title: tr(input.locale, { en: 'One-day plan', kk: 'Бір күндік жоспар', ru: 'План на один день' }),
        message: tr(input.locale, {
          en: 'Start early and prioritise your top 2–3 sights — a single day fills up fast.',
          kk: 'Ерте бастап, ең маңызды 2–3 орынға басымдық беріңіз — бір күн тез толады.',
          ru: 'Начните раньше и выберите 2–3 главных места — один день заполняется быстро.',
        }),
      };
    }
    return null;
  },

  // Diet
  (input) => {
    if (!has(input.preferences, 'Vegetarian', 'Vegan', 'vegetarian', 'vegan')) return null;
    return {
      id: 'diet', severity: 'tip', icon: '🥗',
      title: tr(input.locale, { en: 'Plant-based dining', kk: 'Өсімдік негізді ас', ru: 'Растительное питание' }),
      message: tr(input.locale, {
        en: 'Veg options vary a lot by region — save a couple of vegetarian/vegan spots in advance and learn how to ask locally.',
        kk: 'Вегетариандық таңдау аймаққа қарай әртүрлі — алдын ала бірнеше орын белгілеп, жергілікті тілде сұрауды үйреніңіз.',
        ru: 'Вегетарианский выбор сильно зависит от региона — заранее отметьте пару мест и выучите, как спросить на местном языке.',
      }),
    };
  },

  // Outdoors / active
  (input) => {
    if (!has(input.preferences, 'Outdoors', 'Active', 'outdoors', 'active')) return null;
    return {
      id: 'outdoors', severity: 'tip', icon: '🥾',
      title: tr(input.locale, { en: 'Gear up for active days', kk: 'Белсенді күндерге дайындық', ru: 'Снаряжение для активных дней' }),
      message: tr(input.locale, {
        en: 'Bring broken-in shoes and water, and check the forecast the night before each outdoor day.',
        kk: 'Ыңғайлы аяқ киім мен су алыңыз, әр серуен алдында ауа райын тексеріңіз.',
        ru: 'Возьмите разношенную обувь и воду, а накануне каждого активного дня сверяйтесь с прогнозом.',
      }),
    };
  },

  // Conflicting pace: nightlife + kids
  (input) => {
    if (!has(input.preferences, 'Nightlife', 'nightlife')) return null;
    if (!has(input.preferences, 'Child friendly', 'childFriendly', 'child friendly')) return null;
    return {
      id: 'conflict-night-kids', severity: 'warn', icon: '⚖️',
      title: tr(input.locale, { en: 'Mixed pace', kk: 'Аралас қарқын', ru: 'Смешанный темп' }),
      message: tr(input.locale, {
        en: 'Nightlife and travelling with kids pull in different directions — alternate late evenings with early, kid-friendly days.',
        kk: 'Түнгі өмір мен балалармен саяхат әртүрлі қарқын талап етеді — кешкі сауықты ерте, балаларға ыңғайлы күндермен кезектестіріңіз.',
        ru: 'Ночная жизнь и поездка с детьми требуют разного темпа — чередуйте поздние вечера с ранними «детскими» днями.',
      }),
    };
  },

  // Pet-friendly
  (input) => {
    if (!has(input.preferences, 'Pet friendly', 'petFriendly', 'pet friendly')) return null;
    return {
      id: 'pets', severity: 'tip', icon: '🐾',
      title: tr(input.locale, { en: 'Travelling with a pet', kk: 'Үй жануарымен саяхат', ru: 'Путешествие с питомцем' }),
      message: tr(input.locale, {
        en: 'Confirm pet access ahead of time — many museums, restaurants and transit lines have restrictions.',
        kk: 'Жануарға рұқсатты алдын ала растаңыз — көп мұражай, мейрамхана және көлік шектеу қояды.',
        ru: 'Заранее уточняйте доступ с питомцем — во многих музеях, ресторанах и транспорте есть ограничения.',
      }),
    };
  },

  // Too many interests for a single day
  (input) => {
    if (input.durationDays === 1 && input.preferences.length >= 4) {
      return {
        id: 'overloaded', severity: 'tip', icon: '🎯',
        title: tr(input.locale, { en: 'Narrow the focus', kk: 'Назарды тарылтыңыз', ru: 'Сузьте фокус' }),
        message: tr(input.locale, {
          en: 'You picked several interests for just one day — choose the top two so the plan stays realistic.',
          kk: 'Бір күнге бірнеше қызығушылық таңдадыңыз — жоспар нақты болу үшін екеуін таңдаңыз.',
          ru: 'Вы выбрали несколько интересов всего на один день — оставьте два главных, чтобы план был реалистичным.',
        }),
      };
    }
    return null;
  },

  coordinateAdvisory,
];

/** Run every rule and collect the advisories that fired, in priority order. */
export function runTravelRules(input: RuleInput): Advisory[] {
  const order: Advisory['severity'][] = ['warn', 'tip', 'info'];
  const out: Advisory[] = [];
  for (const rule of RULES) {
    try {
      const a = rule(input);
      if (a) out.push(a);
    } catch {
      /* a single bad rule must not break the panel */
    }
  }
  return out.sort(
    (a, b) => order.indexOf(a.severity) - order.indexOf(b.severity)
  );
}
