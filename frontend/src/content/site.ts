import { t2, type Text } from "@/i18n/text";
import brand from "@/config/brand";

const n = brand.name;
const nAr = brand.nameAr;

export const ui = {
  apply: t2("Apply to take part", "قدّم للمشاركة"),
  passes: t2("See passes", "شاهد التذاكر"),
  egypt: t2("Meet Egypt", "تعرّف على مصر"),
  date: t2("Cairo, mid-2027. Exact dates to be announced", "القاهرة، منتصف 2027. المواعيد تُعلن قريباً"),
  menu: t2("Menu", "القائمة"),
  close: t2("Close", "إغلاق"),
  signIn: t2("Sign in", "تسجيل الدخول"),
  account: t2("My account", "حسابي"),
  skip: t2("Skip to content", "انتقل للمحتوى"),
  optional: t2("optional", "اختياري"),
  loadError: t2("This did not load. Check your connection and try again.", "تعذّر التحميل. تأكد من الاتصال وحاول مرة أخرى."),
  retry: t2("Try again", "حاول مرة أخرى"),
};

export const nav: { path: string; label: Text }[] = [
  { path: "/about", label: t2("The idea", "الفكرة") },
  { path: "/experience", label: t2("How it works", "كيف تعمل") },
  { path: "/program", label: t2("The year", "السنة") },
  { path: "/egypt", label: t2("Egypt", "مصر") },
  { path: "/tickets", label: t2("Passes", "التذاكر") },
];
export const footerNav: { title: Text; links: { path: string; label: Text }[] }[] = [
  { title: t2("The event", "الحدث"), links: [...nav.slice(0, 4), { path: "/venue", label: t2("Places", "الأماكن") }, { path: "/why", label: t2("What is different", "ما المختلف؟") }, { path: "/speakers", label: t2("Speakers", "المتحدثون") }] },
  {
    title: t2("Take part", "شارك"), links: [
      { path: "/apply", label: t2("Apply", "التقديم") }, { path: "/tickets", label: t2("Passes", "التذاكر") },
      { path: "/startups", label: t2("Startups", "الشركات الناشئة") }, { path: "/investors", label: t2("Investors", "المستثمرون") },
      { path: "/partners", label: t2("Partners", "الشركاء") }, { path: "/countries", label: t2("Countries", "الدول") }],
  },
  {
    title: t2("Get in touch", "تواصل"), links: [
      { path: "/visit", label: t2("Plan your trip", "خطّط لرحلتك") }, { path: "/contact", label: t2("Contact and questions", "تواصل وأسئلة") }, { path: "/apply/status", label: t2("Check an application", "تابع طلبك") },
      { path: "/news", label: t2("News", "الأخبار") }, { path: "/press", label: t2("Press room", "غرفة الصحافة") }, { path: "/access", label: t2("Everyone is welcome", "الجميع مرحّب به") }, { path: "/privacy", label: t2("Privacy", "الخصوصية") }],
  },
];

/** The stops of the hero, in the order the sails build them. The first one uses home.h1. */
export const journey: { place: Text; line: Text; note: Text }[] = [
  { place: t2("The Nile", "النيل"), line: t2("Countries set sail for Cairo", "الدول تُبحر إلى القاهرة"), note: t2("", "") },
  { place: t2("Giza", "الجيزة"), line: t2("At other summits, companies attend. Here, countries do.", "في القمم الأخرى تحضر شركات. هنا تحضر دول."), note: t2("Many hands, one thing worth building.", "أيادٍ كثيرة تبني شيئاً واحداً يستحق.") },
  { place: t2("Cairo", "القاهرة"), line: t2("A thousand years of making room for one more", "منذ ألف سنة وفي القاهرة مكان لضيف جديد"), note: t2("In Cairo's old patterns, every piece is held by the ones beside it.", "في زخارف القاهرة القديمة، كل قطعة تسندها القطع التي بجوارها.") },
  { place: t2("Alexandria", "الإسكندرية"), line: t2("Ships once found their way by our light", "كانت السفن تهتدي بنورنا"), note: t2("Its lighthouse was one of the seven wonders of the ancient world.", "كانت منارتها من عجائب الدنيا السبع القديمة.") },
  { place: t2("You", "أنت"), line: t2("Everyone says rise up. Come down to Cairo.", "الكل يقول: اطلع. نحن نقول: انزل مصر."), note: t2("The boats are leaving. There is a place in yours.", "المراكب تتحرك، ولك مكان فيها.") },
];

// Order matters: the pictures interlock, pointing down, up, down, up, down.
export const doors: { name: Text; image: string; text: Text }[] = [
  { name: t2("Alexandria", "الإسكندرية"), image: "library", text: t2("The library city, open to the Mediterranean and rebuilt for today.", "مدينة المكتبة، مفتوحة على المتوسط ومبنية من جديد لليوم.") },
  { name: t2("Giza", "الجيزة"), image: "pyramids", text: t2("The oldest proof that a big plan can be finished.", "أقدم دليل على أن الخطة الكبيرة يمكن أن تكتمل.") },
  { name: t2("Cairo", "القاهرة"), image: "cairo-mosques", text: t2("Markets, workshops and one of the oldest universities still teaching.", "أسواق وورش وواحدة من أقدم الجامعات التي ما زالت تُدرّس.") },
  { name: t2("Aswan", "أسوان"), image: "philae", text: t2("The southern gate, where Egypt and the rest of Africa have always traded.", "بوابة الجنوب، حيث تاجرت مصر وأفريقيا دائماً.") },
  { name: t2("Luxor", "الأقصر"), image: "karnak", text: t2("Karnak grew for centuries, each generation adding its own hall.", "ظل الكرنك يكبر قروناً، وكل جيل يضيف إليه.") },
];

