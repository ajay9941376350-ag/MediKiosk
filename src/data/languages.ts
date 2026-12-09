import { LanguageCode, LanguageInfo } from '../types';

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    greeting: 'Welcome to ClinIQ',
    flagOrIcon: 'EN'
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    greeting: 'क्लीनिक (ClinIQ) में आपका स्वागत है',
    flagOrIcon: 'हि'
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    greeting: 'ClinIQ-க்கு வரவேற்கிறோம்',
    flagOrIcon: 'த'
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    greeting: 'ClinIQ-కి స్వాగతం',
    flagOrIcon: 'తె'
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    greeting: 'ClinIQ-ಗೆ ಸುಸ್ವಾಗತ',
    flagOrIcon: 'ಕ'
  },
  {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    greeting: 'ClinIQ-ലേക്ക് സ്വാഗതം',
    flagOrIcon: 'മ'
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    greeting: 'ClinIQ-এ স্বাগতম',
    flagOrIcon: 'বা'
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    greeting: 'ClinIQ मध्ये आपले स्वागत आहे',
    flagOrIcon: 'म'
  }
];

export interface UiTranslations {
  tagline: string;
  startIntake: string;
  doctorLogin: string;
  adminLogin: string;
  stepIdentify: string;
  stepConsent: string;
  stepLanguage: string;
  stepHistory: string;
  stepDocuments: string;
  stepReview: string;
  stepComplete: string;
  chiefComplaintQuestion: string;
  voiceMode: string;
  touchMode: string;
  listening: string;
  tapToSpeak: string;
  uploadDoc: string;
  scanDoc: string;
  consentTitle: string;
  consentText: string;
  consentNote: string;
  audioPrompt: string;
  agreeContinue: string;
  next: string;
  back: string;
  submit: string;
  urgentAlertTitle: string;
  urgentAlertDesc: string;
}

