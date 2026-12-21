// Contenu des missions : dialogues, indices et énigmes.
// Chaque mission se déroule dans un décor 3D et conserve les idées du projet d'origine.

export const SPEAKERS = {
  kogoro: { name: "كوغورو موري", role: "المحقق", color: "#d8b26a" },
  conan: { name: "كونان", role: "محقق صغير", color: "#7fb2e5" },
  prof: { name: "الدكتور أغاسا", role: "العالِم", color: "#9ad0a0" },
  kid: { name: "كايتو كيد", role: "اللص الغامض", color: "#e8e8ef" },
  narrator: { name: "التحقيق", role: "", color: "#b9b3a4" },
};

export const LOCATIONS = {
  office: { name: "مكتب المحقق", mood: "٢٣:٤٨ · أضواء المدينة" },
  lab: { name: "المختبر", mood: "فحص الأدلة" },
  library: { name: "مكتبة الأرشيف", mood: "هدوء وغبار" },
  museum: { name: "متحف الآثار", mood: "قاعة البيضة الذهبية" },
  city: { name: "الحي الشمالي", mood: "مراقبة ليلية" },
  house: { name: "منزل المشتبه به", mood: "مسرح الجريمة" },
  rooftop: { name: "السطح السري", mood: "تحت ضوء القمر" },
};

