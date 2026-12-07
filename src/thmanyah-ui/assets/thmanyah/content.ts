// Real Arabic content for demos, so a scene never needs invented copy.
// Episodes, articles and plans were read from thmanyah.com and
// app.thmanyah.com on 5 November 2026 (sources in references/content.md);
// UI labels are the ones TDS and the site use. Anything marked
// `illustrative` was written for demos in Thmanyah's style, not published.
// Durations aren't shown on the site: a demo that needs one picks a
// plausible length and says so in its REHEARSAL.md.

/** A published episode: its title, the line under it, and its date */
export type Episode = { title: string; blurb: string; date: string }

/** Episodes keyed by the show's id in `SHOWS` (assets/thmanyah/index.ts) */
export const EPISODES = {
  fanjan: [
    { title: 'لماذا تخلّى علماء الإسلام عن عروبتهم', blurb: 'في هذه الحلقة ضيفي المؤرخ العراقي، بشار عواد معروف، الذي أمضى أكثر من 70 عامًا بين المخطوطات والكتب.', date: '29 مارس 2026' },
    { title: 'لماذا خلق العباسيون فتنة خلق القرآن', blurb: 'يعود ضيفي بشار عواد، المؤرخ والباحث العراقي، إلى سياقات تاريخية طويلة لفهم هذه الفتنة.', date: '22 فبراير 2026' },
    { title: 'كيف نجعل القرآن أسلوب حياة', blurb: 'نستضيف الدكتور فهد القحطاني، أكاديمي تربوي دفعه شغفه بالدراسات القرآنية المعاصرة للبحث في عمق الآيات.', date: '15 فبراير 2026' },
    { title: 'اعرف كيف تخسر وزنك ومتى تكمم', blurb: 'ضيفي الدكتور عوض القحطاني، طبيب استشاري في جراحات السمنة المعقدة والمناظير.', date: '8 فبراير 2026' },
    { title: 'نهاية العالم الذي نعرفه', blurb: 'ضيفي قضى سنوات طويلة في أبحاث متعمّقة في دراسة المستقبل، واستنتج نهايات غير متوقعة.', date: '25 يناير 2026' },
    { title: 'إعادة اكتشاف الصلاة', blurb: 'حلقة لمحاولة فهم الصلاة ومعانيها، وكيف تؤدي بنا إلى إعادة اكتشاف كل ما حولنا.', date: '30 نوفمبر 2025' },
  ],
  arbah: [
    { title: 'ماذا حدث في أسواق المال خلال 2025', blurb: 'كان عام 2025 عامًا متقلّبًا على المستثمرين، بدأ بالترقّب والحذر وانتهى بموجة ارتفاع شملت جميع الأصول.', date: '11 يناير 2026' },
    { title: 'متى تكون أدوات الدين خيارك الاستثماري', blurb: 'كيف تعمل أدوات الدين، ولماذا تلجأ إليها الحكومات والشركات والفرد المستثمر؟', date: '28 ديسمبر 2025' },
    { title: 'بماذا تتأثر شركات الأسمنت', blurb: 'عن المنتج الذي يقف خلف المشاريع العمرانية الضخمة في السعودية، وقطاعه الذي يُعد من ركائز التنمية.', date: '22 ديسمبر 2025' },
    { title: 'متى تدير استثمارك ومتى تتركه للصناديق', blurb: 'طرق الاستثمار المتاحة اليوم، وضريبة سهولة الوصول إلى أسواق المال.', date: '15 ديسمبر 2025' },
    { title: 'العقار ابن بار أم فقاعة استثمارية', blurb: 'العقار بوصفه أكبر أصل استثماري في العالم: ما الذي يؤثر في أسعاره، وكيف نستثمر فيه؟', date: '8 ديسمبر 2025' },
  ],
  soqrat: [
    { title: 'تشرنوبل ليست أسوأ كارثة نووية', blurb: 'هذه الحلقة ستغيّر مفاهيمك عن الطاقة النووية، مع الرئيس التنفيذي لهيئة الرقابة النووية والإشعاعية خالد العيسى.', date: '28 يوليو 2026' },
    { title: '100 يوم لإنقاذ شركة مدمرة', blurb: 'موظفون محبطون وخسائر بالملايين: هكذا كان حال «عذيب» قبل أن تتغير إلى «قو».', date: '15 يوليو 2026' },
    { title: 'ماذا ينقص ناقلاتنا ويقدمه طيران الرياض', blurb: 'كواليس تأسيس طيران الرياض، وكيف يمكن أن يغيّر تجربة السفر في السعودية.', date: '8 يوليو 2026' },
    { title: 'القاتل الأول للبشرية', blurb: 'أغرب القصص عن الأوبئة، مع الدكتور حسام زواوي.', date: '16 يونيو 2026' },
  ],
  mansheet: [
    { title: 'بيان النصر يقلب الطاولة', blurb: 'بيان النصر وما تضمنه من اتهامات ونقد صريح لنظام المواليد.', date: '9 نوفمبر 2025' },
    { title: 'لماذا مؤتمراتنا الرياضية ضعيفة', blurb: 'يناقش نواف العقيل وسلطان العتيبي أبرز الإشكالات التي تواجه المؤتمرات الصحافية.', date: '31 أكتوبر 2025' },
    { title: 'الرقابة المالية نهاية فوضى أم قيود للأندية', blurb: 'بعد عودة هادئة نسبيًا في دوري روشن، يجلس نواف العقيل وسلطان العتيبي لمناقشة مانشيتات.', date: '22 أكتوبر 2025' },
    { title: 'انتقاد اللاعب السعودي مستحق أم تصفية حسابات', blurb: 'بعد ليلة تأهل فيها المنتخب السعودي لكأس العالم.', date: '16 أكتوبر 2025' },
  ],
  siyaq: [
    { title: 'أيش علاقة بلد المنشأ بتغير طعم المنتجات', blurb: 'آراء كثيرة تجمع على أن طعم الشوكولاتة تغيّر، وقلّت جودته.', date: '15 سبتمبر 2026' },
    { title: 'الصلع', blurb: 'الصلع وتساقط الشعر، الهاجس الذي يروّعك، فتجرّب شامبو جديدًا أو خلطة شعبية.', date: '30 أغسطس 2026' },
    { title: 'هل القهوة الخالية من الكافيين تسبب السرطان؟', blurb: 'قصة اكتشاف «ديكاف» بالصدفة، وكيف يُنزع الكافيين من حبوب القهوة.', date: '10 أغسطس 2026' },
    { title: 'هل الصويا ترفع هرمون الأنوثة عند الرجال؟', blurb: 'ارتبطت شائعة «الصويا تزيد الأنوثة» بالرجال، لكن ما الحقيقة العلمية؟', date: '20 يوليو 2026' },
  ],
  'tha-qal': [
    { title: 'ناصر منقره: الرجل الذي لا يتيه', blurb: 'ناصر بن منقره البلوي، شاعر نبطي يرى في لغة الشعر قداسةً لا تقبل العبث.', date: '20 مايو 2026' },
    { title: 'عبدالمجيد الزهراني: مفتي الدمع والعين', blurb: 'شاعر حداثة وكاتب رأي، انحاز للشارع وكتب للبسطاء من واقع وجعٍ حقيقي.', date: '26 أبريل 2026' },
    { title: 'قطنان والسراهيد بين العزلة والغزل', blurb: 'ثنائي شعري تشكّل بين الغربة في أمريكا والبدايات المشتركة.', date: '11 أبريل 2026' },
    { title: 'علي الدعيّة: الشاعر الذي لا يعرف المجاملة', blurb: 'شاعر نظم ومحاورة قطري، بطل النسخة الأولى من «شاعر المعنى».', date: '7 مارس 2026' },
  ],
  jadi: [
    { title: 'اقتصاد بريطانيا', blurb: 'رحلة بريطانيا في صناعة الاقتصاد الحديث.', date: '21 يناير 2026' },
    { title: 'التطبيقات ضد المستخدم', blurb: 'هل تتعمد التطبيقات فعلًا إفساد تجربة المستهلك؟', date: '15 يناير 2026' },
    { title: 'سعر الفائدة', blurb: 'كيف يتحول سعر الفائدة من قرار في البنك المركزي إلى تكلفة تمويل تغيّر قرارات الناس؟', date: '31 ديسمبر 2025' },
    { title: 'كيف يتعامل دماغك مع المال', blurb: 'رحلة في الاقتصاد السلوكي لفهم قراراتنا المالية.', date: '3 ديسمبر 2025' },
  ],
  murtadda: [
    { title: 'الشباب يكتسح الأهلي بسداسية تاريخية وسباق الصدارة يشتعل', blurb: 'نبدأ بالحديث عن انتصار الشباب التاريخي على الأهلي بستة أهداف، إلى جانب انتصار النصر وفوز الهلال على الفتح.', date: '31 أكتوبر 2026' },
    { title: 'ريال مدريد ينتصر على برشلونة في الكامب نو', blurb: 'نحلل انتصار ريال مدريد على برشلونة في الكلاسيكو، وأبرز المرشحين للكرة الذهبية.', date: '26 أكتوبر 2026' },
    { title: 'الهلال يحسم قمة القادسية واختبار النصر', blurb: 'نبدأ بالحديث عن انتصار الهلال على القادسية، ونحلل تأثير الغيابات في أداء القادسية.', date: '24 أكتوبر 2026' },
  ],
  'wish-kunna-nqoul': [
    { title: 'تسافر بالطيارة ولّا تمسك خط بالسيارة؟', blurb: 'بدأ عبادي وأسامة الحلقة بفلسفة «من كل بحر قطرة»، ثم سولفوا عن مدة صلاحية الميمز.', date: '4 نوفمبر 2026' },
    { title: 'طقوس موسم الوسم مع أبو حمدان', blurb: 'سولفنا مع ضيفنا أبو حمدان عن طقوس وجداول موسم الوسم.', date: '28 أكتوبر 2026' },
  ],
} satisfies Record<string, Episode[]>

