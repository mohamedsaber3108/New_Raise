import { t2, type Text } from "@/i18n/text";
import brand from "@/config/brand";

const n = brand.name;
const nAr = brand.nameAr;

export const ui = {
  apply: t2("Apply to take part", "قدّم للمشاركة"),
  passes: t2("See passes", "شاهد التذاكر"),
  date: t2("Cairo, dates to be announced", "القاهرة، المواعيد تُعلن قريباً"),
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
  { path: "/venue", label: t2("Places", "الأماكن") },
  { path: "/tickets", label: t2("Passes", "التذاكر") },
];
export const footerNav: { title: Text; links: { path: string; label: Text }[] }[] = [
  { title: t2("The event", "الحدث"), links: [...nav.slice(0, 4), { path: "/speakers", label: t2("Speakers", "المتحدثون") }] },
  {
    title: t2("Take part", "شارك"), links: [
      { path: "/apply", label: t2("Apply", "التقديم") }, { path: "/tickets", label: t2("Passes", "التذاكر") },
      { path: "/startups", label: t2("Startups", "الشركات الناشئة") }, { path: "/investors", label: t2("Investors", "المستثمرون") },
      { path: "/partners", label: t2("Partners", "الشركاء") }],
  },
  {
    title: t2("Get in touch", "تواصل"), links: [
      { path: "/contact", label: t2("Contact and questions", "تواصل وأسئلة") }, { path: "/apply/status", label: t2("Check an application", "تابع طلبك") },
      { path: "/news", label: t2("News", "الأخبار") }, { path: "/privacy", label: t2("Privacy", "الخصوصية") }],
  },
];

export const home = {
  h1: t2("Countries set sail for Cairo", "الدول تُبحر إلى القاهرة"),
  lead: t2("Companies, investors, startups and universities, arriving together as nations. All year round, and at one summit on the Nile.", "شركات ومستثمرون وشركات ناشئة وجامعات، يصلون معاً كدول. طوال السنة، وفي قمة واحدة على النيل."),
  stage2: t2("At other summits, companies attend. Here, countries do.", "في القمم الأخرى تحضر شركات. هنا تحضر دول."),
  stage3: t2("More than a summit. An experience.", "أكثر من قمة. تجربة."),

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

export interface Block { title: Text; lead?: Text; rows?: { h: Text; p: Text }[]; numbered?: boolean; tone?: "ink" | "paper" | "orange"; image?: string }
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
          r("Access needs", "احتياجات خاصة", "Write to us early and we will plan around you.", "راسلنا مبكراً لنرتّب ما يناسبك."),
        ],
      },
    ],
    cta: cta(undefined, "Take part", "شارك"),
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
