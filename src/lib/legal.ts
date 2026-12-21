import type { Locale } from "./i18n/config";

export interface LegalSection {
  heading: string;
  body: string[];
}

/** Last substantive revision of the legal templates (ISO date). */
export const LEGAL_UPDATED = "2026-12-20";

const privacy: Record<Locale, LegalSection[]> = {
  ar: [
    {
      heading: "من نحن",
      body: [
        "تشرح هذه السياسة كيف تجمع شركة ركائز الإنجاز المتقدمة العقارية («ركائز») البيانات الشخصية لزوار الموقع وعملائها وتستخدمها وتحميها، وفق نظام حماية البيانات الشخصية في المملكة العربية السعودية ولوائحه التنفيذية.",
      ],
    },
    {
      heading: "البيانات التي نجمعها",
      body: [
        "البيانات التي تُدخلها في نماذج الطلبات: الاسم، رقم الجوال، البريد الإلكتروني (اختياري)، الجنسية، الراتب الشهري، قيمة العقار ومبلغ التمويل، طريقة التواصل المفضلة، ونص رسالتك.",
        "بيانات تقنية محدودة: بصمة مشفّرة غير قابلة للعكس لعنوان IP تُستخدم لمنع الإساءة والطلبات المتكررة، ونوع المتصفح.",
        "لا نحفظ مدخلات حاسبات التمويل والاستثمار إلا إذا أرسلتها ضمن طلب استشارة.",
      ],
    },
    {
      heading: "كيف نستخدم بياناتك",
      body: [
        "للرد على استفسارك وتقديم الاستشارة العقارية أو التمويلية التي طلبتها، وللتواصل معك بالطريقة التي اخترتها.",
        "لا نبيع بياناتك، ولا نشاركها مع جهات تمويلية أو أطراف أخرى إلا بعد موافقتك الصريحة وللغرض الذي طلبته.",
      ],
    },
    {
      heading: "الأساس النظامي والموافقة",
      body: [
        "نعالج بياناتك بناءً على موافقتك التي تمنحها عند إرسال الطلب. يمكنك سحب موافقتك في أي وقت بالتواصل معنا، دون أن يؤثر ذلك على مشروعية المعالجة السابقة.",
      ],
    },
    {
      heading: "حفظ البيانات وحمايتها",
      body: [
        "تُحفظ الطلبات في قاعدة بيانات محمية لا يصل إليها إلا الموظفون المخوّلون عبر لوحة تحكم مؤمّنة. نحتفظ بالبيانات طوال المدة اللازمة لخدمتك وللالتزامات النظامية، ثم نحذفها أو نجعلها مجهولة الهوية.",
      ],
    },
    {
      heading: "حقوقك",
      body: [
        "يحق لك العلم بكيفية معالجة بياناتك، والاطلاع عليها، وطلب تصحيحها أو إتلافها، والحصول على نسخة منها، وفق ما يتيحه النظام. لممارسة أي من هذه الحقوق تواصل معنا عبر بيانات الاتصال في صفحة «تواصل معنا».",
      ],
    },
  ],
  en: [
    {
      heading: "Who we are",
      body: [
        "This policy explains how Raka'iz Al Injaz Al Mutaqaddima Real Estate (\"Raka'iz\") collects, uses and protects the personal data of website visitors and clients, in line with the Saudi Personal Data Protection Law and its implementing regulations.",
      ],
    },
    {
      heading: "Data we collect",
      body: [
        "What you enter in request forms: name, mobile number, email (optional), nationality, monthly salary, property value and financing amount, preferred contact method and your message.",
        "Limited technical data: a one-way hashed fingerprint of your IP address, used only to prevent abuse and repeated submissions, and your browser type.",
        "Calculator inputs are not stored unless you send them as part of a consultation request.",
      ],
    },
    {
      heading: "How we use your data",
      body: [
        "To answer your inquiry, provide the property or financing advice you asked for, and contact you the way you chose.",
        "We do not sell your data, and we share it with financing institutions or other parties only with your explicit consent and for the purpose you requested.",
      ],
    },
    {
      heading: "Legal basis and consent",
      body: [
        "We process your data on the basis of the consent you give when you submit a request. You can withdraw consent at any time by contacting us; this does not affect processing that took place before.",
      ],
    },
    {
      heading: "Retention and security",
      body: [
        "Requests are stored in a protected database that only authorised staff can access through a secured dashboard. We keep data for as long as needed to serve you and meet legal obligations, then delete or anonymise it.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "You have the right to be informed about how your data is processed, to access it, to request correction or destruction, and to obtain a copy, as the law allows. To exercise these rights, use the details on our Contact page.",
      ],
    },
  ],
};