export const home = {
  h1: t2("Countries set sail for Cairo", "الدول تُبحر إلى القاهرة"),
  lead: t2("Companies, investors, startups and universities, arriving together as nations. All year round, and at one summit on the Nile.", "شركات ومستثمرون وشركات ناشئة وجامعات، يصلون معاً كدول. طوال السنة، وفي قمة واحدة على النيل."),
  doors: t2("One country, many doors", "بلد واحد وأبواب كثيرة"),
  doorsLead: t2("The Nile brings you in. What you find is a country that has been hosting, trading and building for five thousand years.", "النيل يأتي بك. وما تجده بلد يستضيف ويتاجر ويبني منذ خمسة آلاف سنة."),

  roles: t2("Who are you bringing to Cairo?", "من يأتي معك إلى القاهرة؟"),
  rolesLead: t2("Ten ways in. Each has its own short application.", "عشرة مداخل، ولكل منها نموذج تقديم قصير."),
  applyAs: t2("Apply as", "قدّم كـ"),

  match: t2("Every meeting starts with a fit", "كل لقاء يبدأ بتوافق"),
  matchLead: t2("Say what you offer and what you need. Meetings are arranged before anyone travels, and each one lasts 15 minutes. Try it.", "قل ما تقدّمه وما تحتاجه. اللقاءات تُرتَّب قبل السفر، ومدة كل منها 15 دقيقة. جرّب."),
  iOffer: t2("I offer", "أقدّم"),
  iNeed: t2("I need", "أحتاج"),
  matchEmpty: t2("Pick one from each side", "اختر واحدة من كل جانب"),
  matchDone: t2("You would sit with someone who offers {need} and needs {offer}.", "ستجلس مع من يقدّم «{need}» ويحتاج «{offer}»."),
  matchCta: t2("Start my application with this", "ابدأ طلبي بهذا الاختيار"),

  year: t2("One event that lasts a year", "حدث يمتد سنة كاملة"),
  yearLead: t2("The summit is the busiest week of it. The rest is where the work happens.", "القمة أكثر أسابيعه زحاماً، وبقية السنة يجري فيها العمل."),

  day: t2("Summit by day", "القمة نهاراً"),
  night: t2("Nile by night", "والنيل ليلاً"),
  dayItems: [t2("National pavilions", "أجنحة الدول"), t2("Deal rooms", "غرف الصفقات"), t2("Short sessions and round tables", "جلسات قصيرة وموائد مستديرة"), t2("Career fair for students", "ملتقى توظيف للطلاب")],
  nightItems: [t2("Receptions on the river", "استقبالات على النهر"), t2("Egyptian music, craft and food", "موسيقى وحِرف وأكل مصري"), t2("Unhurried conversations", "أحاديث بلا استعجال")],
  dayNightLabel: t2("Slide from day to night", "حرّك من النهار إلى الليل"),

  cities: t2("It travels beyond Cairo", "وتمتد خارج القاهرة"),
  citiesNote: t2("An early plan. More cities can join.", "خطة أولية، ويمكن أن تنضم مدن أخرى."),

  sealed: t2("Some of it stays sealed for now", "بعض المفاجآت ما زالت مغلقة"),
  sealedLead: t2("We are building a few things nobody expects from a summit. Leave your email and you will be among the first to open them.", "نبني أشياء لا يتوقعها أحد من قمة. اترك بريدك وستكون من أول من يفتحها."),
  sealedReplies: [t2("Not yet.", "ليس بعد."), t2("Nice try.", "محاولة لطيفة."), t2("Coming soon.", "قريباً.")],
  sealedName: t2("Sealed. Coming soon", "مغلق. قريباً"),
  notify: t2("Tell me first", "أخبرني أولاً"),
  notifyOk: t2("Done. You will hear from us first.", "تم. ستصلك الأخبار أولاً."),
  notifyConsent: t2("By signing up you agree to receive event news by email.", "بالتسجيل توافق على استلام أخبار الحدث بالبريد."),

  closing: t2("There is a place for you on the river", "لك مكان على النهر"),
};

export const phases = [
  { name: t2("Prepare", "نجهّز"), text: t2("Countries shape their plans. Universities and hubs come on board.", "تضع الدول خططها، وتنضم الجامعات ومراكز الابتكار.") },
  { name: t2("Activate", "ننشّط"), text: t2("Monthly meetups, diplomas, workshops and business challenges.", "لقاءات شهرية ودبلومات وورش وتحديات أعمال.") },
  { name: t2("Meet", "نلتقي"), text: t2("The annual summit: four days of pavilions and meetings, with evenings on the Nile.", "القمة السنوية: أربعة أيام من الأجنحة واللقاءات، وأمسيات على النيل.") },
  { name: t2("Follow up", "نتابع"), text: t2("Company visits, help with setup and hiring, and events outside Cairo.", "زيارات للشركات، ومساندة في التأسيس والتوظيف، وفعاليات خارج القاهرة.") },
];