export const TRANSLATIONS: Record<LanguageCode, UiTranslations> = {
  en: {
    tagline: 'Complete your history before the consultation.',
    startIntake: 'Start Patient Intake',
    doctorLogin: 'Doctor Login',
    adminLogin: 'Admin Login',
    stepIdentify: 'IDENTIFY',
    stepConsent: 'CONSENT',
    stepLanguage: 'LANGUAGE',
    stepHistory: 'HISTORY',
    stepDocuments: 'DOCUMENTS',
    stepReview: 'REVIEW',
    stepComplete: 'COMPLETE',
    chiefComplaintQuestion: 'What brings you to the hospital today?',
    voiceMode: 'Voice Mode',
    touchMode: 'Touch Mode',
    listening: 'Listening... please speak clearly',
    tapToSpeak: 'Tap microphone to speak your symptoms',
    uploadDoc: 'Upload Document',
    scanDoc: 'Scan Document',
    consentTitle: 'Patient Consent & Privacy Notice',
    consentText: 'ClinIQ will collect your medical history and previous medical documents to prepare a structured summary for your doctor.',
    consentNote: 'Your information is used only for healthcare purposes. This system organizes information and does NOT make autonomous medical diagnoses.',
    audioPrompt: 'Listen to Explanation',
    agreeContinue: 'I understand and give consent',
    next: 'Continue',
    back: 'Go Back',
    submit: 'Submit History',
    urgentAlertTitle: 'Possible urgent symptoms detected.',
    urgentAlertDesc: 'Your responses may indicate symptoms that require prompt medical attention. Please wait for hospital staff assistance.'
  },
  hi: {
    tagline: 'परामर्श से पहले अपना चिकित्सा इतिहास पूरा करें।',
    startIntake: 'मरीज़ का इतिहास शुरू करें',
    doctorLogin: 'डॉक्टर लॉगिन',
    adminLogin: 'व्यवस्थापक लॉगिन',
    stepIdentify: 'पहचान',
    stepConsent: 'सहमति',
    stepLanguage: 'भाषा',
    stepHistory: 'इतिहास',
    stepDocuments: 'दस्तावेज़',
    stepReview: 'समीक्षा',
    stepComplete: 'पूर्ण',
    chiefComplaintQuestion: 'आज आप अस्पताल किस मुख्य समस्या के लिए आए हैं?',
    voiceMode: 'बोलकर बताएं (Voice)',
    touchMode: 'टच करके चुनें (Touch)',
    listening: 'सुन रहे हैं... कृपया स्पष्ट बोलें',
    tapToSpeak: 'लक्षण बोलने के लिए माइक दबाएं',
    uploadDoc: 'दस्तावेज़ अपलोड करें',
    scanDoc: 'दस्तावेज़ स्कैन करें',
    consentTitle: 'मरीज़ की सहमति और गोपनीयता सूचना',
    consentText: 'क्लीनिक (ClinIQ) आपके डॉक्टर के लिए सारांश तैयार करने हेतु आपका चिकित्सा इतिहास और पुरानी रिपोर्ट एकत्र करेगा।',
    consentNote: 'आपकी जानकारी केवल स्वास्थ्य सेवा के लिए उपयोग की जाएगी। यह प्रणाली डॉक्टर की सहायता करती है, स्वयं कोई अंतिम निदान नहीं करती।',
    audioPrompt: 'ऑडियो व्याख्या सुनें',
    agreeContinue: 'मैं समझता/समझती हूँ और सहमति देता/देती हूँ',
    next: 'आगे बढ़ें',
    back: 'पीछे जाएं',
    submit: 'इतिहास जमा करें',
    urgentAlertTitle: 'संभावित आपातकालीन लक्षण पाए गए।',
    urgentAlertDesc: 'आपके लक्षण तुरंत चिकित्सीय ध्यान देने योग्य हो सकते हैं। कृपया अस्पताल स्टाफ की सहायता की प्रतीक्षा करें।'
  },
  ta: {
    tagline: 'மருத்துவர் சந்திப்புக்கு முன் உங்கள் மருத்துவ வரலாற்றை பூர்த்தி செய்யுங்கள்.',
    startIntake: 'நோயாளி பதிவை தொடங்குங்கள்',
    doctorLogin: 'மருத்துவர் உள்நுழைவு',
    adminLogin: 'நிர்வாக உள்நுழைவு',
    stepIdentify: 'அடையாளம்',
    stepConsent: 'ஒப்புதல்',
    stepLanguage: 'மொழி',
    stepHistory: 'வரலாறு',
    stepDocuments: 'ஆவணங்கள்',
    stepReview: 'சரிபார்ப்பு',
    stepComplete: 'முழுமை',
    chiefComplaintQuestion: 'இன்று நீங்கள் மருத்துவமனைக்கு வந்த முக்கிய காரணம் என்ன?',
    voiceMode: 'குரல் முறை',
    touchMode: 'தொடு முறை',
    listening: 'கேட்கிறது... தெளிவாகப் பேசுங்கள்',
    tapToSpeak: 'பேச மைக்ரோஃபோனைத் தொடவும்',
    uploadDoc: 'ஆவணத்தைப் பதிவேற்றவும்',
    scanDoc: 'ஆவணத்தை ஸ்கேன் செய்யவும்',
    consentTitle: 'நோயாளி ஒப்புதல் மற்றும் தனியுரிமை',
    consentText: 'உங்கள் மருத்துவருக்கு சுருக்கத்தை வழங்க முந்தைய ஆவணங்கள் மற்றும் மருத்துவ வரலாறு சேகரிக்கப்படும்.',
    consentNote: 'தகவல் சிகிச்சைக்காக மட்டுமே பயன்படுத்தப்படும். இது தானாக நோய் கண்டறிதல் செய்யாது.',
    audioPrompt: 'விளக்கத்தைக் கேளுங்கள்',
    agreeContinue: 'நான் ஒப்புக்கொள்கிறேன்',
    next: 'தொடரவும்',
    back: 'பின் செல்லவும்',
    submit: 'சமர்ப்பிக்கவும்',
    urgentAlertTitle: 'அவசர அறிகுறிகள் கண்டறியப்பட்டன.',
    urgentAlertDesc: 'உங்களுக்கு உடனடி மருத்துவ உதவி தேவைப்படலாம். மருத்துவமனை பணியாளர்களுக்காக காத்திருக்கவும்.'
  },
  te: {
    tagline: 'వైద్యుని సంప్రదింపులకు ముందే మీ వైద్య చరిత్రను నమోదు చేయండి.',
    startIntake: 'రోగి వివరాలు ప్రారంభించండి',
    doctorLogin: 'డాక్టర్ లాగిన్',
    adminLogin: 'అడ్మిన్ లాగిన్',
    stepIdentify: 'గుర్తింపు',
    stepConsent: 'సమ్మతి',
    stepLanguage: 'భాష',
    stepHistory: 'చరిత్ర',
    stepDocuments: 'పత్రాలు',
    stepReview: 'సమీక్ష',
    stepComplete: 'పూర్తయింది',
    chiefComplaintQuestion: 'ఈరోజు మీరు ఆసుపత్రికి రావడానికి ప్రధాన కారణం ఏమిటి?',
    voiceMode: 'వాయిస్ మోడ్',
    touchMode: 'టచ్ మోడ్',
    listening: 'వింటున్నాము... దయచేసి మాట్లాడండి',
    tapToSpeak: 'మాట్లాడటానికి మైక్ నొక్కండి',
    uploadDoc: 'పత్రాన్ని అప్‌లోడ్ చేయండి',
    scanDoc: 'పత్రాన్ని స్కాన్ చేయండి',
    consentTitle: 'రోగి సమ్మతి & గోప్యతా నోటీసు',
    consentText: 'డాక్టర్ కోసం సారాంశాన్ని సిద్ధం చేయడానికి ClinIQ మీ వైద్య చరిత్రను సేకరిస్తుంది.',
    consentNote: 'మీ సమాచారం కేవలం వైద్య ప్రయోజనాలకు మాత్రమే ఉపయోగించబడుతుంది.',
    audioPrompt: 'వివరణ వినండి',
    agreeContinue: 'నేను అంగీకరిస్తున్నాను',
    next: 'కొనసాగించండి',
    back: 'వెనుకకు',
    submit: 'సమర్పించండి',
    urgentAlertTitle: 'అత్యవసర లక్షణాలు గుర్తించబడ్డాయి.',
    urgentAlertDesc: 'మీకు తక్షణ వైద్య సహాయం అవసరం కావచ్చు. దయచేసి ఆసుపత్రి సిబ్బంది కోసం వేచి ఉండండి.'
  },
  ml: {
    tagline: 'ഡോക്ടറെ കാണുന്നതിന് മുൻപ് നിങ്ങളുടെ വിവരങ്ങൾ നൽകുക.',
    startIntake: 'രോഗി വിവരങ്ങൾ നൽകുക',
    doctorLogin: 'ഡോക്ടർ ലോഗിൻ',
    adminLogin: 'അഡ്മിൻ ലോഗിൻ',
    stepIdentify: 'തിരിച്ചറിയൽ',
    stepConsent: 'സമ്മതം',
    stepLanguage: 'ഭാഷ',
    stepHistory: 'ചരിത്രം',
    stepDocuments: 'രേഖകൾ',
    stepReview: 'പരിശോധന',
    stepComplete: 'പൂർത്തിയായി',
    chiefComplaintQuestion: 'എന്ത് പ്രശ്നത്തിനാണ് ഇന്ന് ആശുപത്രിയിൽ എത്തിയത്?',
    voiceMode: 'വോയ്സ് മോഡ്',
    touchMode: 'ടച്ച് മോഡ്',
    listening: 'ശ്രദ്ധിക്കുന്നു... വ്യക്തമായി പറയുക',
    tapToSpeak: 'സംസാരിക്കാൻ മൈക്ക് തൊടുക',
    uploadDoc: 'രേഖകൾ അപ്‌ലോഡ് ചെയ്യുക',
    scanDoc: 'രേഖകൾ സ്കാൻ ചെയ്യുക',
    consentTitle: 'സമ്മതപത്രം',
    consentText: 'ഡോക്ടറുടെ പരിശോധന എളുപ്പമാക്കുന്നതിന് നിങ്ങളുടെ മുൻകാല വിവരങ്ങൾ ശേഖരിക്കുന്നു.',
    consentNote: 'വിവരങ്ങൾ ചികിത്സയ്ക്ക് മാത്രമായി ഉപയോഗിക്കും.',
    audioPrompt: 'വിവരണം കേൾക്കുക',
    agreeContinue: 'ഞാൻ സമ്മതിക്കുന്നു',
    next: 'തുടരുക',
    back: 'പിന്നോട്ട്',
    submit: 'സമർപ്പിക്കുക',
    urgentAlertTitle: 'അടിയന്തിര ലക്ഷണങ്ങൾ കണ്ടെത്തി.',
    urgentAlertDesc: 'ഉടൻ വൈദ്യസഹായം ആവശ്യമായി വരാം. ജീവനക്കാരുടെ സഹായത്തിനായി കാത്തിരിക്കുക.'
  },
  kn: {
    tagline: 'ವೈದ್ಯರ ಭೇಟಿಗೆ ಮುನ್ನ ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ಇತಿಹಾಸವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
    startIntake: 'ರೋಗಿಯ ಇಂಟೇಕ್ ಪ್ರಾರಂಭಿಸಿ',
    doctorLogin: 'ವೈದ್ಯರ ಲಾಗಿನ್',
    adminLogin: 'ಅಡ್ಮಿನ್ ಲಾಗಿನ್',
    stepIdentify: 'ಗುರುತಿಸುವಿಕೆ',
    stepConsent: 'ಸಮ್ಮತಿ',
    stepLanguage: 'ಭಾಷೆ',
    stepHistory: 'ಇತಿಹಾಸ',
    stepDocuments: 'ದಾಖಲೆಗಳು',
    stepReview: 'ಪರಿಶೀಲನೆ',
    stepComplete: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    chiefComplaintQuestion: 'ಇಂದು ನೀವು ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಲು ಮುಖ್ಯ ಕಾರಣವೇನು?',
    voiceMode: 'ಧ್ವನಿ ಮೋಡ್',
    touchMode: 'ಟಚ್ ಮೋಡ್',
    listening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇವೆ... ಮಾತನಾಡಿ',
    tapToSpeak: 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ',
    uploadDoc: 'ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    scanDoc: 'ದಾಖಲೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    consentTitle: 'ರೋಗಿಯ ಸಮ್ಮತಿ ಮತ್ತು ಗೌಪ್ಯತೆ',
    consentText: 'ವೈದ್ಯರಿಗಾಗಿ ಸಾರಾಂಶ ಸಿದ್ಧಪಡಿಸಲು ಹಿಂದಿನ ದಾಖಲೆಗಳು ಮತ್ತು ಇತಿಹಾಸ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.',
    consentNote: 'ಮಾಹಿತಿಯನ್ನು ಚಿಕಿತ್ಸೆಗೆ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ.',
    audioPrompt: 'ವಿವರಣೆಯನ್ನು ಆಲಿಸಿ',
    agreeContinue: 'ನಾನು ಒಪ್ಪುತ್ತೇನೆ',
    next: 'ಮುಂದುವರಿಯಿರಿ',
    back: 'ಹಿಂದಕ್ಕೆ',
    submit: 'ಸಲ್ಲಿಸಿ',
    urgentAlertTitle: 'ತುರ್ತು ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ.',
    urgentAlertDesc: 'ತಕ್ಷಣದ ವೈದ್ಯಕೀಯ ನೆರವು ಬೇಕಾಗಬಹುದು. ದಯವಿಟ್ಟು ಆಸ್ಪತ್ರೆಯ ಸಿಬ್ಬಂದಿಗಾಗಿ ನಿರೀಕ್ಷಿಸಿ.'
  },
  bn: {
    tagline: 'ডাক্তারের পরামর্শের আগে আপনার চিকিৎসার ইতিহাস সম্পূর্ণ করুন।',
    startIntake: 'রোগীর ইতিহাস শুরু করুন',
    doctorLogin: 'ডাক্তার লগইন',
    adminLogin: 'অ্যাডমিন লগইন',
    stepIdentify: 'শনাক্তকরণ',
    stepConsent: 'সম্মতি',
    stepLanguage: 'ভাষা',
    stepHistory: 'ইতিহাস',
    stepDocuments: 'নথিপত্র',
    stepReview: 'পর্যালোচনা',
    stepComplete: 'সম্পূর্ণ',
    chiefComplaintQuestion: 'আজ কি সমস্যা নিয়ে আপনি হাসপাতালে এসেছেন?',
    voiceMode: 'ভয়েস মোড',
    touchMode: 'টাচ মোড',
    listening: 'শুনছি... স্পষ্ট করে বলুন',
    tapToSpeak: 'বলতে মাইকে চাপ দিন',
    uploadDoc: 'নথি আপলোড করুন',
    scanDoc: 'নথি স্ক্যান করুন',
    consentTitle: 'রোগীর সম্মতি ও গোপনীয়তা',
    consentText: 'মেডিকিয়স্ক আপনার ডাক্তারের জন্য সারাংশ তৈরি করতে পূর্ববর্তী রিপোর্ট ও ইতিহাস সংগ্রহ করবে।',
    consentNote: 'তথ্য শুধুমাত্র স্বাস্থ্যসেবার উদ্দেশ্যে ব্যবহৃত হবে।',
    audioPrompt: 'অডিও শুনুন',
    agreeContinue: 'আমি সম্মতি জানাচ্ছি',
    next: 'এগিয়ে যান',
    back: 'পেছনে যান',
    submit: 'জমা দিন',
    urgentAlertTitle: 'জরুরী লক্ষণ শনাক্ত করা হয়েছে।',
    urgentAlertDesc: 'আপনার অবিলম্বে চিকিৎসার প্রয়োজন হতে পারে। অনুগ্রহ করে হাসপাতালের কর্মীদের জন্য অপেক্ষা করুন।'
  },
  mr: {
    tagline: 'डॉक्टरांच्या सल्ल्यापूर्वी आपला वैद्यकीय इतिहास पूर्ण करा.',
    startIntake: 'रुग्ण नोंदणी सुरू करा',
    doctorLogin: 'डॉक्टर लॉगिन',
    adminLogin: 'प्रशासक लॉगिन',
    stepIdentify: 'ओळख',
    stepConsent: 'संमती',
    stepLanguage: 'भाषा',
    stepHistory: 'इतिहास',
    stepDocuments: 'कागदपत्रे',
    stepReview: 'तपासणी',
    stepComplete: 'पूर्ण',
    chiefComplaintQuestion: 'आज आपण रुग्णालयात कोणत्या त्रासामुळे आला आहात?',
    voiceMode: 'आवाज मोड (Voice)',
    touchMode: 'स्पर्श मोड (Touch)',
    listening: 'ऐकत आहे... कृपया स्पष्ट बोला',
    tapToSpeak: 'लक्षणे सांगण्यासाठी माइक दाबा',
    uploadDoc: 'कागदपत्र अपलोड करा',
    scanDoc: 'कागदपत्र स्कॅन करा',
    consentTitle: 'रुग्ण संमती व गोपनीयता',
    consentText: 'डॉक्टरांसाठी सारांश तयार करण्याकरिता आपला वैद्यकीय इतिहास आणि जुन्या रिपोर्ट गोळा केल्या जातील.',
    consentNote: 'ही माहिती केवळ आरोग्य उपचारांसाठी वापरली जाईल.',
    audioPrompt: 'स्पष्टीकरण ऐका',
    agreeContinue: 'मला मान्य आहे',
    next: 'पुढे चला',
    back: 'मागे या',
    submit: 'इतिहास सादर करा',
    urgentAlertTitle: 'तातडीचे लक्षण आढळले आहे.',
    urgentAlertDesc: 'आपल्याला त्वरित वैद्यकीय उपचारांची आवश्यकता असू शकते. कृपया रुग्णालय कर्मचाऱ्यांची मदत घ्या.'
  }
};
