import { t2, type Text } from "@/i18n/text";

// Field keys must match TYPES in backend/src/controllers/applications.controller.js.
// Option values are stored in English in both languages, so the admin list stays sortable.
export interface Option { value: string; label: Text }
export interface Field {
  key: string;
  label: Text;
  kind: "text" | "area" | "select" | "chips" | "url";
  options?: Option[];
  required?: boolean;
  max?: number;
  hint?: Text;
}
export interface Track {
  id: string;
  name: Text;
  line: Text;
  gets: Text[];
  image: string;
  /** Personal applications do not need an organisation. */
  personal?: boolean;
  orgLabel?: Text;
  fields: Field[];
}

const o = (value: string, ar: string): Option => ({ value, label: t2(value, ar) });

export const SECTORS = [
  o("Software and IT", "برمجيات وتكنولوجيا"), o("Finance", "خدمات مالية"), o("Health", "صحة"),
  o("Education", "تعليم"), o("Energy", "طاقة"), o("Industry", "صناعة"), o("Food and farming", "أغذية وزراعة"),
  o("Logistics", "نقل وخدمات لوجستية"), o("Tourism", "سياحة"), o("Creative and media", "إعلام وصناعات إبداعية"),
  o("Property and construction", "عقارات وتشييد"), o("Other", "مجال آخر"),
];
export const EXCHANGE = [
  o("Investment", "استثمار"), o("Customers", "عملاء"), o("Local partner", "شريك محلي"),
  o("Technology", "تكنولوجيا"), o("Distribution", "توزيع"), o("Talent", "كفاءات"),
  o("Manufacturing", "تصنيع"), o("Market knowledge", "خبرة بالسوق"),
];

const website: Field = { key: "website", kind: "url", max: 500, label: t2("Website", "الموقع الإلكتروني") };
const sector: Field = { key: "sector", kind: "select", options: SECTORS, required: true, label: t2("Sector", "المجال") };
const role: Field = { key: "role", kind: "text", required: true, max: 150, label: t2("Your role", "منصبك") };
const goal = (en: string, ar: string, required = true): Field => ({ key: "goal", kind: "area", required, max: 1500, label: t2(en, ar) });
const offer = (required = true): Field => ({ key: "offer", kind: "chips", options: EXCHANGE, required, label: t2("What do you offer?", "ماذا تقدّم؟") });
const need: Field = { key: "need", kind: "chips", options: EXCHANGE, required: true, label: t2("What do you need?", "ماذا تحتاج؟") };