// x, y are positions on the 921 x 823 map
export const cities = [
  { id: "cairo", x: 492, y: 140, image: "cairo-mosques", name: t2("Cairo", "القاهرة"), text: t2("The annual summit, and evenings beside the river.", "القمة السنوية، وأمسيات بجوار النهر.") },
  { id: "alexandria", x: 394, y: 43, image: "library", name: t2("Alexandria", "الإسكندرية"), text: t2("Knowledge, culture and Mediterranean trade.", "المعرفة والثقافة وتجارة المتوسط.") },
  { id: "aswan", x: 617, y: 641, image: "philae", name: t2("Aswan", "أسوان"), text: t2("Skills, sustainable tourism, clean energy and links with Africa.", "المهارات والسياحة المستدامة والطاقة النظيفة والصلة بأفريقيا.") },
];

export interface Block { title: Text; lead?: Text; rows?: { h: Text; p: Text }[]; numbered?: boolean; tone?: "ink" | "paper" | "orange" | "faience"; image?: string; versus?: { topic: Text; usual: Text; here: Text }[]; link?: { href: string; label: Text } }
export interface InfoPage { title: Text; lead: Text; image: string; blocks: Block[]; cta: { track?: string; label: Text } }

const r = (en: string, ar: string, pen: string, par: string) => ({ h: t2(en, ar), p: t2(pen, par) });
const cta = (track: string | undefined, en: string, ar: string) => ({ track, label: t2(en, ar) });