export const MISSIONS = [
  {
    id: 1,
    title: "الرسالة المشفّرة",
    chapter: "الفصل ١",
    location: "office",
    goal: "فكّ شفرة الأرقام التي أرسلها مجهول.",
    reward: 250,
    accent: "#d8b26a",
    brief: [
      { speaker: "narrator", text: "الساعة ٢٣:٤٨. وصلت رسالة غامضة إلى الهاتف!" },
      { speaker: "kogoro", text: "مجرّد مزحة؟ أم أنها أول خيط في القضية؟" },
    ],
    npcs: [{ kind: "kogoro", pos: [-2.6, -3.2], rot: 0.4 }],
    steps: [
      {
        id: "m1-talk",
        type: "talk",
        npc: "kogoro",
        label: "تحدّث مع كوغورو",
        dialogue: {
          lines: [
            { speaker: "kogoro", text: "انظر! ترك لنا مجهول شبكة من ٩ أرقام." },
            { speaker: "conan", text: "هذه نافذة فحص! نضرب كل خانة في مثيلتها ثم نجمع." },
            { speaker: "kogoro", text: "حسابات؟ ممتاز! سأهتم أنا بالقهوة!" },
          ],
          question: {
            text: "ماذا نفعل بعد الضرب؟",
            options: [
              { text: "نجمع النتائج التسع", ok: true, reply: "صحيح! المجموع هو مفتاح الرسالة." },
              { text: "نحتفظ بأكبر عدد فقط", ok: false, reply: "لا، كل النتائج مهمة." },
              { text: "نطرح الصفوف من بعضها", ok: false, reply: "ليس الآن؛ نضرب خانة بخانة ثم نجمع." },
            ],
          },
        },
      },
      {
        id: "m1-clue-phone",
        type: "clue",
        pos: [2.6, 1.4],
        label: "افحص الهاتف",
        clue: {
          id: "c-phone",
          name: "رسالة مجهولة",
          text: "« إن أردت العثور عليّ، افحص أرقامي. المفتاح هو أداة الفحص. »",
        },
      },
      {
        id: "m1-clue-note",
        type: "clue",
        pos: [-4.6, 2.4],
        label: "اقرأ الملاحظة",
        clue: {
          id: "c-grid",
          name: "شبكة ٣ × ٣",
          text: "شبكة أرقام وأداة تكشف الخطوط العمودية. يمكن أن تكون الأعداد سالبة.",
        },
      },
      {
        id: "m1-puzzle",
        type: "puzzle",
        pos: [0.4, -1.2],
        label: "افحص جدول الأرقام",
        puzzle: {
          type: "convolution",
          title: "فكّ الرسالة",
          prompt: "اضرب كل خانة في مثيلتها ثم اجمع النتائج التسع.",
          matrix: [
            [8, 7, 9],
            [5, 3, 1],
            [4, 4, 8],
          ],
          kernel: [
            [1, 0, -1],
            [1, 0, -1],
            [1, 0, -1],
          ],
          hint: "أي عدد مضروب في صفر يساوي صفرًا. انتبه للإشارات: ٩ × (−١) = −٩.",
        },
      },
    ],
    outro: [
      { speaker: "kogoro", text: "المجموع يساوي −١! هذا أول خيط لنا." },
      { speaker: "conan", text: "الإحداثيات 36.7525 N, 3.0420 E. المشتبه به في المدينة!" },
    ],
  },
  {
    id: 2,
    title: "البصمة الغامضة",
    visualAssets: [
      { src: "/assets/images/evidence/fingerprint-original.jpg", label: "البصمة الأصلية على النافذة", alt: "بصمة غير واضحة" },
    ],
    chapter: "الفصل ٢",
    location: "lab",
    goal: "اختر أداة كشف الحواف واحسب الناتج.",
    reward: 300,
    accent: "#7fb2e5",
    cast: {
      name: "الضحية",
      role: "الضحية · الملف ٢",
      photo:
        "/assets/images/evidence/fingerprint-original.jpg",
      text: "عُثر على بصمته قرب نافذة المختبر.",
    },
    brief: [
      { speaker: "narrator", text: "في المختبر، يفحص أغاسا الأدلة على الحاسوب." },
      { speaker: "conan", text: "أحضرت الصورة! البصمة تكاد لا تُرى." },
      { speaker: "prof", text: "اعرضها على الشاشة لنكشف سرّها!" },
    ],
    npcs: [
      { kind: "prof", pos: [3.4, -3.4], rot: -0.5 },
    ],
    steps: [
      {
        id: "m2-talk",
        type: "talk",
        npc: "prof",
        label: "تحدّث مع أغاسا",
        dialogue: {
          lines: [
            { speaker: "prof", text: "أداة الفحص شبكة أرقام نحرّكها فوق الصورة." },
            { speaker: "prof", text: "التغبيش يطمس الصورة، والتوضيح يُبرز التفاصيل، وكاشف الحواف يُظهر حدود الأشياء." },
            { speaker: "prof", text: "نحتاج إلى إظهار حدود البصمة!" },
          ],
          question: {
            text: "أي أداة تكشف حدود الصورة؟",
            options: [
              { text: "كاشف الحواف (Sobel)", ok: true, reply: "أحسنت! إنه يكشف اختلاف النقاط المتجاورة." },
              { text: "أداة التغبيش", ok: false, reply: "هذه الأداة تجعل الصورة أكثر ضبابية." },
              { text: "أداة التوضيح", ok: false, reply: "هذه الأداة توضّح التفاصيل ولا تكشف الحواف." },
            ],
          },
        },
      },
      {
        id: "m2-clue-drive",
        type: "clue",
        pos: [7.4, 2.2],
        label: "خذ قرص النسخة",
        clue: {
          id: "c-drive",
          name: "قرص النسخة الاحتياطية",
          text: "توقفت الشاشة. يحتوي القرص على نسخة من البصمات.",
        },
      },
      {
        id: "m2-clue-print",
        type: "clue",
        pos: [-4.4, 0.8],
        label: "افحص البصمة",
        clue: {
          id: "c-print",
          name: "بصمة ضبابية",
          text: "وُجدت قرب النافذة. نحتاج إلى أداة تكشف حدودها.",
          image: "/assets/images/evidence/fingerprint-original.jpg",
        },
      },
      {
        id: "m2-puzzle",
        type: "puzzle",
        pos: [0.2, -0.6],
        label: "اضبط جهاز الفحص",
        puzzle: {
          type: "filterSum",
          title: "شغّل كاشف الحواف",
          prompt: "اختر الأداة ثم احسب مجموع عمليات الضرب التسع.",
          image: "/assets/images/evidence/fingerprint-original.jpg",
          filters: [
            { id: "blur", label: "التغبيش (Blur)", desc: "يجعل الصورة ضبابية" },
            { id: "sharpen", label: "التوضيح (Sharpen)", desc: "يُبرز التفاصيل" },
            { id: "sobel", label: "كاشف الحواف (Sobel)", desc: "يُظهر حدود الأشياء" },
          ],
          matrix: [
            [10, 20, 30],
            [20, 40, 60],
            [30, 60, 90],
          ],
          kernel: [
            [1, 0, -1],
            [2, 0, -2],
            [1, 0, -1],
          ],
          hint: "العمود الأوسط مضروب في صفر؛ ركّز على العمودين الآخرين.",
        },
      },
    ],
    outro: [
      { speaker: "prof", text: "المجموع = −١٦٠. ظهرت البصمة بوضوح!" },
      { speaker: "kogoro", text: "غريب! البصمة على الجهة الخارجية للنافذة." },
    ],
  },
  {
    id: 3,
    title: "سرقة البيضة الذهبية",
    visualAssets: [
      { src: "/assets/images/evidence/egg-original.jpg", label: "صورة الأرشيف — البيضة الأصلية", alt: "البيضة الأصلية في صندوقها" },
      { src: "/assets/images/evidence/egg-museum.jpg", label: "البيضة المعروضة في المتحف", alt: "البيضة المعروضة" },
    ],
    chapter: "الفصل ٣",
    location: "museum",
    goal: "قارن الصورتين واكشف النسخة المقلّدة.",
    reward: 350,
    accent: "#e0b070",
    cast: {
      name: "أمين المتحف بومون",
      role: "صاحب القطعة المسروقة",
      photo:
        "/assets/images/evidence/egg-museum.jpg",
      text: "أكد أن البيضة أصلية، لكن دون شهادة!",
    },
    brief: [
      { speaker: "narrator", text: "في المتحف، تبدو البيضة المعروضة مختلفة عن الأصل." },
      { speaker: "kogoro", text: "لدينا صورة قديمة. لنقارن حدود البيضتين!" },
    ],
    npcs: [{ kind: "kogoro", pos: [-4, -2.6], rot: 0.8 }],
    steps: [
      {
        id: "m3-talk",
        type: "talk",
        npc: "kogoro",
        label: "تحدّث مع كوغورو",
        dialogue: {
          lines: [
            { speaker: "kogoro", text: "صورتان: الأصلية والقطعة المعروضة اليوم." },
            { speaker: "conan", text: "سنُظهر حدود الصورتين، وستظهر الاختلافات!" },
          ],
        },
      },
      {
        id: "m3-clue-archive",
        type: "clue",
        pos: [3.6, -1.4],
        label: "افتح الأرشيف",
        clue: {
          id: "c-egg",
          name: "ملف «البيضة الذهبية»",
          text: "الصورة الأصلية من عام ١٩٠٢. أما المعروضة فوصلت بلا شهادة.",
        },
      },
      {
        id: "m3-puzzle",
        type: "puzzle",
        pos: [0, -1.2],
        label: "قارن الصورتين",
        puzzle: {
          type: "imageCompare",
          title: "مختبر الصور",
          prompt: "اكشف حدود الصورتين ثم قارنهما.",
          a: "/assets/images/evidence/egg-original.jpg",
          b: "/assets/images/evidence/egg-museum.jpg",
          question: "ماذا تكشف مقارنة الحدود؟",
          options: [
            { text: "البيضة المعروضة نسخة مقلّدة", ok: true, reply: "الحدود مختلفة! لقد استُبدلت البيضة الأصلية." },
            { text: "البيضتان متطابقتان", ok: false, reply: "انظر إلى المناطق الحمراء؛ الصورتان غير متطابقتين." },
          ],
        },
      },
    ],
    outro: [
      { speaker: "kogoro", text: "المقلّدة في العرض، والأصلية اختفت!" },
      { speaker: "conan", text: "ترك بطاقة عليها نظّارة أحادية... كايتو كيد!" },
    ],
  },
  {
    id: 4,
    title: "مطاردة في المدينة",
    visualAssets: [
      { src: "/assets/images/evidence/city-aerial.webp", label: "خريطة الحي الشمالي", alt: "منظر علوي للشوارع والمباني" },
      { src: "/assets/images/evidence/criminal-black.png", label: "صورة من كاميرا الشارع", alt: "ظل المشتبه به" },
    ],
    chapter: "الفصل ٤",
    location: "city",
    goal: "ابحث عن كايتو كيد ثم طارده في الشوارع.",
    reward: 450,
    hunt: { waypoints: [[-9, -6], [8, -6], [10, 6], [-2, 1], [-10, 8]], escapes: 3 },
    accent: "#8fa8e8",
    cast: {
      name: "الرجل الغامض",
      role: "مشتبه به مجهول",
      photo:
        "/assets/images/evidence/criminal-black.png",
      text: "رصدته كاميرا الشارع قبل السرقة بدقيقتين.",
    },
    brief: [
      { speaker: "narrator", text: "الحي الشمالي، الساعة ٢:١٠. الشوارع هادئة." },
      { speaker: "kogoro", text: "المشتبه به قريب! استخدم كشاف الشرطة." },
    ],
    npcs: [{ kind: "kogoro", pos: [0, 4.6], rot: 0 }],
    steps: [
      {
        id: "m4-talk",
        type: "talk",
        npc: "kogoro",
        label: "استمع إلى التعليمات",
        dialogue: {
          lines: [
            { speaker: "kogoro", text: "شوهد ظلّ بين مبنيين، لكن مكانه غير معروف." },
            { speaker: "kogoro", text: "حرّك الكشاف في الشارع. عندما تراه، سنمسك به!" },
          ],
          question: {
            text: "كيف تحرّك الكشاف؟",
            options: [
              { text: "بالفأرة أو أسهم لوحة المفاتيح", ok: true, reply: "صحيح! امسح الشوارع بالضوء." },
              { text: "بالضغط على زر الإدخال", ok: false, reply: "زر الإدخال للتفاعل فقط. الكشاف يتبع الفأرة." },
            ],
          },
        },
      },
      {
        id: "m4-clue-map",
        type: "clue",
        pos: [-5.6, 2.2],
        label: "افحص الخريطة",
        clue: {
          id: "c-map",
          name: "خريطة المنطقة ٤",
          text: "ثلاثة أزقة ومستودع وسطحان. شوهد قرب المداخن.",
        },
      },
      {
        id: "m4-puzzle",
        type: "puzzle",
        pos: [5, 2.2],
        label: "شغّل الكشاف",
        puzzle: { type: "search", title: "كشاف الشرطة", prompt: "حرّك الضوء حتى تجد المشتبه به." },
      },
      {
        id: "m4-hunt",
        type: "puzzle",
        pos: [1.5, 7.5],
        label: "لاحق كايتو كيد",
        puzzle: { type: "hunt", title: "مطاردة في المدينة", prompt: "ظهر كايتو كيد! اتبعه في الشوارع." },
      },
    ],
    outro: [
      { speaker: "kogoro", text: "رأيناه! هرب فوق الأسطح وأسقط شيئًا." },
      { speaker: "conan", text: "هذه صورة من كاميرا المراقبة. سيارته ظاهرة فيها!" },
    ],
  },
  {
    id: 5,
    title: "سرّ لوحة السيارة",
    visualAssets: [
      { src: "/assets/images/evidence/car-chase.webp", label: "صورة السيارة الهاربة", alt: "سيارة داكنة تطاردها الشرطة" },
      { src: "/assets/images/evidence/criminal-black.png", label: "صورة المشتبه به", alt: "ظل المشتبه به" },
    ],
    chapter: "الفصل ٥",
    location: "house",
    goal: "اقرأ رقم اللوحة واكتشف صاحب السيارة.",
    reward: 500,
    accent: "#d9736b",
    cast: {
      name: "شويتشي أكاي",
      role: "المشتبه به الرئيسي",
      photo:
        "/assets/images/evidence/criminal-black.png",
      text: "الملف ٠٥٢: مشتبه به في سرقة التحف.",
    },
    brief: [
      { speaker: "narrator", text: "منزل المشتبه به فارغ، لكن هناك صورة على الطاولة." },
      { speaker: "kogoro", text: "رقم اللوحة غير واضح. حسّن الصورة!" },
    ],
    npcs: [{ kind: "kogoro", pos: [3.6, -2.4], rot: -0.7 }],
    steps: [
      {
        id: "m5-talk",
        type: "talk",
        npc: "kogoro",
        label: "راجع الأدلة",
        dialogue: {
          lines: [
            { speaker: "kogoro", text: "هرب اللص بالسيارة، لكن الصورة مشوشة." },
            { speaker: "conan", text: "أزل الضبابية واقرأ الرقم، ثم ابحث عنه." },
          ],
        },
      },
      {
        id: "m5-clue-car",
        type: "clue",
        pos: [-3.4, -1.8],
        label: "افحص الصورة",
        clue: {
          id: "c-car",
          name: "صورة المراقبة",
          text: "سيارة داكنة تهرب من الحي. رقم اللوحة غير واضح.",
          image:
            "/assets/images/evidence/car-chase.webp",
        },
      },
      {
        id: "m5-puzzle",
        type: "puzzle",
        pos: [0.4, 1.4],
        label: "افحص اللوحة",
        puzzle: {
          type: "plate",
          title: "تحديد السيارة",
          prompt: "وضّح الصورة، اقرأ الرقم، ثم اكتبه للبحث.",
          image:
            "/assets/images/evidence/car-chase.webp",
          plate: "DZ-2026-51",
          hint: "صيغة اللوحة: حرفان، ثم أربعة أرقام، ثم رقمان.",
        },
      },
    ],
    outro: [
      { speaker: "kogoro", text: "اللوحة DZ-2026-51! السيارة مسجّلة باسم مشتبه به." },
      { speaker: "conan", text: "شويتشي أكاي، ملفه رقم ٠٥٢. انتهت القضية يا محقق!" },
    ],
  }
];

export function missionById(id) {
  return MISSIONS.find((m) => m.id === Number(id)) || MISSIONS[0];
}

// Une ancienne sauvegarde ou une mission en cours de modification ne doit jamais
// faire planter le menu ou l’interface si sa clé de décor est inconnue.
export function locationById(id) {
  return LOCATIONS[id] || { name: "مكان التحقيق", mood: "التحقيق مستمر" };
}

export function productsOf(matrix, kernel) {
  return matrix.flatMap((row, r) => row.map((value, c) => value * kernel[r][c]));
}

export function sumOf(list) {
  return list.reduce((total, value) => total + value, 0);
}

export function solutionOf(puzzle) {
  if (!puzzle?.matrix) return { products: [], sum: 0 };
  const products = productsOf(puzzle.matrix, puzzle.kernel);
  return { products, sum: sumOf(products) };
}