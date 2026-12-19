/**
 * AgroDost Universal Multilingual Language Directory
 * Supports all official Indian languages, major dialects, and global languages.
 */

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
  region: string;
  speechCode: string; // BCP-47 speech recognition / synthesis code
  sampleGreeting: string;
  samplePrompts: string[];
}

export const ALL_SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  // Major Indian Languages
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    region: 'India (National)',
    speechCode: 'hi-IN',
    sampleGreeting: 'नमस्ते किसान मित्र! मैं एग्रोदोस्त AI हूँ। आज आपकी खेती में क्या सहायता करूँ?',
    samplePrompts: [
      'गेहूं की बुवाई के लिए डीएपी और यूरिया की सही मात्रा क्या है?',
      'कपास में गुलाबी सुंडी (Bollworm) का जैविक नियंत्रण कैसे करें?',
      'टमाटर में अगेती झुलसा (Early Blight) रोग के लक्षण और दवा?',
      'पीएम किसान सम्मान निधि 2026 की पात्रता और लाभ?',
    ],
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    region: 'Global / India',
    speechCode: 'en-IN',
    sampleGreeting: 'Hello Farmer Friend! I am AgroDost AI. How can I assist your farm today?',
    samplePrompts: [
      'What is the recommended fertilizer schedule for Wheat?',
      'How to control Pink Bollworm in Bt Cotton organically?',
      'Symptoms and chemical cure for Tomato Early Blight?',
      'What are the latest PM-Kisan and PMFBY crop scheme rules?',
    ],
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    region: 'Maharashtra',
    speechCode: 'mr-IN',
    sampleGreeting: 'नमस्कार शेतकरी बंधू! मी ॲग्रोदोस्त AI आहे. आज तुमच्या शेतीसाठी काय मदत करू?',
    samplePrompts: [
      'गहू पिकासाठी खतांचे योग्य व्यवस्थापन आणि युरिया प्रमाण काय?',
      'कांद्यावरील करपा आणि जांभळा डाग रोगावर उपाय सांगा?',
      'सोयाबीन काढणीनंतर रब्बीसाठी कोणती पिके फायदेशीर ठरतील?',
      'ठिबक सिंचन योजना अनुदान आणि महाडीबीटी अर्ज प्रक्रिया?',
    ],
  },
  {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    region: 'Punjab, Haryana',
    speechCode: 'pa-IN',
    sampleGreeting: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਕਿਸਾਨ ਵੀਰੋ! ਮੈਂ ਐਗਰੋਦੋਸਤ AI ਹਾਂ। ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
    samplePrompts: [
      'ਕਣਕ ਦੀ ਬਿਜਾਈ ਲਈ ਡੀਏਪੀ ਅਤੇ ਯੂਰੀਆ ਦੀ ਸਹੀ ਮਾਤਰਾ ਕਿੰਨੀ ਹੈ?',
      'ਪੀਲੀ ਕੁੰਗੀ (Yellow Rust) ਦੇ ਲੱਛਣ ਅਤੇ ਰੋਕਥਾਮ ਦਾ ਤਰੀਕਾ?',
      'ਝੋਨੇ ਦੀ ਪਰਾਲੀ ਪ੍ਰਬੰਧਨ ਲਈ ਸੁਪਰ ਸੀਡਰ ਸਬਸਿਡੀ ਬਾਰੇ ਦੱਸੋ?',
      'ਨਰਮੇ ਵਿੱਚ ਚਿੱਟੀ ਮੱਖੀ ਦੇ ਹਮਲੇ ਤੋਂ ਬਚਾਅ ਕਿਵੇਂ ਕਰੀਏ?',
    ],
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    region: 'Andhra Pradesh, Telangana',
    speechCode: 'te-IN',
    sampleGreeting: 'నమస్కారం రైతు మిత్రమా! నేను ఆగ్రోదోస్త్ AI ని. ఈరోజు మీ వ్యవసాయానికి ఎలా సహాయపడగలను?',
    samplePrompts: [
      'వరి పంటలో అగ్గి తెగులు నివారణకు సరైన మందులు ఏమిటి?',
      'పత్తిలో గులాబీ రంగు పురుగు నివారణకు సేంద్రీయ పద్ధతులు?',
      'మిర్చి పంటలో తామర పురుగుల ఉధృతికి నివారణ చర్యలు?',
      'రైతు భరోసా మరియు పీఎం కిసాన్ తాజా మార్గదర్శకాలు?',
    ],
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    region: 'Tamil Nadu, Puducherry',
    speechCode: 'ta-IN',
    sampleGreeting: 'வணக்கம் விவசாய தோழரே! நான் அக்ரோதோஸ்த் AI. உங்கள் விவசாயத்திற்கு நான் எவ்வாறு உதவ முடியும்?',
    samplePrompts: [
      'நெல் பயிரில் குலை நோய் தாக்கத்தை கட்டுப்படுத்துவது எப்படி?',
      'கரும்பு சாகுபடியில் சொட்டு நீர் பாசன உர மேலாண்மை?',
      'தென்னை மரங்களில் காண்டாமிருக வண்டு தாக்குதல் தீர்வு?',
      'தமிழக அரசு வேளாண் மின் இணைப்பு மற்றும் உழவர் நல திட்டங்கள்?',
    ],
  },
  {
    code: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    region: 'Gujarat',
    speechCode: 'gu-IN',
    sampleGreeting: 'નમસ્તે ખેડૂત મિત્ર! હું એગ્રોદોસ્ત AI છું. આજે તમારી ખેતી માટે શું મદદ કરી શકું?',
    samplePrompts: [
      'કપાસમાં ગુલાબી ઈયળના નિયંત્રણ માટે ફેરોમોન ટ્રેપ અને દવા?',
      'મગફળીમાં સફેદ ફૂગ (ટિક્કા રોગ) માટે અસરકારક ઉપાય?',
      'જીરું અને વરિયાળી પાકમાં સુકારા રોગનું નિયંત્રણ?',
      'પ્રધાનમંત્રી કિસાન સન્માન નિધિ અને આઈ-ખેડૂત પોર્ટલ યોજનાઓ?',
    ],
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    region: 'West Bengal, Tripura, Bangladesh',
    speechCode: 'bn-IN',
    sampleGreeting: 'নমস্কার কৃষক বন্ধু! আমি এগ্রোদোস্ত AI। আজ আপনার চাষবাসের জন্য কী সাহায্য করতে পারি?',
    samplePrompts: [
      'বোরো ধানের জন্য সুষম সার ও ইউরিয়া প্রয়োগের সঠিক সময়?',
      'আলু চাষে নাবি ধসা (Late Blight) রোগের লক্ষণ ও প্রতিকার?',
      'সরিষা ফসলে জাব পোকা দমনের জন্য কোন কীটনাশক ব্যবহার করব?',
      'কৃষক বন্ধু প্রকল্প ও পিএম কিষান অনুদানের নিয়মাবলী?',
    ],
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    region: 'Karnataka',
    speechCode: 'kn-IN',
    sampleGreeting: 'ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರರೇ! ನಾನು ಅಗ್ರೋದೋಸ್ತ್ AI. ಇಂದು ನಿಮ್ಮ ಕೃಷಿಗೆ ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    samplePrompts: [
      'ಭತ್ತದ ಬೆಳೆಯಲ್ಲಿ ಬೆಂಕಿ ರೋಗ ನಿಯಂತ್ರಣಕ್ಕೆ ಪರಿಹಾರವೇನು?',
      'ಅಡಿಕೆ ತೋಟದಲ್ಲಿ ಕೊಳೆ ರೋಗ ಮತ್ತು ಹಿಂಗಾರ ಒಣಗುವಿಕೆ ತಡೆಗಟ್ಟುವುದು ಹೇಗೆ?',
      'ಮೆಕ್ಕೆಜೋಳದಲ್ಲಿ ಲದ್ದಿ ಹುಳು (FAW) ನಿಯಂತ್ರಣದ ಕ್ರಮಗಳು?',
      'ರೈತ ಸಿರಿ ಯೋಜನೆ ಮತ್ತು ಕೃಷಿ ಭಾಗ್ಯ ಸೌಲಭ್ಯಗಳ ಮಾಹಿತಿ?',
    ],
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    region: 'Kerala',
    speechCode: 'ml-IN',
    sampleGreeting: 'നമസ്കാരം കർഷക സുഹൃത്തേ! ഞാൻ അഗ്രോദോസ്ത് AI ആണ്. ഇന്ന് ഞാൻ എങ്ങനെ സഹായിക്കണം?',
    samplePrompts: [
      'നെൽകൃഷിയിലെ കുമിൾ രോഗങ്ങൾ തടയാൻ എന്തു ചെയ്യണം?',
      'കുരുമുളക് ചെടികളിലെ ദ്രുതവാട്ടം തടയാൻ ട്രൈക്കോഡെർമ പ്രയോഗം?',
      'റബ്ബർ മരങ്ങളിലെ ഇലകൊഴിച്ചിൽ രോഗത്തിനുള്ള മരുന്ന്?',
      'സുഭിക്ഷ കേരളം പദ്ധതിയിലെ സബ്‌സിഡികൾ എന്തൊക്കെയാണ്?',
    ],
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    region: 'India / Pakistan',
    speechCode: 'ur-IN',
    sampleGreeting: 'السلام علیکم کسان بھائی! میں ایگرو دوست AI ہوں۔ آج آپ کی زراعت میں کس طرح مدد کر سکتا ہوں؟',
    samplePrompts: [
      'گندم کی بوائی کے لیے کھاد کا متوازن استعمال کیسے کریں؟',
      'کپاس میں سفید مکھی اور گلابی سنڈی کا موثر تدارک؟',
      'ٹماٹر میں جھلسائو کی بیماری کے اسباب اور علاج؟',
      'حکومتی زرعی اسکیموں اور فصل انشورنس کی تفصیلات؟',
    ],
  },
  {
    code: 'or',
    name: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    region: 'Odisha',
    speechCode: 'or-IN',
    sampleGreeting: 'ନମସ୍କାର ଚାଷୀ ଭାଇ! ମୁଁ ଆଗ୍ରୋଦୋସ୍ତ AI। ଆଜି ଆପଣଙ୍କ ଚାଷ କାର୍ଯ୍ୟରେ କିପରି ସାହାଯ୍ୟ କରିବି?',
    samplePrompts: [
      'ଧାନ ଫସଲରେ ବ୍ଲାଷ୍ଟ ରୋଗ ନିୟନ୍ତ୍ରଣ ପାଇଁ କଣ କରିବା ଉଚିତ?',
      'ମାଣ୍ଡିଆ (ମିଲେଟ୍) ଚାଷ ପାଇଁ ଉନ୍ନତ ବିହନ ଏବଂ ସାର ପରିଚାଳନା?',
      'କାଳିଆ ଯୋଜନା ଏବଂ ପିଏମ କିଷାନ ଅନୁଦାନର ଯୋଗ୍ୟତା?',
      'ପନିପରିବା ଫସଲରେ ପୋକ ନିୟନ୍ତ୍ରଣ ପାଇଁ ନିମ୍ବ ତେଲ ବ୍ୟବହାର?',
    ],
  },
  {
    code: 'as',
    name: 'Assamese',
    nativeName: 'অসমীয়া',
    region: 'Assam',
    speechCode: 'as-IN',
    sampleGreeting: 'নমস্কাৰ কৃষক বন্ধু! মই এগ্ৰোডোষ্ট AI। আজি আপোনাৰ খেতিৰ বাবে কি সহায় কৰিব পাৰোঁ?',
    samplePrompts: [
      'শালি ধান খেতিত ব্লাষ্ট ৰোগ প্ৰতিৰোধৰ উপায় কি?',
      'সৰিয়হ খেতিত পোক-পতংগৰ পৰা ৰক্ষা কৰাৰ ব্যৱস্থা?',
      'চাহ খেতিত জৈৱিক সাৰ প্ৰয়োগৰ সঠিক নিয়ম?',
      'অসম কিষাণ ক্ৰেডিট কাৰ্ড আৰু চৰকাৰী অনুদান আঁচনি?',
    ],
  },

  // Regional Dialects of India
  {
    code: 'bho',
    name: 'Bhojpuri',
    nativeName: 'भोजपुरी',
    region: 'Bihar, Eastern UP',
    speechCode: 'hi-IN',
    sampleGreeting: 'प्रणाम किसान भाई! हमरा नाम एग्रोदोस्त AI ह। बताईं आज रउआ खेती-बारी में का मदद चाहीं?',
    samplePrompts: [
      'गेहूं के बोआई में डीएपी आ पोटाश कतना डाले के चाहीं?',
      'धान के बालियान में कीड़ा लागल बा, कौना दवाई छिड़कीं?',
      'आलू में पाला आ झुलसा से बचाव के उपाय बताईं?',
      'पीएम किसान के रुपया कब ले आई?',
    ],
  },
  {
    code: 'mai',
    name: 'Maithili',
    nativeName: 'मैथिली',
    region: 'Mithila, Bihar',
    speechCode: 'hi-IN',
    sampleGreeting: 'प्रणाम किसान भाई! हम एग्रोदोस्त AI छी। आहाँक खेती-पथारी में की सहायता कऽ सकी?',
    samplePrompts: [
      'मखाना खेतीक लेल जल प्रबंधन आ उर्वरकक मात्रा की छैक?',
      'गेहूँक बुआई लेल उन्नत प्रभेद आ खादक नियम?',
      'আমक गाछ में मंजर अएलाक बाद कीटनाशक दवाक छिड़काव?',
      'बिहार सरकारक डीजल अनुदान आ कृषि यंत्र योजना?',
    ],
  },
  {
    code: 'mwr',
    name: 'Marwari / Rajasthani',
    nativeName: 'मारवाड़ी / राजस्थानी',
    region: 'Rajasthan',
    speechCode: 'hi-IN',
    sampleGreeting: 'राम राम सा किसान भाया! मैं एग्रोदोस्त AI हूँ। आज थारी खेती बाड़ी में काई मदद करां?',
    samplePrompts: [
      'बाजरा और ग्वार री खेती में कम पाणी में चोखो उत्पादन कियां लेवां?',
      'सरसों में मोयला (माहू) रो इलाज काई है?',
      'जीरा और ईसबगोल में छाछिया (पाउडरी मिल्ड्यू) रोग री रोकथाम?',
      'तारबंदी योजना और फार्म पौंड सब्सिडी रो फॉर्म कियां भरां?',
    ],
  },
  {
    code: 'bgc',
    name: 'Haryanvi',
    nativeName: 'हरियाणवी',
    region: 'Haryana',
    speechCode: 'hi-IN',
    sampleGreeting: 'राम-राम किसान भाई! मैं एग्रोदोस्त AI सूँ। बता आज तेरी खेती-बाड़ी में के मदद करूँ?',
    samplePrompts: [
      'कणक की बिजाई खातर सुपर सीडर अर खाद का सही नाप के सै?',
      'नरमे में गुलाबी सुंडी अर सफेद मक्खी ताईं के स्प्रे करां?',
      'धान की पराली ना जला के खाद किकर बणाई जावै?',
      'मेरी फसल मेरा ब्योरा पोर्टल प रजिस्ट्रेशन कैसे होवै?',
    ],
  },
  {
    code: 'ne',
    name: 'Nepali',
    nativeName: 'नेपाली',
    region: 'Sikkim, Darjeeling, Nepal',
    speechCode: 'ne-NP',
    sampleGreeting: 'नमस्ते किसान मित्र! म एग्रोदोस्त AI हुँ। आज तपाईंको खेतीमा के सहयोग गर्न सक्छु?',
    samplePrompts: [
      'अलैंची (Cardamom) खेतीमा रोग नियन्त्रण कसरी गर्ने?',
      'जैविक मल र कम्पੋष्ट बनाउने सजिलो विधि के हो?',
      'मकै र गहुँ बालीमा मलको मात्रा कति हाल्ने?',
      'सिक्किम जैविक खेती प्रमाणीकरण र अनुदान?',
    ],
  },
  {
    code: 'sa',
    name: 'Sanskrit',
    nativeName: 'संस्कृतम्',
    region: 'Traditional / Vedic Agriculture',
    speechCode: 'hi-IN',
    sampleGreeting: 'नमस्ते कृषकबन्धो! अहम् एग्रोदोस्त AI अस्मि। भवता कृषिकार्ये कथं साहाय्यं करवाणि?',
    samplePrompts: [
      'गोधूमस्य बीजोप्तये सस्यपोषणं किम् भवति?',
      'वृक्षायुर्वेदपद्धत्या कीटबाधानिवारणोपायः कः?',
      'जीवामृतस्य निर्माणविधिः तस्य प्रयोगश्च कः?',
      'प्राकृतिककृषिद्वारा मृत्तिकासंवर्धनं कथं क्रियते?',
    ],
  },

  // Major Global Languages
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    region: 'Latin America, Spain',
    speechCode: 'es-ES',
    sampleGreeting: '¡Hola amigo agricultor! Soy AgroDost AI. ¿Cómo puedo ayudarte hoy con tus cultivos?',
    samplePrompts: [
      '¿Cuál es la dosis recomendada de fertilizante NPK para el trigo?',
      '¿Cómo controlar el tizón temprano en tomates de forma orgánica?',
      '¿Prácticas óptimas para el riego por goteo en verano?',
      '¿Técnicas de manejo integrado de plagas en maíz?',
    ],
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    region: 'France, West Africa, Canada',
    speechCode: 'fr-FR',
    sampleGreeting: 'Bonjour ami agriculteur ! Je suis AgroDost AI. Comment puis-je vous aider pour vos cultures ?',
    samplePrompts: [
      'Quel est le plan de fertilisation recommandé pour le blé ?',
      'Comment traiter le mildiou sur les tomates biologiquement ?',
      'Conseils pour une irrigation économe en eau en période de sécheresse ?',
      'Quelles sont les méthodes de conservation des sols arables ?',
    ],
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    region: 'Middle East, North Africa',
    speechCode: 'ar-SA',
    sampleGreeting: 'مرحباً صديقي المزارع! أنا مساعد AgroDost الذكي. كيف يمكنني مساعدتك في مزرعتك اليوم؟',
    samplePrompts: [
      'ما هي الجرعة الموصى بها من أسمدة اليوريا والفوسفات لمحصول القمح؟',
      'كيفية مكافحة آفات النخيل وسوسة النخيل الحمراء بطرق فعالة؟',
      'أفضل ممارسات الري بالتنقيط في الأراضي الصحراوية والجافة؟',
      'طرق التسميد الحيوي والكمبوست الطبيعي لتحسين خصوبة التربة؟',
    ],
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    region: 'Brazil, Portugal',
    speechCode: 'pt-BR',
    sampleGreeting: 'Olá amigo agricultor! Sou o AgroDost AI. Como posso ajudar com sua lavoura hoje?',
    samplePrompts: [
      'Qual a dosagem recomendada de adubação NPK para a soja?',
      'Como fazer o controle biológico de pragas no milho?',
      'Práticas para recuperação de pastagens degradadas?',
      'Manejo de irrigação por gotejamento em hortaliças?',
    ],
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    region: 'Germany, Austria, Switzerland',
    speechCode: 'de-DE',
    sampleGreeting: 'Hallo Landwirt! Ich bin AgroDost AI. Wie kann ich Ihnen heute bei Ihren Feldern helfen?',
    samplePrompts: [
      'Welcher Düngeplan wird für Winterweizen empfohlen?',
      'Biologische Bekämpfung von Pilzkrankheiten bei Kartoffeln?',
      'Tipps zur Verbesserung des Boden-Humusgehalts?',
      'Effiziente Wassernutzung bei modernen Bewässerungssystemen?',
    ],
  },
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    region: 'Russia, Central Asia',
    speechCode: 'ru-RU',
    sampleGreeting: 'Здравствуйте, фермер! Я AgroDost AI. Чем я могу помочь вам в вашем хозяйстве сегодня?',
    samplePrompts: [
      'Каковы нормы внесения минеральных удобрений под яровую пшеницу?',
      'Как бороться с фитофторозом томатов биологическими методами?',
      'Рекомендации по влагозарядному поливу и капельному орошению?',
      'Защита посевов подсолнечника от сорняков и вредителей?',
    ],
  },
  {
    code: 'sw',
    name: 'Swahili',
    nativeName: 'Kiswahili',
    region: 'East Africa (Kenya, Tanzania)',
    speechCode: 'sw-KE',
    sampleGreeting: 'Habari mkulima mwenzangu! Mimi ni AgroDost AI. Ninawezaje kukusaidia shambani mwako leo?',
    samplePrompts: [
      'Je, ni mbolea gani inafaa kwa kilimo cha mahindi wakati wa kupanda?',
      'Jinsi ya kuzuia viwavi jeshi vamizi (Fall Armyworm) kiasili?',
      'Njia bora za umwagiliaji wa matone wakati wa kiangazi?',
      'Jinsi ya kutengeneza mboji bora ya kuboresha rutuba ya udongo?',
    ],
  },
  {
    code: 'id',
    name: 'Indonesian',
    nativeName: 'Bahasa Indonesia',
    region: 'Indonesia',
    speechCode: 'id-ID',
    sampleGreeting: 'Halo Sahabat Petani! Saya AgroDost AI. Bagaimana saya bisa membantu pertanian Anda hari ini?',
    samplePrompts: [
      'Berapa dosis pupuk NPK dan Urea yang tepat untuk tanaman padi?',
      'Cara mengatasi hama wereng coklat pada tanaman padi secara organik?',
      'Teknik budidaya jagung hibrida dengan hasil panen maksimal?',
      'Manajemen sistem irigasi hemat air pada musim kemarau?',
    ],
  },
  {
    code: 'tr',
    name: 'Turkish',
    nativeName: 'Türkçe',
    region: 'Turkey',
    speechCode: 'tr-TR',
    sampleGreeting: 'Merhaba çiftçi dostum! Ben AgroDost AI. Bugün tarım faaliyetleriniz için nasıl yardımcı olabilirim?',
    samplePrompts: [
      'Buğday ekiminde önerilen taban ve üst gübreleme dozajları nelerdir?',
      'Domateslerde erken yaprak yanıklığına karşı organik mücadele yöntemleri?',
      'Yaz aylarında damla sulama aralıkları ve su tasarrufu teknikleri?',
    ],
  },
  {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    region: 'Italy',
    speechCode: 'it-IT',
    sampleGreeting: 'Ciao amico agricoltore! Sono AgroDost AI. Come posso aiutarti oggi nei tuoi campi?',
    samplePrompts: [
      'Qual è il piano di concimazione consigliato per il grano?',
      'Come prevenire la peronospora e la ruggine nei pomodori?',
      'Gestione ottimale dell’irrigazione a goccia per risparmiare acqua?',
    ],
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    region: 'Japan',
    speechCode: 'ja-JP',
    sampleGreeting: '農家の皆様、こんにちは！AgroDost AIです。本日の農作業でどのようなお手伝いをいたしましょうか？',
    samplePrompts: [
      '水稲栽培における適正な施肥量と追肥のタイミングは？',
      'トマトの斑点細菌病や疫病に対する有機防除対策は？',
      '夏期の点滴灌漑（ドリップ）による水管理のポイント？',
    ],
  },
  {
    code: 'vi',
    name: 'Vietnamese',
    nativeName: 'Tiếng Việt',
    region: 'Vietnam',
    speechCode: 'vi-VN',
    sampleGreeting: 'Xin chào bà con nông dân! Tôi là AgroDost AI. Hôm nay tôi có thể hỗ trợ gì cho đồng ruộng của bạn?',
    samplePrompts: [
      'Liều lượng phân bón NPK và Urea khuyến nghị cho lúa vụ đông xuân?',
      'Cách phòng trừ bệnh đạo ôn và sâu cuốn lá trên lúa hữu cơ?',
      'Kỹ thuật tưới nhỏ giọt tiết kiệm nước trong mùa khô?',
    ],
  },
  {
    code: 'kok',
    name: 'Konkani',
    nativeName: 'कोंकणी',
    region: 'Goa, Coastal Maharashtra & Karnataka',
    speechCode: 'mr-IN',
    sampleGreeting: 'नमस्कार शेतकरी भावांनो! हांव ॲग्रोदोस्त AI. आयज तुमच्या शेता खातीर कशी मदत करूंक शकता?',
    samplePrompts: [
      'भात पिकाक सारें घालपाचें योग्य प्रमाण कितें?',
      'सुपारी आनी नाल्लाच्या झाडांक रोगां सावन कशे राखचें?',
      'गोवा शेतकी अनुदान आनी सवलतींची म्हायती?',
    ],
  },
  {
    code: 'sat',
    name: 'Santali',
    nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ',
    region: 'Jharkhand, Odisha, West Bengal',
    speechCode: 'hi-IN',
    sampleGreeting: 'ᱡᱚᱦᱟᱨ ᱪᱟᱥᱤ ᱵᱚᱭᱦᱟ! ᱤᱧ ᱫᱚ ᱮᱜᱽᱨᱳᱫᱳᱥᱛ AI ᱠᱟᱹᱱᱟᱹᱧ᱾ ᱛᱮᱦᱮᱧ ᱟᱢᱟᱜ ᱪᱟᱥ ᱠᱟᱹᱢᱤ ᱨᱮ ᱪᱮᱫ ᱜᱚᱲᱚᱧ ᱮᱢ ᱫᱟᱲᱮᱭᱟᱜᱼᱟ?',
    samplePrompts: [
      'ᱦᱳᱲᱳ ᱪᱟᱥ ᱨᱮ সাᱨ ᱮᱢ ᱨᱮᱱᱟᱜ ᱴᱷᱤᱠ ᱱᱤᱭᱚᱢ ᱪᱮᱫ?',
      'ᱛᱟᱹᱨᱩᱵ ᱟᱨ ᱡᱚᱱᱚᱲ ᱨᱮ ᱨᱳᱜᱽ ᱴᱮᱠᱟᱣ ᱫᱟᱨᱟᱢ ᱪᱮᱠᱟᱛᱮ?',
    ],
  },
  {
    code: 'doi',
    name: 'Dogri',
    nativeName: 'डोगरी',
    region: 'Jammu & Kashmir',
    speechCode: 'hi-IN',
    sampleGreeting: 'नमस्ते किसान भराओ! मैं एग्रोदोस्त AI आं। अज्ज तुंदी खेती-बाड़ी च केह् मदद करी सकना आं?',
    samplePrompts: [
      'कणक दी बिजाई आस्तै खाद ते बीयै दा सही नाप केह् ऐ?',
      'बासमती धान च कीड़े थमां बचाव किसा चाल्लै करचे?',
    ],
  },
];

export function findLanguage(codeOrName: string): SupportedLanguage {
  const query = (codeOrName || '').toLowerCase().trim();
  const found = ALL_SUPPORTED_LANGUAGES.find(
    (l) =>
      l.code.toLowerCase() === query ||
      l.name.toLowerCase() === query ||
      l.nativeName.toLowerCase() === query
  );
  if (found) return found;

  // Fallback for custom dialects
  return {
    code: query || 'custom',
    name: codeOrName || 'Custom Dialect',
    nativeName: codeOrName || 'Custom',
    region: 'Custom Dialect / Region',
    speechCode: 'hi-IN',
    sampleGreeting: `Hello Farmer! AgroDost AI is active in ${codeOrName}.`,
    samplePrompts: [
      'Crop disease prevention and diagnosis',
      'Fertilizer NPK dosage per acre',
      'Water saving and micro-irrigation advice',
    ],
  };
}