export type EpisodeShowId = keyof typeof EPISODES

/** A show's published episodes, newest first */
export function episodes(id: EpisodeShowId): Episode[] {
  return EPISODES[id]
}

/** A published article or newsletter issue */
export type Article = { title: string; standfirst?: string; author: string; outlet: string; date: string }

export const ARTICLES: Article[] = [
  { title: 'دونيس يستدعي 30 لاعبًا إلى معسكر قطر', standfirst: 'أحد عشر تغييرًا في القائمة الجديدة عن القائمة الماضية.. وعودة مصعب الجوير أبرز القرارات.', author: 'نواف العقيّل', outlet: 'مصدر مطّلع', date: '5 نوفمبر 2026' },
  { title: 'تحجيم الذكاء الاصطناعي، «إما ذلك أو الموت»', author: 'داليا سعودي', outlet: 'نشرة إلخ', date: '4 نوفمبر 2026' },
  { title: '«طالع نازل»، «نورا» على خطى «ميديا»', author: 'إيمان العزوزي', outlet: 'نشرة إلخ', date: '4 نوفمبر 2026' },
  { title: '«Clayface»: فلم يمتعك بفتور', standfirst: 'قصة نشأة شرير من عالم «دي سي»، تتقن الرعب الجسدي وتفوِّت فرصة الغوص في أعماق الشخصية', author: 'محمد الأحمدي', outlet: 'النشرة السينمائية', date: '29 أكتوبر 2026' },
  { title: 'ثالث إقالات الموسم: أبها يقيل بوريتش', standfirst: 'سوء النتائج وعدم تحسن الفريق فنيًّا كانت أسباب الإقالة، والأموال أجبرت النادي على بديل مؤقت.', author: 'نواف العقيّل', outlet: 'مصدر مطّلع', date: '29 أكتوبر 2026' },
  { title: 'كيف نقرأ «باتمان حلوان» لطارق إمام', author: 'إبراهيم فرغلي', outlet: 'نشرة إلخ', date: '28 أكتوبر 2026' },
  { title: 'أين البطل السعودي من شاشة السينما؟', standfirst: 'شراكة بين الجيش الأمريكي وهوليوود وصلت إلى تجنيد كبار المخرجين في صفوفه.', author: 'عهود أبو خيرة', outlet: 'النشرة السينمائية', date: '22 أكتوبر 2026' },
  { title: 'حين تضيق البيوت بكتبنا', author: 'إيمان العزوزي', outlet: 'نشرة إلخ', date: '21 أكتوبر 2026' },
]

