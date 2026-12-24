import { t2 } from "@/i18n/text";

// Text for the forms, tickets, contact and list pages. Same rule as site.ts: one sentence, two languages.
export const f = {
  // Application form
  applyTitle: t2("Choose how you will take part", "اختر طريقة مشاركتك"),
  applyLead: t2("Ten ways in. Each has a short form, and you can save it and come back.", "عشرة مداخل، ولكل منها نموذج قصير يمكنك حفظه والعودة إليه."),
  applyTo: t2("Apply as", "قدّم كـ"),
  back: t2("Back", "السابق"),
  next: t2("Next", "التالي"),
  send: t2("Send my application", "أرسل طلبي"),
  sending: t2("Sending…", "جارٍ الإرسال…"),
  step: t2("Step {n} of {total}", "الخطوة {n} من {total}"),
  stepYou: t2("About you", "عنك"),
  stepTrack: t2("About {track}", "عن {track}"),
  stepReview: t2("Review and send", "مراجعة وإرسال"),
  fullName: t2("Full name", "الاسم الكامل"),
  email: t2("Email", "البريد الإلكتروني"),
  phone: t2("Phone, with country code", "الهاتف مع رمز الدولة"),
  country: t2("Country", "الدولة"),
  organisation: t2("Organisation", "الجهة"),
  consent: t2("I agree that the organising team may use these details to review my request and write to me about the event.", "أوافق على أن يستخدم فريق التنظيم هذه البيانات لمراجعة طلبي ومراسلتي بشأن الحدث."),
  privacyLink: t2("How we use your details", "كيف نستخدم بياناتك"),
  required: t2("This field is required.", "هذا الحقل مطلوب."),
  badEmail: t2("Enter a valid email address.", "أدخل بريداً إلكترونياً صحيحاً."),
  badUrl: t2("Enter a full link that starts with http:// or https://.", "أدخل رابطاً كاملاً يبدأ بـ http:// أو https://."),
  pickOne: t2("Pick at least one.", "اختر خياراً واحداً على الأقل."),
  mustConsent: t2("Please tick this box to continue.", "فضلاً حدّد هذا المربع للمتابعة."),
  fixErrors: t2("Some answers need attention. They are marked below.", "بعض الإجابات تحتاج إلى مراجعة، وهي موضّحة أدناه."),
  sendFailed: t2("We could not send this. Your answers are saved here, so try again in a moment.", "تعذّر الإرسال. إجاباتك محفوظة هنا، فحاول بعد قليل."),
  tooMany: t2("Too many attempts from this connection. Try again in 15 minutes.", "محاولات كثيرة من هذا الاتصال. حاول بعد 15 دقيقة."),
  draftSaved: t2("Saved on this device as you type.", "تُحفظ على هذا الجهاز أثناء الكتابة."),
  clearDraft: t2("Clear what I wrote", "امسح ما كتبته"),
  chars: t2("{n} of {max} characters", "{n} من {max} حرفاً"),
  choose: t2("Choose…", "اختر…"),
  unknownTrack: t2("We do not have that way in. Pick one of the ten.", "لا يوجد هذا المدخل. اختر واحداً من العشرة."),

  // Done screen
  doneTitle: t2("Received. Thank you.", "وصل طلبك. شكراً لك."),
  doneLead: t2("Keep this code. With your email, it lets you follow your request.", "احتفظ بهذا الرمز. مع بريدك يمكنك متابعة طلبك."),
  code: t2("Your follow-up code", "رمز المتابعة"),
  copy: t2("Copy code", "انسخ الرمز"),
  copied: t2("Copied", "تم النسخ"),
  followUp: t2("Follow my request", "تابع طلبي"),
  backHome: t2("Back to the home page", "العودة إلى الرئيسية"),

  // Ticket reservation
  reserveTitle: t2("Reserve a pass", "احجز تذكرة"),
  reserveLead: t2("Payment is not open yet. Reserve now and we will write to you when it opens.", "الدفع غير متاح بعد. احجز الآن وسنراسلك عند فتحه."),
  pass: t2("Pass", "نوع التذكرة"),
  residency: t2("You are", "أنت"),
  resEgypt: t2("Egyptian or resident in Egypt", "مصري أو مقيم في مصر"),
  resAbroad: t2("Coming from abroad", "قادم من الخارج"),
  quantity: t2("How many passes", "عدد التذاكر"),
  reserve: t2("Reserve", "احجز"),

  // Status
  statusTitle: t2("Follow your request", "تابع طلبك"),
  statusLead: t2("Enter the code we gave you and the email you used.", "أدخل الرمز الذي أعطيناك إياه والبريد الذي استخدمته."),
  refCode: t2("Follow-up code", "رمز المتابعة"),
  check: t2("Check", "تحقق"),
  checking: t2("Checking…", "جارٍ التحقق…"),
  notFound: t2("No request matches this code and email. Check both and try again.", "لا يوجد طلب يطابق هذا الرمز والبريد. راجعهما وحاول مرة أخرى."),
  statusOf: t2("Your {type} request", "طلبك ({type})"),
  submittedOn: t2("Sent on {date}", "أُرسل في {date}"),
  statusNames: {
    new: t2("Received", "تم الاستلام"),
    reviewing: t2("Being reviewed", "قيد المراجعة"),
    accepted: t2("Accepted", "مقبول"),
    waitlist: t2("On the waiting list", "في قائمة الانتظار"),
    declined: t2("Not accepted this time", "لم يُقبل هذه المرة"),
  },

  // Tickets
  ticketsTitle: t2("Passes", "التذاكر"),
  ticketsLead: t2("Prices are shown for Egyptians and residents, and for visitors from abroad.", "الأسعار للمصريين والمقيمين، وللقادمين من الخارج."),
  ticketsPending: t2("These prices are proposed and not final.", "هذه الأسعار مقترحة وغير نهائية."),
  local: t2("Egyptian or resident", "مصري أو مقيم"),
  abroad: t2("From abroad", "من الخارج"),
  free: t2("Free, by application", "مجاناً بعد التقديم"),
  unavailable: t2("Not offered", "غير متاح"),
  perPass: t2("per pass", "للتذكرة"),
  book: t2("Reserve", "احجز"),
  buy: t2("Buy", "اشترِ"),
  applyForFree: t2("Apply", "قدّم"),
  salesClosed: t2("Sales are not open yet. You can reserve without paying.", "البيع غير مفتوح بعد. يمكنك الحجز دون دفع."),
  salesOpen: t2("Sales are open.", "البيع مفتوح."),
  includes: t2("Includes", "تشمل"),
  noProducts: t2("Passes will be listed here soon.", "ستُعرض التذاكر هنا قريباً."),

  // Checkout
  checkoutTitle: t2("Complete your purchase", "أكمل عملية الشراء"),
  signInToBuy: t2("Sign in to buy a pass.", "سجّل الدخول لشراء تذكرة."),
  discountCode: t2("Discount code (optional)", "رمز الخصم (اختياري)"),
  apply: t2("Apply", "تطبيق"),
  total: t2("Total", "الإجمالي"),
  pay: t2("Pay {amount}", "ادفع {amount}"),
  cancel: t2("Cancel", "إلغاء"),
  paymentFailed: t2("The payment did not go through.", "لم تتم عملية الدفع."),
  paid: t2("Payment received. Your ticket is confirmed.", "تم استلام الدفع. تذكرتك مؤكدة."),

  // Speakers and news
  speakersTitle: t2("Speakers", "المتحدثون"),
  speakersLead: t2("Speakers are announced once they confirm.", "نعلن المتحدثين بعد تأكيدهم."),
  speakersEmpty: t2("No speakers are announced yet. Would you like to speak?", "لم يُعلن عن متحدثين بعد. هل تود أن تكون منهم؟"),
  speakerApply: t2("Apply to speak", "قدّم كمتحدث"),
  newsTitle: t2("News", "الأخبار"),
  newsLead: t2("What is happening, in the order it happens.", "ما يجري، بترتيب حدوثه."),
  newsEmpty: t2("Nothing to report yet. Leave your email on the home page and you will hear first.", "لا أخبار بعد. اترك بريدك في الصفحة الرئيسية لتعرفها أولاً."),
  readMore: t2("Read", "اقرأ"),
  loading: t2("Loading…", "جارٍ التحميل…"),

  // Contact
  contactTitle: t2("Contact and questions", "تواصل وأسئلة"),
  contactLead: t2("Write to us, and read the questions we hear most.", "راسلنا، واقرأ الأسئلة الأكثر تكراراً."),
  subject: t2("Subject", "الموضوع"),
  message: t2("Message", "الرسالة"),
  sendMessage: t2("Send message", "أرسل الرسالة"),
  messageSent: t2("Message received. We will answer by email.", "وصلت رسالتك. سنرد عبر البريد."),
  faq: t2("Questions we hear most", "الأسئلة الأكثر تكراراً"),
  faqEmpty: t2("Questions and answers will be listed here soon. Write to us in the meantime.", "ستُعرض الأسئلة والأجوبة هنا قريباً. راسلنا في الأثناء."),
  writeDirect: t2("Or write directly to", "أو راسلنا مباشرة على"),

  // 404
  notFoundTitle: t2("This page is not on the map", "هذه الصفحة غير موجودة على الخريطة"),
  notFoundLead: t2("The link may be old or mistyped.", "ربما الرابط قديم أو مكتوب بخطأ."),

  // Footer and home helpers
  rights: t2("All rights reserved.", "جميع الحقوق محفوظة."),
  independent: t2("Independent of any event with a similar name.", "مستقل عن أي حدث يحمل اسماً مشابهاً."),
  language: t2("Language", "اللغة"),
  switchTo: t2("العربية", "English"),
  email_: t2("Your email", "بريدك الإلكتروني"),
  openSealed: t2("Press to try to open", "اضغط لمحاولة الفتح"),
  sailsFallback: t2("Sailing boats on the Nile at dusk", "مراكب شراعية على النيل عند الغروب"),
  mapLabel: t2("Map of Egypt with three cities", "خريطة مصر وعليها ثلاث مدن"),
  fitTitle: t2("Your meeting", "لقاؤك"),
  step1: t2("Offer", "تقدّم"),
  progress: t2("Application progress", "تقدّم الطلب"),
};

export const tpl = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