export const TRACKS: Track[] = [
  {
    id: "company", image: "cairo-up",
    name: t2("Company", "شركة"),
    line: t2("Trade, invest or open in Egypt, with your meetings set before you travel.", "تاجر أو استثمر أو افتح فرعاً في مصر، ولقاءاتك مرتّبة قبل أن تسافر."),
    gets: [t2("A profile of what you offer and need", "ملف بما تقدّمه وما تحتاجه"), t2("Booked 15-minute meetings", "لقاءات محجوزة مدتها 15 دقيقة"), t2("Follow-up after the summit", "متابعة بعد القمة")],
    fields: [website, sector,
      { key: "size", kind: "select", label: t2("Company size", "حجم الشركة"), options: [o("1-10", "1-10"), o("11-50", "11-50"), o("51-250", "51-250"), o("Over 250", "أكثر من 250")] },
      offer(), need, goal("What would make the trip worth it?", "ما الذي يجعل الرحلة تستحق؟")],
  },
  {
    id: "startup", image: "felucca-sunset",
    name: t2("Startup", "شركة ناشئة"),
    line: t2("Apply directly from any country. Selection follows published criteria, and it costs nothing.", "قدّم مباشرة من أي بلد. الاختيار بمعايير معلنة، والتقديم مجاني."),
    gets: [t2("A free pass if selected", "تذكرة مجانية عند الاختيار"), t2("A place in the startup pavilion", "مكان في جناح الشركات الناشئة"), t2("Time with investors and buyers", "وقت مع مستثمرين ومشترين")],
    fields: [website, sector,
      { key: "stage", kind: "select", required: true, label: t2("Stage", "المرحلة"), options: [o("Idea", "فكرة"), o("Prototype", "نموذج أولي"), o("First customers", "أول العملاء"), o("Growing revenue", "إيرادات متنامية"), o("Expanding abroad", "توسّع خارجي")] },
      need,
      { key: "pitch", kind: "area", required: true, max: 1500, label: t2("What do you do, and for whom?", "ماذا تفعلون، ولمن؟") },
      { key: "deck", kind: "url", max: 500, label: t2("Link to your deck", "رابط العرض التقديمي") }],
  },
  {
    id: "investor", image: "pyramids",
    name: t2("Investor", "مستثمر"),
    line: t2("Meet projects that already match your sector, stage and cheque size.", "قابل مشروعات تناسب مجالك ومرحلتك وحجم استثمارك."),
    gets: [t2("A free pass once accredited", "تذكرة مجانية بعد الاعتماد"), t2("Deal rooms", "غرف الصفقات"), t2("A shortlist before you arrive", "قائمة مختارة قبل وصولك")],
    fields: [website,
      { key: "investor_type", kind: "select", required: true, label: t2("Type of investor", "نوع المستثمر"), options: [o("Venture fund", "صندوق رأس مال مخاطر"), o("Private equity", "ملكية خاصة"), o("Corporate", "شركة"), o("Family office", "مكتب عائلي"), o("Angel", "مستثمر فردي"), o("Development finance", "تمويل تنموي")] },
      { key: "cheque", kind: "select", label: t2("Typical investment", "حجم الاستثمار المعتاد"), options: [o("Under $100k", "أقل من 100 ألف دولار"), o("$100k to $1m", "من 100 ألف إلى مليون دولار"), o("$1m to $10m", "من مليون إلى 10 ملايين دولار"), o("Over $10m", "أكثر من 10 ملايين دولار")] },
      { key: "stages", kind: "chips", label: t2("Stages", "المراحل"), options: [o("Seed", "تأسيس"), o("Early", "مبكرة"), o("Growth", "نمو"), o("Mature", "ناضجة")] },
      { key: "sectors", kind: "text", required: true, max: 400, label: t2("Sectors you look at", "المجالات التي تهمك") },
      goal("Anything we should know?", "هل هناك ما نحتاج أن نعرفه؟", false)],
  },
  {
    id: "delegation", image: "egypt-orbit",
    name: t2("Country delegation", "وفد دولة"),
    line: t2("For embassies, chambers and trade bodies bringing companies together under one flag.", "للسفارات والغرف التجارية وهيئات التجارة التي تجمع شركاتها تحت علم واحد."),
    gets: [t2("A national pavilion", "جناح وطني"), t2("One plan for the whole delegation", "خطة واحدة للوفد كله"), t2("A named contact in Cairo", "مسؤول محدد للتواصل في القاهرة")],
    orgLabel: t2("Embassy, chamber or body", "السفارة أو الغرفة أو الجهة"),
    fields: [
      { key: "body_type", kind: "select", required: true, label: t2("Type of body", "نوع الجهة"), options: [o("Embassy", "سفارة"), o("Chamber of commerce", "غرفة تجارية"), o("Trade or investment agency", "هيئة تجارة أو استثمار"), o("Ministry", "وزارة"), o("Business association", "جمعية أعمال")] },
      role,
      { key: "delegation_size", kind: "select", label: t2("Likely delegation size", "العدد المتوقع للوفد"), options: [o("Under 10", "أقل من 10"), o("10-20", "10-20"), o("20-40", "20-40"), o("Over 40", "أكثر من 40"), o("Not known yet", "غير محدد بعد")] },
      { key: "sectors", kind: "text", required: true, max: 400, label: t2("Sectors your companies work in", "مجالات عمل شركاتكم") },
      goal("What does your country hope to agree in Cairo?", "ما الذي تأمل دولتكم الاتفاق عليه في القاهرة؟", false)],
  },
  {
    id: "university", image: "library",
    name: t2("University or hub", "جامعة أو مركز ابتكار"),
    line: t2("Run diplomas, workshops and challenges with companies during the year.", "نظّموا دبلومات وورشاً وتحديات مع الشركات خلال السنة."),
    gets: [t2("Joint programmes", "برامج مشتركة"), t2("Career days for your students", "أيام توظيف لطلابكم"), t2("Startups on stage", "شركاتكم الناشئة على المسرح")],
    orgLabel: t2("University, centre or hub", "الجامعة أو المركز"),
    fields: [website,
      { key: "body_type", kind: "select", required: true, label: t2("Type", "النوع"), options: [o("University", "جامعة"), o("Entrepreneurship centre", "مركز ريادة أعمال"), o("Incubator or accelerator", "حاضنة أو مسرّعة أعمال"), o("Innovation hub", "مركز ابتكار"), o("Research centre", "مركز أبحاث")] },
      role,
      { key: "interests", kind: "chips", required: true, label: t2("What would you like to do together?", "ما الذي تودون عمله معاً؟"), options: [o("Diploma", "دبلومة"), o("Workshop", "ورشة"), o("Challenge", "تحدٍّ"), o("Meetup", "لقاء شهري"), o("Career day", "يوم توظيف"), o("Student exchange", "تبادل طلابي")] },
      goal("Tell us about your students or members", "حدثنا عن طلابكم أو أعضائكم")],
  },
  {
    id: "diaspora", image: "aswan-sail", personal: true,
    name: t2("Egyptian abroad", "مصري بالخارج"),
    line: t2("A pavilion of your own, with local partners and clear first steps for building at home.", "جناح خاص بك، وشركاء محليون، وخطوات أولى واضحة لتبني في بلدك."),
    gets: [t2("Meetings with companies at home", "لقاءات مع شركات في مصر"), t2("Investment opportunities", "فرص استثمار"), t2("Direction to the right official body", "توجيه للجهة الرسمية المختصة")],
    fields: [
      { key: "city", kind: "text", max: 120, label: t2("City you live in", "مدينة إقامتك") },
      { key: "field", kind: "text", required: true, max: 200, label: t2("Your field", "مجال عملك") },
      { key: "interests", kind: "chips", required: true, label: t2("What brings you?", "ما الذي يهمك؟"), options: [o("Invest", "الاستثمار"), o("Start a company", "تأسيس شركة"), o("Partner with a company", "شراكة مع شركة"), o("Mentor founders", "إرشاد رواد الأعمال"), o("Move back", "العودة للاستقرار")] },
      goal("What would you like to build?", "ماذا تريد أن تبني؟")],
  },
  {
    id: "partner", image: "karnak",
    name: t2("Partner or sponsor", "شريك أو راعٍ"),
    line: t2("Take a clear role in the year: host, build, fund or open a door.", "خذ دوراً واضحاً خلال السنة: استضف أو ابنِ أو موّل أو افتح باباً."),
    gets: [t2("A role written down from the start", "دور مكتوب من البداية"), t2("Presence through the whole year", "حضور طول السنة"), t2("A report on what happened", "تقرير بما تحقق")],
    fields: [website, { ...role, required: false },
      { key: "interests", kind: "chips", required: true, label: t2("How would you like to take part?", "كيف تود المشاركة؟"), options: [o("Sponsor", "رعاية"), o("Exhibit", "عرض"), o("Host an activity", "استضافة نشاط"), o("Tools for startups", "أدوات للشركات الناشئة"), o("Media partner", "شراكة إعلامية"), o("Services", "خدمات")] },
      goal("What are you hoping to achieve?", "ما الذي تأمل تحقيقه؟")],
  },
  {
    id: "speaker", image: "carved-wall", personal: true,
    name: t2("Speaker", "متحدث"),
    line: t2("Sessions run 30 to 45 minutes and everyone on stage has a job to do.", "الجلسة من 30 إلى 45 دقيقة، ولكل شخص على المسرح دور."),
    gets: [t2("A defined role in a session", "دور محدد في الجلسة"), t2("Preparation with the team", "تحضير مع الفريق"), t2("Meetings around your talk", "لقاءات حول جلستك")],
    fields: [role,
      { key: "profile", kind: "url", max: 500, label: t2("Link to your profile or a past talk", "رابط ملفك أو جلسة سابقة") },
      { key: "topic", kind: "text", required: true, max: 300, label: t2("Your topic", "موضوعك") },
      { key: "language", kind: "select", label: t2("Language on stage", "لغة الحديث"), options: [o("Arabic", "العربية"), o("English", "الإنجليزية"), o("Both", "اللغتان")] },
      goal("What will the room be able to decide or do afterwards?", "ما الذي سيستطيع الحضور أن يقرره أو يفعله بعدها؟")],
  },
  {
    id: "media", image: "river-boat",
    name: t2("Media", "إعلام"),
    line: t2("Report on the deals, the people and the city around them.", "انقل الصفقات والناس والمدينة من حولهم."),
    gets: [t2("Accreditation", "اعتماد إعلامي"), t2("Interview requests in one place", "طلبات المقابلات في مكان واحد"), t2("News before the public", "الأخبار قبل إعلانها")],
    orgLabel: t2("Outlet", "المؤسسة الإعلامية"),
    fields: [website, role,
      { key: "formats", kind: "chips", required: true, label: t2("What do you produce?", "ماذا تنتجون؟"), options: [o("Writing", "كتابة"), o("Video", "فيديو"), o("Photo", "تصوير"), o("Podcast", "بودكاست"), o("Social", "محتوى اجتماعي")] },
      goal("What do you want to cover?", "ما الذي تريدون تغطيته؟", false)],
  },
  {
    id: "volunteer", image: "nile-islands", personal: true,
    name: t2("Organising team", "فريق التنظيم"),
    line: t2("Look after a delegation, run a hall or keep an evening moving.", "رافق وفداً، أو أدر قاعة، أو حافظ على إيقاع أمسية."),
    gets: [t2("Training before the summit", "تدريب قبل القمة"), t2("A certificate", "شهادة مشاركة"), t2("A view from the inside", "تجربة من الداخل")],
    fields: [
      { key: "city", kind: "text", required: true, max: 120, label: t2("City", "المدينة") },
      { key: "languages", kind: "text", required: true, max: 200, label: t2("Languages you speak well", "لغات تجيدها") },
      { key: "interests", kind: "chips", required: true, label: t2("Where would you like to help?", "أين تود المساعدة؟"), options: [o("Delegations", "مرافقة الوفود"), o("Halls", "القاعات"), o("Registration", "التسجيل"), o("Evenings", "الأمسيات"), o("Media", "الإعلام"), o("Technical", "الدعم الفني")] },
      { key: "availability", kind: "text", max: 300, label: t2("When are you free?", "متى تكون متاحاً؟") },
      goal("Why this team?", "لماذا هذا الفريق؟", false)],
  },
];

export const trackById = (id?: string) => TRACKS.find((t) => t.id === id);
export const passes = [o("student", "طالب"), o("visitor", "زائر"), o("business", "أعمال")];