export const pages: Record<string, InfoPage> = {
  about: {
    title: t2("Countries, not just companies", "دول كاملة، بكل من فيها"),
    lead: t2(`${n} brings each country with its companies, investors, startups and universities. They work together all year and meet at one annual summit in Cairo.`, `تجمع ${nAr} كل دولة بشركاتها ومستثمريها وشركاتها الناشئة وجامعاتها. يعملون معاً طوال السنة ويلتقون في قمة سنوية بالقاهرة.`),
    image: "felucca-sunset",
    blocks: [
      {
        tone: "paper", title: t2("What we are here to do", "ما الذي جئنا لنفعله"), rows: [
          r("Connect", "نصل", "Foreign companies meet the Egyptian partners that suit them.", "الشركات الأجنبية تلتقي بالشركاء المصريين المناسبين لها."),
          r("Enable", "نمكّن", "Universities, entrepreneurship centres and innovation hubs take part with their own programmes.", "الجامعات ومراكز ريادة الأعمال والابتكار تشارك ببرامجها."),
          r("Establish", "نؤسس", "Companies find a clear path to open, invest and hire in Egypt.", "الشركات تجد طريقاً واضحاً للتأسيس والاستثمار والتوظيف في مصر."),
        ],
      },
      {
        title: t2("Why Egypt", "لماذا مصر"), image: "egypt-orbit", rows: [
          r("A gateway to Africa", "بوابة أفريقيا", "Egypt is a member of the African Continental Free Trade Area.", "مصر عضو في منطقة التجارة الحرة القارية الأفريقية."),
          r("On the trade route", "على طريق التجارة", "The Suez Canal links Asia, Africa and Europe.", "قناة السويس تربط آسيا وأفريقيا وأوروبا."),
          r("Digital growth", "نمو رقمي", "Digital exports reached 7.4 billion dollars in 2025, according to the Ministry of Communications and IT.", "بلغت الصادرات الرقمية 7.4 مليار دولار في 2025، وفق وزارة الاتصالات وتكنولوجيا المعلومات."),
        ],
      },
      {
        tone: "orange", title: t2("An idea that began here", "فكرة وُلدت هنا"),
        lead: t2(`${n} was conceived in Egypt, around the Nile and the way Cairo receives people. It is independent and has no connection to any event with a similar name elsewhere.`, `وُلدت ${nAr} في مصر، من النيل ومن طريقة القاهرة في استقبال الناس. وهي مستقلة ولا صلة لها بأي حدث يحمل اسماً مشابهاً في بلد آخر.`),
      },
    ],
    cta: cta(undefined, "Choose how to take part", "اختر طريقة مشاركتك"),
  },
  experience: {
    title: t2("No long panels. Real matching.", "بلا ندوات طويلة. توافق حقيقي."),
    lead: t2("Sessions take 30 to 45 minutes and everyone on stage has a role. The rest of the day belongs to meetings.", "الجلسات من 30 إلى 45 دقيقة ولكل من على المسرح دور. وبقية اليوم للّقاءات."),
    image: "karnak",
    blocks: [
      {
        numbered: true, title: t2("From invitation to agreement", "من الدعوة إلى الاتفاق"), rows: [
          r("Invite", "ندعو", "Each country receives its invitation.", "تتلقى كل دولة دعوتها."),
          r("Plan", "نخطط", "It chooses its companies and sectors.", "تختار شركاتها ومجالاتها."),
          r("Match", "نوفّق", "Meetings are arranged before anyone travels.", "تُرتَّب اللقاءات قبل أن يسافر أحد."),
          r("Meet", "نلتقي", "Companies and partners sit together in Cairo.", "تجلس الشركات مع الشركاء في القاهرة."),
          r("Agree", "نتفق", "Deals are signed, then followed up through the year.", "تُوقَّع الاتفاقات ثم تُتابَع طوال السنة."),
        ],
      },
      {
        tone: "paper", title: t2("Before you sit down", "قبل أن تجلس"), rows: [
          r("Your profile", "ملفك", "You write what you offer and what you need.", "تكتب ما تقدّمه وما تحتاجه."),
          r("Preparation", "التحضير", "Both sides know who they are meeting, and why.", "كل طرف يعرف من سيقابل، ولماذا."),
          r("Your schedule", "جدولك", "Each guest gets a personal plan of meetings, sessions and tours.", "لكل ضيف خطة شخصية للّقاءات والجلسات والجولات."),
          r("15 minutes", "15 دقيقة", "A focused meeting, long enough to start an agreement.", "لقاء مركّز يكفي لبدء اتفاق."),
        ],
      },
      {
        title: t2("After the handshake", "بعد المصافحة"), rows: [
          r("30, 60 and 90 days", "30 و60 و90 يوماً", "Every agreement gets a reminder and a short check-in at each mark.", "كل اتفاق يصله تذكير ومتابعة قصيرة عند كل موعد."),
          r("Two questions", "سؤالان فقط", "After each meeting you answer two questions, so the next match is better.", "بعد كل لقاء تجيب عن سؤالين، فيصبح التوفيق التالي أدق."),
          r("Counted, not claimed", "نحسب ولا ندّعي", "We publish what happened: companies opened, people hired, deals signed.", "ننشر ما حدث فعلاً: شركات افتُتحت، ووظائف شُغلت، واتفاقات وُقّعت."),
        ],
      },
    ],
    cta: cta("company", "Apply as a company", "قدّم كشركة"),
  },
  program: {
    title: t2("The year in four moves", "السنة في أربع حركات"),
    lead: t2("There is something to join in every phase, so you do not have to wait for the summit.", "في كل مرحلة ما يمكنك الانضمام إليه، دون انتظار القمة."),
    image: "aswan-sail",
    blocks: [
      { numbered: true, title: t2("How the year runs", "كيف تسير السنة"), rows: phases.map((p) => ({ h: p.name, p: p.text })) },
      {
        tone: "paper", title: t2("Inside the four summit days", "داخل أيام القمة الأربعة"), rows: [
          r("Main stage", "المسرح الرئيسي", "Short sessions that end with something decided.", "جلسات قصيرة تنتهي بقرار."),
          r("National pavilions", "أجنحة الدول", "Each country hosts its own companies and startups.", "كل دولة تستضيف شركاتها وشركاتها الناشئة."),
          r("Deal rooms", "غرف الصفقات", "Booked meetings, 15 minutes each.", "لقاءات محجوزة، 15 دقيقة لكل منها."),
          r("Startup pavilion", "جناح الشركات الناشئة", "Open to founders from anywhere.", "مفتوح للمؤسسين من أي مكان."),
          r("Egyptians abroad", "المصريون بالخارج", "A pavilion of their own.", "جناح خاص بهم."),
        ],
      },
    ],
    cta: cta("university", "Run an activity with us", "نظّم نشاطاً معنا"),
  },
  startups: {
    title: t2("Come as you are, from anywhere", "تعالَ من أي مكان في العالم"),
    lead: t2("Startups apply directly, with no middleman. The application is free, and so is the pass if you are selected.", "تقدّم الشركات الناشئة مباشرة دون وسيط. التقديم مجاني، والتذكرة أيضاً عند الاختيار."),
    image: "sunset-palms",
    blocks: [
      {
        tone: "paper", title: t2("What selected startups get", "ما تحصل عليه الشركات المختارة"), rows: [
          r("Two places to be seen", "مكانان للظهور", "Stand with your country and in the startup pavilion.", "كن مع دولتك وفي جناح الشركات الناشئة."),
          r("People who can say yes", "من يملك القرار", "Meetings with funders, buyers and partners.", "لقاءات مع ممولين ومشترين وشركاء."),
          r("Something extra", "وشيء إضافي", "We are preparing it with partners. Selected startups hear first.", "نجهّزه مع شركاء، وتعرفه الشركات المختارة أولاً."),
        ],
      },
      {
        title: t2("What we look at", "ما ننظر إليه"), rows: [
          r("The problem", "المشكلة", "Is it real, and for whom?", "هل هي حقيقية؟ ولمن؟"),
          r("The proof", "الدليل", "Users, revenue, a pilot or a working prototype.", "مستخدمون أو إيرادات أو تجربة أو نموذج يعمل."),
          r("The fit", "التوافق", "What you could gain or give in Egypt and the region.", "ما يمكن أن تكسبه أو تقدّمه في مصر والمنطقة."),
        ],
      },
    ],
    cta: cta("startup", "Apply as a startup", "قدّم كشركة ناشئة"),
  },
  investors: {
    title: t2("Meet fewer people. The right ones.", "قابل عدداً أقل. الأنسب لك."),
    lead: t2("Tell us your sector, stage and cheque size. You receive a shortlist before you fly.", "أخبرنا بمجالك ومرحلتك وحجم استثمارك، وتصلك قائمة مختارة قبل السفر."),
    image: "pyramids",
    blocks: [
      {
        title: t2("How it goes", "كيف تسير الأمور"), numbered: true, rows: [
          r("Accreditation", "الاعتماد", "A short check that you invest professionally or on your own account.", "مراجعة قصيرة للتأكد من نشاطك الاستثماري."),
          r("Shortlist", "القائمة المختارة", "Startups and projects that match your criteria.", "شركات ومشروعات تطابق معاييرك."),
          r("Deal rooms", "غرف الصفقات", "Private meetings through the four days.", "لقاءات خاصة خلال الأيام الأربعة."),
          r("After Cairo", "بعد القاهرة", "Introductions to the right official body when you decide to go further.", "تعريف بالجهة الرسمية المختصة عندما تقرر الاستمرار."),
        ],
      },
      {
        tone: "paper", title: t2("If you want to open in Egypt", "إن أردت أن تفتح في مصر"), numbered: true, rows: [
          r("Explore", "تستكشف", "Visit the market and meet the partners that fit you.", "تزور السوق وتقابل الشركاء المناسبين."),
          r("Establish", "تؤسس", "We point you to the official investor services body and follow up after your visit.", "نوجّهك إلى جهة خدمات المستثمرين الرسمية ونتابعك بعد الزيارة."),
          r("Hire", "توظف", "Meet universities and graduates at the career fair.", "تلتقي بالجامعات والخريجين في ملتقى التوظيف."),
          r("Grow", "تتوسع", "Serve Egypt, the region and Africa from one base.", "تخدم مصر والمنطقة وأفريقيا من قاعدة واحدة."),
        ],
      },
    ],
    cta: cta("investor", "Apply as an investor", "قدّم كمستثمر"),
  },
  partners: {
    title: t2("Take a real role in the year", "خذ دوراً حقيقياً في الحدث"),
    lead: t2("Partners shape part of the year with us. We agree the role, the result and how it is measured before anything is signed.", "الشركاء يصنعون معنا جزءاً من السنة. نتفق على الدور والنتيجة وطريقة قياسها قبل أي توقيع."),
    image: "carved-wall",
    blocks: [
      {
        tone: "orange", title: t2("Four ways to partner", "أربع طرق للشراكة"), rows: [
          r("Host", "استضف", "A meetup, workshop, round table or evening.", "لقاءً أو ورشة أو مائدة مستديرة أو أمسية."),
          r("Exhibit", "اعرض", "A pavilion of your own.", "في جناح خاص بك."),
          r("Equip", "جهّز", "Tools or services for selected startups.", "الشركات المختارة بأدوات أو خدمات."),
          r("Sponsor", "ارعَ", "A stage, a programme or a whole phase.", "مسرحاً أو برنامجاً أو مرحلة كاملة."),
        ],
      },
      { tone: "ink", title: t2("We count what happened", "نحسب ما تحقق"), lead: t2("Companies opened, people hired, deals signed. After the summit you receive a report with results that took place, and the method behind them.", "شركات افتُتحت، ووظائف شُغلت، واتفاقات وُقّعت. بعد القمة يصلك تقرير بالنتائج الفعلية وطريقة حسابها.") },
    ],
    cta: cta("partner", "Propose a partnership", "اقترح شراكة"),
  },
  venue: {
    title: t2("New Cairo by day, the Nile by night", "القاهرة الجديدة نهاراً، والنيل ليلاً"),
    lead: t2("The halls and the evening addresses will be published here when bookings are confirmed.", "ننشر هنا القاعات وأماكن الأمسيات فور تأكيد الحجز."),
    image: "cairo-mosques",
    blocks: [
      { title: t2("Three cities", "ثلاث مدن"), image: "nile-islands", rows: cities.map((c) => ({ h: c.name, p: c.text })) },
      {
        tone: "paper", title: t2("Planning your trip", "التخطيط لرحلتك"), rows: [
          r("Arriving", "الوصول", "Cairo International Airport is the closest to New Cairo.", "مطار القاهرة الدولي هو الأقرب للقاهرة الجديدة."),
          r("Visas", "التأشيرة", "Check the rules for your passport with the Egyptian consulate before you book.", "راجع شروط جواز سفرك مع القنصلية المصرية قبل الحجز."),
          r("Hotels", "الفنادق", "We will share partner hotels once they are agreed. Until then, please do not trust offers sent in our name.", "سنعلن الفنادق الشريكة بعد الاتفاق معها. وحتى ذلك الحين لا تثق في أي عرض يُرسل باسمنا."),
          r("Getting around", "التنقل", "One transport plan from the airport, the hotels and the venue, published before you book, so nobody is stuck in traffic on the first day.", "خطة نقل واحدة من المطار والفنادق إلى المكان، تُنشر قبل الحجز، حتى لا يعلق أحد في الزحام في اليوم الأول."),
          r("Entry", "الدخول", "Entry is planned in time slots, so you do not queue at the door.", "ننظّم الدخول بمواعيد محددة، فلا تنتظر في طابور."),
          r("Access needs", "احتياجات خاصة", "Write to us early and we will plan around you.", "راسلنا مبكراً لنرتّب ما يناسبك."),
        ],
      },
    ],
    cta: cta(undefined, "Take part", "شارك"),
  },
  countries: {
    title: t2("Bring your whole country", "أحضر دولتك كاملة"),
    lead: t2("A country takes a pavilion and brings its companies, startups, investors and officials together under one flag.", "تحجز الدولة جناحاً وتجمع شركاتها وشركاتها الناشئة ومستثمريها وممثليها الرسميين تحت علم واحد."),
    image: "egypt-orbit",
    blocks: [
      {
        tone: "paper", title: t2("The delegation we propose", "الوفد الذي نقترحه"),
        lead: t2("A proposed minimum, to be agreed with each country. The summit itself stays open to everyone.", "حد أدنى مقترح نتفق عليه مع كل دولة. أما القمة نفسها فمفتوحة للجميع."), rows: [
          r("Startups", "شركات ناشئة", "At least 40, two people from each, looking for pilots, investors and a new market.", "40 على الأقل، بفردين من كل شركة، تبحث عن تجارب تشغيلية ومستثمرين وسوق جديد."),
          r("Companies", "شركات", "Around 30, to trade, invest or open an office in Egypt.", "نحو 30 شركة، للتجارة أو الاستثمار أو فتح مكتب في مصر."),
          r("Investors", "مستثمرون", "Around 30 from funds and family offices, looking for serious projects.", "نحو 30 من الصناديق ومكاتب العائلات، يبحثون عن مشروعات جادة."),
          r("Officials", "ممثلون رسميون", "Around 15 from the embassy, enabling bodies and universities.", "نحو 15 من السفارة وجهات التمكين والجامعات."),
        ],
      },
      {
        numbered: true, title: t2("How a country joins", "كيف تنضم الدولة"), rows: [
          r("Invitation", "الدعوة", "Your embassy receives an invitation with the sectors we think fit your country and Egypt.", "تصل السفارة دعوة فيها القطاعات التي نراها مناسبة لدولتكم ومصر."),
          r("Plan", "التخطيط", "We plan the delegation with your embassy and trade attaché.", "نخطط للوفد مع السفارة والملحق التجاري."),
          r("Pavilion", "الجناح", "You approve the size, place and cost of your pavilion before you commit.", "توافق على مساحة جناحك ومكانه وتكلفته قبل أن تلتزم."),
          r("Six months", "ستة أشهر", "Meetups, workshops and challenges keep the work going until the summit, and after it.", "لقاءات وورش وتحديات تُبقي العمل مستمراً حتى القمة وبعدها."),
        ],
      },
      { tone: "ink", title: t2("What your country gets", "ما تحصل عليه دولتكم"), lead: t2("A voice in planning, a personal schedule of meetings for every delegate, and a results report after the summit. We count what happened, and we do not promise it in advance.", "صوت في التخطيط، وجدول لقاءات شخصي لكل عضو في الوفد، وتقرير بالنتائج بعد القمة. نحسب ما حدث فعلاً ولا نعد به مقدماً.") },
    ],
    cta: cta("delegation", "Register your country", "سجّل دولتك"),
  },
  press: {
    title: t2("Press room", "غرفة الصحافة"),
    lead: t2("The facts in one place. Numbers marked as targets are goals, not promises.", "الحقائق في مكان واحد. الأرقام المذكورة كأهداف هي أهداف لا وعود."),
    image: "river-boat",
    blocks: [
      {
        tone: "paper", title: t2("The story in a line", "القصة في سطر"), rows: [
          r("What", "ما هو", "An event where countries attend, not only companies, with work through the year and one summit in Cairo.", "حدث تحضر فيه الدول لا الشركات وحدها، مع نشاط على مدار السنة وقمة واحدة في القاهرة."),
          r("Where and when", "أين ومتى", "Cairo, planned for mid-2027. Exact dates and venue will be announced once confirmed.", "القاهرة، ومخطط له منتصف 2027. تُعلن المواعيد والمكان بعد التأكيد."),
          r("Format", "الصيغة", "Four summit days, evenings on the Nile, and activities every month before and after.", "أربعة أيام للقمة، وأمسيات على النيل، وأنشطة كل شهر قبلها وبعدها."),
          r("How people meet", "كيف يلتقي الناس", "Meetings of 15 minutes, arranged before anyone travels.", "لقاءات من 15 دقيقة تُرتَّب قبل أن يسافر أحد."),
        ],
      },
      {
        title: t2("Targets for the first edition", "أهداف النسخة الأولى"), lead: t2("These are planning targets, not commitments. We update each number as countries confirm.", "هذه أهداف تخطيطية وليست تعهدات. نحدّث كل رقم عندما تؤكد الدول مشاركتها."), rows: [
          r("Countries", "الدول", "50 country pavilions.", "50 جناح دولة."),
          r("Startups", "الشركات الناشئة", "2,500 from around the world.", "2,500 من أنحاء العالم."),
          r("Meetings", "اللقاءات", "10,000 booked meetings.", "10,000 لقاء محجوز."),
        ],
      },
      { tone: "orange", title: t2("Contact the press team", "تواصل مع فريق الصحافة"), lead: t2(`Interviews, logos, photos and facts: write to ${brand.email}.`, `للمقابلات والشعارات والصور والمعلومات: راسل ${brand.email}.`) },
    ],
    cta: cta("media", "Apply for media access", "قدّم للتغطية الصحفية"),
  },
  access: {
    title: t2("Everyone is welcome", "الجميع مرحّب به"),
    lead: t2("This is what we are planning for every guest. If you need something else, write to us early.", "هذا ما نخطط له لكل ضيف. وإن احتجت شيئاً آخر فراسلنا مبكراً."),
    image: "nile-islands",
    blocks: [
      {
        tone: "paper", title: t2("On the ground", "على الأرض"), rows: [
          r("Step-free routes", "ممرات بلا درج", "Wide routes, sign language on request, and a tactile map.", "ممرات واسعة، ولغة إشارة عند الطلب، وخريطة ملموسة."),
          r("A quiet room", "غرفة هدوء", "A place without phones, marked on the map.", "مكان بلا هواتف، موضّح على الخريطة."),
          r("Prayer room", "مصلى", "Clear location and times in the programme.", "مكان ومواعيد واضحة في البرنامج."),
          r("Children", "الأطفال", "Daytime care for participants' children.", "رعاية نهارية لأطفال المشاركين."),
          r("Medical point", "نقطة طبية", "A team and a clearly marked place in each hall.", "فريق ومكان واضح في كل قاعة."),
        ],
      },
      {
        title: t2("A lighter footprint", "أثر أخف"), rows: [
          r("Water points", "نقاط مياه", "Refill your bottle instead of using plastic ones.", "عبّئ زجاجتك بدل الزجاجات البلاستيكية."),
          r("Stands that return", "أجنحة تعود", "Frames are rented and used again the next year.", "الهياكل تُستأجر وتُستخدم مجدداً العام التالي."),
          r("Food that is shared", "طعام يُوزَّع", "Surplus food goes to a food bank every night.", "الفائض من الطعام يذهب كل ليلة إلى بنك الطعام."),
          r("The number, after", "الرقم بعد القمة", "We publish the environmental result after the summit, not a promise before it.", "ننشر النتيجة البيئية بعد القمة، لا وعداً قبلها."),
        ],
      },
    ],
    cta: cta(undefined, "Tell us what you need", "أخبرنا بما تحتاجه"),
  },
  egypt: {
    title: t2("Egypt is the host, not the backdrop", "مصر هي المضيف، لا مجرد خلفية"),
    lead: t2("A summit takes the character of the place that holds it. Ours comes from a river, two seas, the desert, and the people between them.", "القمة تأخذ طبع البلد الذي يحتضنها. وقمتنا تأخذ طبعها من نهر وبحرين وصحراء والناس بينهم."),
    image: "karnak",
    blocks: [
      {
        tone: "paper", title: t2("Old ideas we still use", "أفكار قديمة ما زلنا نستخدمها"), rows: [
          r("The calendar", "التقويم", "Ancient Egypt counted a year of 365 days. We plan across a whole year too, not four days.", "عدّ المصريون القدماء السنة 365 يوماً. ونحن أيضاً نخطط لسنة كاملة، لا لأربعة أيام."),
          r("Papyrus", "البردي", "Egypt gave the world something light to write on. Every meeting here ends with a written next step.", "أعطت مصر العالم ورقاً خفيفاً يكتب عليه. وكل لقاء هنا ينتهي بخطوة تالية مكتوبة."),
          r("The lighthouse", "المنارة", "Alexandria's light told ships where to go. You get your schedule before you travel.", "كان نور الإسكندرية يدل السفن. وأنت يصلك جدولك قبل السفر."),
          r("The canal", "القناة", "Suez has joined two seas since 1869. We join markets that rarely sit together.", "تصل السويس بين بحرين منذ 1869. ونحن نصل أسواقاً نادراً ما تجلس معاً."),
        ],
      },
      {
        tone: "faience", image: "carved-wall", title: t2("Made by Egyptian hands", "من صنع أيدٍ مصرية"), lead: t2("What we plan for the summit itself, so that you remember where you were.", "ما نخطط له في القمة نفسها، حتى تتذكر أين كنت."), rows: [
          r("Craft", "الحِرف", "Woodwork, brass, weaving and glass from working Egyptian workshops, not souvenirs.", "خشب ونحاس ونسيج وزجاج من ورش مصرية عاملة، لا تذكارات."),
          r("Food", "الأكل", "Dishes from the Delta, the coast, Upper Egypt, Nubia and the oases.", "أكلات من الدلتا والساحل والصعيد والنوبة والواحات."),
          r("Music", "الموسيقى", "Egyptian musicians every evening, from simsimiyya to new Cairo bands.", "موسيقيون مصريون كل مساء، من السمسمية إلى فرق القاهرة الجديدة."),
        ],
      },
      {
        title: t2("Why business comes through here", "لماذا تمر الأعمال من هنا"), rows: [
          r("Three directions", "ثلاثة اتجاهات", "Africa, the Arab world and the Mediterranean meet in one country.", "أفريقيا والعالم العربي والمتوسط يلتقون في بلد واحد."),
          r("A large home market", "سوق محلي كبير", "More than 100 million people live here, and the country is young.", "يعيش هنا أكثر من 100 مليون إنسان، والمجتمع شاب."),
          r("Talent", "الكفاءات", "We are inviting universities from every region to the career fair.", "ندعو جامعات من كل المناطق إلى ملتقى التوظيف."),
        ],
      },
    ],
    cta: cta(undefined, "Apply to take part", "قدّم للمشاركة"),
  },
  why: {
    title: t2("What is different here", "ما المختلف هنا؟"),
    lead: t2("Large technology shows do some things very well. We are building for what usually gets lost in them.", "المعارض التقنية الكبيرة تتقن أشياء كثيرة. ونحن نبني لما يضيع فيها عادةً."),
    image: "cairo-up",
    blocks: [
      {
        tone: "paper", title: t2("Side by side", "جنباً إلى جنب"), versus: [
          { topic: t2("Who comes", "من يحضر"), usual: t2("Companies, each on its own stand", "شركات، كل منها في جناحها"), here: t2("Whole countries: companies, startups, investors, universities and officials", "دول كاملة: شركات وشركات ناشئة ومستثمرون وجامعات ومسؤولون") },
          { topic: t2("How long", "المدة"), usual: t2("A few days, once a year", "أيام قليلة مرة في السنة"), here: t2("Activity through the year, with a four-day summit in the middle", "نشاط طوال السنة، تتوسطه قمة من أربعة أيام") },
          { topic: t2("Meetings", "اللقاءات"), usual: t2("Often arranged on the floor", "تُرتَّب غالباً في أرض المعرض"), here: t2("Matched on what you offer and need, and set before you travel", "تُرتَّب قبل السفر حسب ما تقدّمه وما تحتاجه") },
          { topic: t2("On stage", "على المسرح"), usual: t2("Long panels", "جلسات نقاش طويلة"), here: t2("Short sessions and round tables", "جلسات قصيرة وموائد مستديرة") },
          { topic: t2("After it ends", "بعد النهاية"), usual: t2("A thank-you email", "رسالة شكر"), here: t2("Check-ins at 30, 60 and 90 days", "متابعة بعد 30 و60 و90 يوماً") },
          { topic: t2("Success", "النجاح"), usual: t2("Number of visitors", "عدد الزوار"), here: t2("Companies opened, people hired, deals signed", "شركات افتُتحت ووظائف شُغلت واتفاقات وُقّعت") },
        ],
      },
      {
        title: t2("When another event suits you better", "متى يناسبك حدث آخر؟"), lead: t2("If you want the widest product floor or a very large audience for a launch, a big trade show is a better choice. If you want a country to work with, start here.", "إن أردت أكبر مساحة عرض للمنتجات أو جمهوراً ضخماً لإطلاق منتج، فالمعرض الكبير أنسب. وإن أردت دولة تعمل معها، فابدأ من هنا."),
      },
      { tone: "orange", title: t2("We are new, and we say so", "نحن جدد، ونقولها بوضوح"), lead: t2("This will be the first edition. What you read here is our plan. After the summit we publish the results, good or not.", "هذه ستكون النسخة الأولى. وما تقرأه هنا هو خطتنا. وبعد القمة ننشر النتائج كما هي.") },
    ],
    cta: cta("company", "Apply as a company", "قدّم كشركة"),
  },
  visit: {
    title: t2("Plan your trip to Cairo", "خطّط لرحلتك إلى القاهرة"),
    lead: t2("What to sort out before you travel. We add the venue, hotels and transport here as soon as they are confirmed.", "ما تحتاج ترتيبه قبل السفر. ونضيف هنا المكان والفنادق والنقل فور تأكيدها."),
    image: "river-boat",
    blocks: [
      {
        tone: "paper", numbered: true, title: t2("Before you travel", "قبل السفر"), rows: [
          r("Apply", "قدّم", "Your place and your meetings come first. Book flights after we confirm the dates.", "مكانك ولقاءاتك أولاً. احجز الطيران بعد أن نؤكد المواعيد."),
          r("Check your visa", "راجع التأشيرة", "Many nationalities can apply online for a tourist e-visa. Ask your nearest Egyptian embassy which visa fits a business event.", "يمكن لجنسيات كثيرة التقديم إلكترونياً على تأشيرة سياحية. اسأل أقرب سفارة مصرية عن التأشيرة المناسبة لحدث أعمال."),
          r("Check your passport", "راجع جواز السفر", "Make sure it stays valid for at least six months after you arrive.", "تأكد أنه صالح ستة أشهر على الأقل بعد وصولك."),
          r("Need a letter?", "تحتاج خطاباً؟", "If your embassy asks for an invitation letter, write to us after you are accepted.", "إن طلبت السفارة خطاب دعوة، فراسلنا بعد قبولك."),
        ],
        link: { href: "https://visa2egypt.gov.eg", label: t2("Open the official Egypt e-visa portal", "افتح البوابة الرسمية للتأشيرة الإلكترونية") },
      },
      {
        tone: "faience", title: t2("In Cairo", "في القاهرة"), rows: [
          r("Weather", "الطقس", "Mid-year is hot and dry, and evenings are easier. Bring light clothes, a hat and water.", "منتصف السنة حار وجاف، والمساء ألطف. أحضر ملابس خفيفة وقبعة وماء."),
          r("Money", "المال", "The currency is the Egyptian pound. Cards work in most hotels and larger shops. Keep some cash.", "العملة هي الجنيه المصري. تعمل البطاقات في أغلب الفنادق والمحلات الكبيرة. واحمل بعض النقد."),
          r("Language", "اللغة", "Arabic is the language of the city. The summit works in Arabic and English.", "العربية لغة المدينة. والقمة بالعربية والإنجليزية."),
          r("Working week", "أسبوع العمل", "Most offices work Sunday to Thursday.", "تعمل أغلب المكاتب من الأحد إلى الخميس."),
        ],
      },
      {
        image: "aswan-sail", title: t2("Stay a little longer", "ابقَ قليلاً"), lead: t2("Alexandria is a few hours by train. Luxor and Aswan are a short flight. Both seas are within reach.", "الإسكندرية على بعد ساعات بالقطار، والأقصر وأسوان رحلة طيران قصيرة، والبحران قريبان."),
      },
    ],
    cta: cta(undefined, "Apply to take part", "قدّم للمشاركة"),
  },
};

export const privacy = {
  title: t2("Privacy", "الخصوصية"),
  lead: t2("What we ask for, why, and how to have it removed.", "ما نطلبه، ولماذا، وكيف تطلب حذفه."),
  rows: [
    r("What we keep", "ما نحتفظ به", "The details you type in our forms, the time you sent them and your language.", "البيانات التي تكتبها في النماذج ووقت إرسالها ولغتك."),
    r("Why", "السبب", "To review your application, arrange meetings you ask for and write to you about the event.", "لمراجعة طلبك وترتيب اللقاءات التي تطلبها ومراسلتك بشأن الحدث."),
    r("Who sees it", "من يراه", "The organising team. We ask you before passing your profile to another participant.", "فريق التنظيم. ونستأذنك قبل إرسال ملفك إلى مشارك آخر."),
    r("On your device", "على جهازك", "Your language choice and unfinished application are saved in your browser until you send or clear them.", "تُحفظ لغتك وطلبك غير المكتمل في متصفحك حتى ترسله أو تمسحه."),
    r("Removal", "الحذف", `Write to ${brand.email} from the address you applied with and we will delete your data.`, `راسل ${brand.email} من البريد الذي قدّمت به وسنحذف بياناتك.`),
  ],
};