const terms: Record<Locale, LegalSection[]> = {
  ar: [
    {
      heading: "استخدام الموقع",
      body: [
        "باستخدامك موقع شركة ركائز الإنجاز المتقدمة العقارية («ركائز») فإنك توافق على هذه الشروط. المحتوى معروض لأغراض المعلومات العامة، ولا يُعد عرضاً ملزماً للبيع أو الإيجار حتى يُوقَّع عقد رسمي.",
      ],
    },
    {
      heading: "دقة بيانات العقارات",
      body: [
        "نبذل العناية المعقولة للتحقق من بيانات العقارات والمشاريع، لكن الأسعار والتوفر والمساحات قد تتغير دون إشعار. يُرجى التأكد من التفاصيل النهائية مع مستشارنا قبل اتخاذ أي قرار.",
        "المحتوى الموسوم «بيانات تجريبية» معروض لأغراض العرض فقط ولا يمثل عقارات أو مشاريع أو أرقاماً فعلية.",
      ],
    },
    {
      heading: "الحاسبات المالية",
      body: [
        "نتائج حاسبة العائد الاستثماري وحاسبة التمويل العقاري تقديرية مبنية على المدخلات والافتراضات المعروضة، ولا تُعد استشارة مالية أو موافقة تمويلية أو عرضاً من أي بنك.",
        "معدلات البنوك المعروضة يحدّثها فريقنا يدوياً وهي استرشادية، وليست معدلات مباشرة. المعدل النهائي تحدده الجهة الممولة.",
      ],
    },
    {
      heading: "الملكية الفكرية",
      body: ["العلامة التجارية «ركائز» وشعارها ومحتوى الموقع مملوكة للشركة ما لم يُذكر خلاف ذلك، ولا يجوز نسخها أو استخدامها تجارياً دون إذن كتابي."],
    },
    {
      heading: "القانون الواجب التطبيق",
      body: ["تخضع هذه الشروط لأنظمة المملكة العربية السعودية، وتختص الجهات القضائية المختصة في المملكة بالنظر في أي نزاع ينشأ عنها."],
    },
  ],
  en: [
    {
      heading: "Using this website",
      body: [
        "By using the website of Raka'iz Al Injaz Al Mutaqaddima Real Estate (\"Raka'iz\") you agree to these terms. Content is provided for general information and is not a binding offer to sell or lease until a formal contract is signed.",
      ],
    },
    {
      heading: "Accuracy of property information",
      body: [
        "We take reasonable care to verify property and project details, but prices, availability and areas can change without notice. Please confirm final details with our advisers before making any decision.",
        "Content labelled \"Demo data\" is shown for demonstration only and does not represent real properties, projects or figures.",
      ],
    },
    {
      heading: "Financial calculators",
      body: [
        "Results from the investment return and mortgage calculators are estimates based on the inputs and assumptions shown. They are not financial advice, a financing approval, or an offer from any bank.",
        "Bank rates shown are maintained manually by our team and are indicative, not live rates. The final rate is set by the lender.",
      ],
    },
    {
      heading: "Intellectual property",
      body: ["The Raka'iz name, logo and website content belong to the company unless stated otherwise and may not be copied or used commercially without written permission."],
    },
    {
      heading: "Governing law",
      body: ["These terms are governed by the laws of the Kingdom of Saudi Arabia, and the competent courts of the Kingdom have jurisdiction over any dispute arising from them."],
    },
  ],
};

export function legalContent(kind: "privacy" | "terms", locale: Locale): LegalSection[] {
  return (kind === "privacy" ? privacy : terms)[locale];
}