/** The subscription plans as app.thmanyah.com/subscribe lists them (monthly; yearly prices aren't published in the page) */
export const PLANS = [
  {
    id: 'free',
    name: 'المجانية',
    price: 0,
    features: ['جودة منخفضة', 'يتضمن إعلانات رقمية', 'المشاهدة على جهاز واحد فقط', 'خيار وحيد للتعليق الصوتي'],
  },
  {
    id: 'basic',
    name: 'الأساسية',
    price: 35,
    features: ['جودة عالية 1080p', 'بدون إعلانات رقمية', 'المشاهدة على جهاز واحد فقط', 'اختر معلّقك المفضل أو أجواء الملعب', 'عرض أحداث المباراة أثناء المشاهدة', 'الرجوع في البث المباشر', 'مباراتان في شاشة واحدة، للأجهزة المدعومة'],
  },
  {
    id: 'premium',
    name: 'المميزة',
    price: 70,
    features: ['جودة قصوى محسّنة إلى 4K في جميع مباريات دوري روشن', 'صورة أوضح وألوان أعمق بتقنية HDR', 'بدون إعلانات رقمية', 'مشاهدة على جهازين بنفس الوقت', 'اختر معلّقك المفضل أو أجواء الملعب', 'عرض أحداث المباراة أثناء المشاهدة', 'الرجوع في البث المباشر', 'مباراتان في شاشة واحدة، للأجهزة المدعومة', 'اشتراك تطبيق «راديو ثمانية» ضمن الباقة'],
  },
] as const

