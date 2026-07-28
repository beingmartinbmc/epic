// Single source of truth for every sacred text the app knows about.
//
// Before this file, each scripture's label, glyph, theme, blurb, placeholder,
// citation format and reference URL were hand-copied across eight components,
// hooks and prompt templates. Adding a tradition took ten edits, and Header
// only ever covered six of thirteen — so choosing the Talmud rendered an Om
// symbol over "Divine Wisdom". One row here now feeds all of them.
//
// Field guide:
//   id         value used in the <select>, the API payload and stored records
//   label      display name, including any leading article
//   glyph      emoji used in the <select> and conversation cards
//   icon       FontAwesome class or unicode glyph for headings
//   theme      drives `theme-*` on <body> and the background/particle visuals
//   title      heading shown above the response and in the app header
//   blurb      one-line description under the <select>
//   prompt     placeholder copy for Seek Guidance mode
//   unit       "verse" | "passage" | "chapter" — builds the Understand placeholder
//   examples   ready-made references, used as one-tap chips in Understand mode
//   citation   SOURCE format the model must follow
//   url        REFERENCE_URL pattern(s) the model may use — no other domains
//   focus      one-line breadth hint so responses do not collapse onto famous verses
//   closing    fallback summary when the model returns none
//   subject    optional override for mid-sentence use; derived otherwise