/** Labels the site and the TDS files use */
export const UI = {
  /** thmanyah.com's navigation */
  siteNav: ['الرئيسية', 'المقالات', 'الإذاعة', 'البرامج'],
  siteActions: { search: 'البحث', subscribe: 'اشتراك', signIn: 'الدخول' },
  /** Section and rail titles */
  sections: { featured: 'برامج مميّزة', more: 'المزيد', all: 'عرض الكل', newsletters: 'نشرات بريديّة مميّزة', continue: 'أكمل المشاهدة' },
  actions: { watch: 'شاهد الآن', play: 'تشغيل', pause: 'إيقاف مؤقت', follow: 'تابــع', next: 'التالي', previous: 'السابق', back: 'رجوع', close: 'إغلاق', fullscreen: 'ملء الشاشة', mute: 'اكتم الصوت', subscribe: 'اشترك الآن', signIn: 'تسجيل الدخول' },
  match: { live: 'مباشر', halfTime: 'نهاية الشوط الأول', fullTime: 'نهاية المباراة', secondHalfIn: 'يبدأ الشوط الثاني بعد', poll: 'من سيفوز؟', linkCopied: 'نسخنا رابط المباراة', liveStarted: 'بدأ البث المباشر' },
  time: { yesterday: 'أمس', twoDays: 'قبل يومين', week: 'قبل أسبوع', month: 'قبل شهر' },
  settings: { settings: 'الإعدادات', notifications: 'التنبيهات', language: 'اللغة', country: 'الدولة', account: 'حسابي', help: 'مركز المساعدة', about: 'عن ثمانية', terms: 'شروط الاستخدام', privacy: 'سياسة الخصوصية' },
} as const

/**
 * Real match titles from app.thmanyah.com's league page (round 12 and the
 * next round, read 5 November 2026). Full matches carry the score; the
 * score reads home first, as the app shows it. Club ids match `CLUBS`, so
 * every match pairs with real crests.
 */
export const MATCHES = {
  upcoming: [{ home: 'abha', away: 'al-kholood', title: 'أبها ضد الخلود', when: '7 ديسمبر | 3:40 م' }],
  highlights: [
    { home: 'al-hilal', away: 'al-fateh', title: 'ملخص مباراة الهلال ضد الفتح', duration: '20د 5ث', date: 'قبل 4 أيام' },
    { home: 'al-shabab', away: 'al-ahli', title: 'ملخص مباراة الشباب ضد الأهلي', duration: '20د 40ث', date: 'قبل 5 أيام' },
    { home: 'al-taawoun', away: 'al-ettifaq', title: 'ملخص مباراة التعاون ضد الاتفاق', duration: '19د 11ث', date: 'قبل 4 أيام' },
  ],
  full: [
    { home: 'al-hilal', away: 'al-fateh', title: 'مباراة الهلال ضد الفتح | الجولة 12', score: [2, 0], duration: '1س 53د', date: 'قبل 4 أيام' },
    { home: 'al-shabab', away: 'al-ahli', title: 'مباراة الشباب ضد الأهلي | الجولة 12', score: [6, 1], duration: '1س 49د', date: 'قبل 5 أيام' },
    { home: 'al-taawoun', away: 'al-ettifaq', title: 'مباراة التعاون ضد الاتفاق | الجولة 12', score: [1, 1], duration: '1س 50د', date: 'قبل 4 أيام' },
  ],
} as const

/** Rails as the home page titles them */
export const RAILS = ['جديد البرامج الرياضية', 'البطولات', 'جديد ثمانية', 'القنوات الفضائية', 'الأندية', 'ملخصات دوري روشن'] as const

/**
 * A duration the way the app writes it: `1س 10د`, `20د 5ث`. Pair it with a
 * date as `${duration(...)} • قبل 11 ساعة`. Durations a scene picks itself
 * are illustrative; say so in REHEARSAL.md.
 */
export function duration(minutes: number, seconds = 0): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h}س ${m}د` : seconds ? `${m}د ${seconds}ث` : `${m}د`
}

/**
 * Match events for live-score scenes. Illustrative: written for demos in
 * the style of Thmanyah's sports coverage (no first person, describe don't
 * judge), with club names only, never a real player credited with an
 * invented goal. Pair them with crests from `club()`.
 */
export const MATCH_EVENTS = {
  illustrative: true,
  goal: (club: string) => `هدف لـ${club}`,
  yellow: (club: string) => `بطاقة صفراء على لاعب ${club}`,
  red: (club: string) => `بطاقة حمراء على لاعب ${club}`,
  sub: (club: string) => `تبديل في صفوف ${club}`,
  var: 'مراجعة حكم الفيديو',
  penalty: (club: string) => `ركلة جزاء لـ${club}`,
  added: (min: number) => `${min} دقائق وقتًا بدل ضائع`,
} as const