export const SCRIPTURES = [
  {
    id: 'BHAGAVAD_GITA',
    label: 'Bhagavad Gita',
    glyph: '🕉️',
    icon: 'fas fa-om',
    theme: 'hindu',
    title: 'Hindu Wisdom',
    blurb:
      'The sacred Hindu scripture containing the teachings of Lord Krishna to Arjuna on the battlefield of Kurukshetra.',
    prompt: 'Share your thoughts, struggles, or questions for guidance from the Bhagavad Gita...',
    unit: 'verse',
    examples: ['Bhagavad Gita 2:47', 'Bhagavad Gita 4:7', 'Bhagavad Gita 18:66'],
    citation: 'Bhagavad Gita Adhya {chapter}, Shlok {verse}',
    url: 'https://bhagavadgita.io/chapter/{chapter}/verse/{verse}',
    focus:
      'Spread across all 18 chapters and the four yogas — karma, bhakti, jnana, raja. Avoid the overused 2:47-48, 3:35, 4:7-8, 9:27 and 18:66.',
    closing:
      'These teachings from the Bhagavad Gita offer timeless spiritual guidance. May the wisdom of Krishna inspire clarity, strength, and inner peace as you move forward.'
  },
  {
    id: 'VEDAS',
    label: 'The Vedas',
    glyph: '📜',
    icon: 'fas fa-om',
    theme: 'hindu',
    title: 'Vedic Wisdom',
    blurb: 'The oldest sacred texts of Hinduism, containing hymns, philosophy, and spiritual knowledge.',
    prompt: "Seek wisdom from the ancient Vedas. What's on your mind?",
    unit: 'verse',
    examples: ['Rig Veda 10:129', 'Rig Veda 1:1', 'Yajur Veda 36:17'],
    citation: '{Veda name} Mandala {number}, Sukta {number}',
    url:
      'Rig Veda https://www.sacred-texts.com/hin/rigveda/rv{book}{hymn}.htm (e.g. rv10085.htm); ' +
      'Yajur Veda https://www.sacred-texts.com/hin/yv/yv{kanda}.htm (kanda 2-digit, 01-07); ' +
      'Sama Veda https://www.sacred-texts.com/hin/sv.htm; ' +
      'Atharva Veda https://www.sacred-texts.com/hin/av/avbook{book}.htm (book 2-digit, 01-20)',
    focus:
      'Draw from all four Vedas — Rig, Yajur, Sama, Atharva — and varied Mandalas. Avoid leaning on the Nasadiya Sukta.',
    closing:
      'The Vedas offer ancient wisdom and spiritual insight. May these sacred verses illuminate your path and bring you peace, clarity, and strength.'
  },
  {
    id: 'UPANISHADS',
    label: 'The Upanishads',
    glyph: '🧘',
    icon: 'fas fa-om',
    theme: 'hindu',
    title: 'Hindu Wisdom',
    blurb:
      'Ancient Hindu philosophical texts that explore the nature of reality, consciousness, and spiritual knowledge.',
    prompt: 'Explore consciousness and spiritual knowledge through the Upanishads...',
    unit: 'verse',
    examples: ['Isha Upanishad 1', 'Chandogya Upanishad 6:8:7', 'Katha Upanishad 1:2:20'],
    citation: '{Upanishad name} Chapter {chapter}, Section {section}, Verse {verse}',
    url:
      'https://www.wisdomlib.org/hinduism/book/{name}-upanishad-english ' +
      '(name lowercase, e.g. chandogya, kena, katha, isha, mundaka, mandukya, prashna, taittiriya, aitareya, brihadaranyaka)',
    focus:
      'Draw from the principal Upanishads — Brihadaranyaka, Chandogya, Taittiriya, Aitareya, Kena, Katha, Isha, Mundaka, Mandukya, Prashna.',
    closing:
      'The Upanishads offer deep insights into consciousness and spiritual reality. May these teachings illuminate your path toward self-realization and inner peace.'
  },
  {
    id: 'QURAN',
    label: 'Holy Quran',
    glyph: '☪️',
    icon: 'fas fa-star-and-crescent',
    theme: 'islamic',
    title: 'Islamic Wisdom',
    blurb: 'The holy book of Islam, containing the revelations of Allah to Prophet Muhammad (PBUH).',
    prompt: 'Reflect on your journey and seek guidance from the Holy Quran...',
    unit: 'verse',
    examples: ['Quran 2:255', 'Quran 1:1-7', 'Quran 94:5-6'],
    citation: 'Quran Surah {surah}, Ayah {ayah}',
    url: 'https://quran.com/{surah}/{ayah}',
    focus:
      'Spread across Meccan and Medinan surahs and across themes — faith, patience, justice, knowledge. Avoid the overused 2:255, 1:1-7 and 94:5-6.',
    closing:
      'The sacred verses of the Quran provide strength and direction. May this divine guidance bring comfort to your heart and help you navigate life with faith and patience.'
  },
  {
    id: 'BIBLE',
    label: 'Holy Bible',
    glyph: '✝️',
    icon: 'fas fa-cross',
    theme: 'christian',
    title: 'Christian Wisdom',
    blurb:
      'The sacred text of Christianity, containing the Old and New Testaments with teachings of Jesus Christ.',
    prompt: 'Share your heart and find comfort in the teachings of the Holy Bible...',
    unit: 'verse',
    examples: ['John 3:16', 'Psalm 23:1', 'Matthew 5:9'],
    citation: '{Book} Chapter {chapter}, Verse {verse} — use standard book names such as Genesis, Psalms, Matthew',
    url: 'https://www.biblegateway.com/passage/?search={book}+{chapter}%3A{verse}',
    focus:
      'Spread across Old and New Testament — law, wisdom, prophets, gospels, epistles. Avoid the overused John 3:16, Psalm 23:1, Matthew 6:33 and Romans 8:28.',
    closing:
      "The Bible's wisdom reminds us of divine purpose and unconditional love. May you find renewed strength and peace through these holy teachings."
  },
  {
    id: 'TALMUD',
    label: 'The Talmud',
    glyph: '✡️',
    icon: '✡️',
    theme: 'jewish',
    title: 'Jewish Wisdom',
    blurb:
      'The central text of Rabbinic Judaism, containing discussions, debates, and interpretations of Jewish law and ethics.',
    prompt: 'Seek wisdom and ethical guidance from the Talmud...',
    unit: 'passage',
    examples: ['Pirkei Avot 1:14', 'Sanhedrin 37a', 'Shabbat 31a'],
    citation: 'Talmud Tractate {name}, Chapter {chapter}',
    url: 'https://www.sefaria.org/Talmud',
    focus:
      'Spread across the orders — Moed, Nashim, Nezikin, Kodashim, Tahorot. Avoid leaning on Berakhot, Shabbat and Sanhedrin.',
    closing:
      'The Talmud offers rich wisdom for ethical living and community building. May these teachings guide you toward justice, learning, and meaningful relationships.'
  },
  {
    id: 'GURU_GRANTH_SAHIB',
    label: 'Guru Granth Sahib',
    glyph: '☬',
    icon: '☬',
    theme: 'sikh',
    title: 'Sikh Wisdom',
    blurb: 'The central religious scripture of Sikhism, containing the teachings of the Sikh Gurus.',
    prompt: 'Connect with the wisdom of the Guru Granth Sahib. What guidance do you seek?',
    unit: 'passage',
    examples: ['Guru Granth Sahib Ang 1', 'Guru Granth Sahib Ang 8', 'Guru Granth Sahib Ang 1429'],
    citation: 'Guru Granth Sahib Ang {ang}',
    url: 'https://www.searchgurbani.com/guru-granth-sahib/ang/{ang}',
    focus:
      'Spread across the full 1430 Angs and different Ragas. Avoid leaning on the opening Angs of Japji Sahib (1-8).',
    closing:
      'The Guru Granth Sahib teaches us to live with devotion, humility, and peace. May these divine words bring harmony and clarity to your path.'
  },
  {
    id: 'TRIPITAKA',
    label: 'The Tripitaka',
    glyph: '☸️',
    icon: 'fas fa-dharmachakra',
    theme: 'buddhist',
    title: 'Buddhist Wisdom',
    blurb: 'The sacred texts of Buddhism, containing the teachings of Gautama Buddha and his disciples.',
    prompt: 'Meditate on your questions and seek enlightenment from the Tripitaka...',
    unit: 'passage',
    examples: ['Dhammapada 1:1', 'Samyutta Nikaya 56:11', 'Majjhima Nikaya 10'],
    citation: 'Tripitaka Sutta {number}, Verse {verse}',
    url: 'https://www.dhammatalks.org/suttas/',
    focus:
      'Draw from the Sutta, Vinaya and Abhidhamma Pitakas and varied Nikayas — Digha, Majjhima, Samyutta, Anguttara, Khuddaka.',
    closing:
      'The Tripitaka offers profound Buddhist wisdom and mindfulness teachings. May these sacred words bring you inner peace, clarity, and spiritual awakening.'
  },
  {
    id: 'DHAMMAPADA',
    label: 'The Dhammapada',
    glyph: '🌸',
    icon: 'fas fa-dharmachakra',
    theme: 'buddhist',
    title: 'Buddhist Wisdom',
    blurb:
      "A collection of verses from the Buddhist canon, containing the essence of Buddha's teachings on wisdom and ethical living.",
    prompt: 'Meditate on your questions and seek wisdom from the Dhammapada...',
    unit: 'verse',
    examples: ['Dhammapada 1:1', 'Dhammapada 5:60', 'Dhammapada 14:183'],
    citation: 'Dhammapada Chapter {chapter}, Verse {verse}',
    url:
      'https://www.accesstoinsight.org/tipitaka/kn/dhp/dhp.{XX}.budd.html ' +
      '(XX = 2-digit zero-padded chapter, e.g. 01, 10, 26)',
    focus: 'Spread across all 26 chapters. Avoid leaning on chapters 1-3.',
    closing:
      'The Dhammapada offers profound Buddhist wisdom for mindful living. May these teachings bring you clarity, peace, and spiritual awakening.'
  },
  {
    id: 'TAO_TE_CHING',
    label: 'Tao Te Ching',
    glyph: '☯️',
    icon: '☯️',
    theme: 'taoist',
    title: 'Taoist Wisdom',
    blurb:
      'The fundamental text of Taoism, containing the teachings of Lao Tzu on harmony, balance, and natural living.',
    prompt: 'Seek harmony and balance through the wisdom of the Tao Te Ching...',
    unit: 'chapter',
    examples: ['Tao Te Ching 1', 'Tao Te Ching 8', 'Tao Te Ching 81'],
    citation: 'Tao Te Ching Chapter {chapter}',
    url: 'https://ctext.org/dao-de-jing',
    focus: 'Spread across all 81 chapters — wu-wei, simplicity, leadership, balance. Avoid leaning on chapters 1-3.',
    closing:
      'The Tao Te Ching offers timeless wisdom about harmony and natural living. May these teachings guide you toward balance, peace, and effortless action.'
  },
  {
    id: 'ANALECTS_OF_CONFUCIUS',
    label: 'Analects of Confucius',
    glyph: '📚',
    icon: '📚',
    theme: 'confucian',
    title: 'Confucian Wisdom',
    blurb:
      'The collection of sayings and ideas attributed to Confucius, focusing on ethics, education, and social harmony.',
    prompt: 'Find ethical guidance and wisdom from the Analects of Confucius...',
    unit: 'passage',
    examples: ['Analects 1:1', 'Analects 2:4', 'Analects 15:24'],
    citation: 'Analects of Confucius Book {book}, Chapter {chapter}',
    url: 'https://ctext.org/analects',
    focus:
      'Spread across all 20 books and cover ren, li, xiao and junzi. Avoid leaning on books 1, 2 and 4.',
    closing:
      'The Analects of Confucius provide practical wisdom for ethical living and personal development. May these teachings inspire you to cultivate virtue and wisdom.'
  },
  {
    id: 'AVESTA',
    label: 'The Avesta',
    glyph: '🔥',
    icon: '🔥',
    theme: 'zoroastrian',
    title: 'Zoroastrian Wisdom',
    blurb:
      'The sacred texts of Zoroastrianism, containing the teachings of Zarathustra on truth, goodness, and ethical living.',
    prompt: 'Find truth and goodness through the teachings of the Avesta...',
    unit: 'verse',
    examples: ['Yasna 30:2', 'Yasna 28:1', 'Yasht 17:14'],
    citation: '{Text name} {chapter}, Verse {verse} — e.g. Yasna 30, Verse 2',
    url: 'https://www.sacred-texts.com/zor/sbe31/index.htm',
    focus:
      'Draw from Yasna, Visperad, Vendidad, Yashts and Khordeh Avesta, covering Asha and Vohu Manah. Avoid leaning on Yasna 30 and 44.',
    closing:
      'The Avesta offers ancient wisdom about truth, goodness, and environmental stewardship. May these teachings inspire you to live with integrity and care for creation.'
  },
  {
    id: 'ALL',
    label: 'All Sacred Texts',
    subject: 'ancient texts',
    glyph: '🌟',
    icon: '🌟',
    theme: 'universal',
    title: 'Divine Wisdom',
    blurb: 'Wisdom from all major spiritual traditions and sacred texts.',
    prompt: "Tell me about your feelings, struggles, or what's on your mind for divine guidance...",
    unit: 'verse',
    examples: ['Bhagavad Gita 2:47', 'John 3:16', 'Quran 2:255'],
    citation: 'the proper reference format for whichever tradition the passage comes from',
    url: 'the reference URL pattern belonging to that passage\u2019s own tradition',
    focus:
      'Include at least one passage from each tradition, drawing on different sections within each rather than the most famous verse.',
    closing:
      'These sacred quotes from multiple traditions reflect the universal light of spiritual truth. May this shared wisdom bring you peace, purpose, and divine understanding.'
  }
];

/** Every scripture except the "All Sacred Texts" aggregate. */
export const SINGLE_TEXTS = SCRIPTURES.filter((s) => s.id !== 'ALL');

const BY_ID = new Map(SCRIPTURES.map((s) => [s.id, s]));

/** Falls back to the universal "All Sacred Texts" row for unknown or empty ids. */
export const getScripture = (id) => BY_ID.get(id) || BY_ID.get('ALL');

/** Mid-sentence noun phrase, e.g. "the Bhagavad Gita", "the Vedas". */
export const subjectOf = (scripture) =>
  scripture.subject || scripture.label.replace(/^The /, 'the ').replace(/^(?!the )/, 'the ');

/** Reference-URL table shared by every prompt, generated from the rows above. */
export const urlPatternTable = () =>
  SINGLE_TEXTS.map((s) => `- ${s.label}: ${s.url}`).join('\n');
