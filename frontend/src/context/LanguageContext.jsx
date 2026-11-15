import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  en: {
    // Nav items
    home: 'Home',
    consultant: 'Consultant',
    labs: 'Labs',
    medicines: 'Medicines',
    ayurvedic: 'Ayurvedic',
    records: 'Records',
    offers: 'Offers',
    more: 'More',
    dashboard: 'Dashboard',
    appointments: 'Appointments',
    patients: 'Patients',

    // Headers & slogans
    tagline: 'Your Health, Our Priority',
    heroTitle: 'Your Health Partner — Genuine Medicines, Best Prices, Fast Delivery',
    heroSub: 'Trusted healthcare platform connecting patients with certified doctors, accredited pathology labs, and genuine pharmacy essentials.',
    orderWithPrescription: 'Order with Prescription',
    uploadPrescription: 'Upload Prescription',
    callUs: 'Call Us',
    orderMedicinePromo: 'Order Medicine — Up to 18% OFF & Free Delivery',
    joinNirogCare: 'Join Nirog Care',
    exclusiveBenefits: 'Exclusive deals & member benefits',
    shopByCategory: 'Shop by Category',
    popularTests: 'Popular Tests',
    findDoctor: 'Find a Doctor',
    selectSpeciality: 'Select Speciality',
    viewProfile: 'View Profile',
    bookAppointment: 'Book Appointment',
    addPrescription: 'Add Prescription',
    homeCollection: 'Home Collection',

    // Actions & Common
    search: 'Search',
    searchPlaceholder: 'Search medicines, brands, salts, tests...',
    filter: 'Filter',
    all: 'All',
    pending: 'Pending',
    confirmed: 'Confirmed',
    cancelled: 'Cancelled',
    rejected: 'Rejected',
    completed: 'Completed',
    paid: 'Paid',
    unpaid: 'Unpaid',
    save: 'Save',
    cancel: 'Cancel',
    send: 'Send',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    profile: 'Profile',
    settings: 'Settings',
    support: 'Help & Support',
    cart: 'Cart',
    checkout: 'Checkout',
    addToCart: 'Add to Cart',
    total: 'Total',
    free: 'FREE',
    mrp: 'MRP',
    price: 'Price',
    youSave: 'You Save',
    language: 'Language',
    version: 'Version 1.0.0'
  },
  hi: {
    // Nav items
    home: 'होम',
    consultant: 'डॉक्टर परामर्श',
    labs: 'लैब टेस्ट',
    medicines: 'दवाइयां',
    ayurvedic: 'आयुर्वेदिक',
    records: 'स्वास्थ्य रिकॉर्ड्स',
    offers: 'ऑफ़र्स',
    more: 'अन्य सेवाएं',
    dashboard: 'डैशबोर्ड',
    appointments: 'अपॉइंटमेंट्स',
    patients: 'मरीज़',

    // Headers & slogans
    tagline: 'आपका स्वास्थ्य, हमारी प्राथमिकता',
    heroTitle: 'आपका सच्चा स्वास्थ्य साथी — प्रामाणिक दवाएं, सर्वोत्तम मूल्य और तेज़ डिलीवरी',
    heroSub: 'प्रमाणित डॉक्टरों, मान्यता प्राप्त पैथोलॉजी प्रयोगशालाओं और 100% असली दवाओं का विश्वसनीय मंच।',
    orderWithPrescription: 'पर्चे (प्रिस्क्रिप्शन) से दवा मंगाएं',
    uploadPrescription: 'पर्चा अपलोड करें',
    callUs: 'कॉल करें',
    orderMedicinePromo: 'दवाइयां ऑर्डर करें — 18% तक छूट व मुफ़्त डिलीवरी',
    joinNirogCare: 'निरोग केयर से जुड़ें',
    exclusiveBenefits: 'विशेष छूट व सदस्यों के लिए विशेष लाभ',
    shopByCategory: 'श्रेणी के अनुसार खरीदें',
    popularTests: 'लोकप्रिय टेस्ट',
    findDoctor: 'डॉक्टर खोजें',
    selectSpeciality: 'विशेषज्ञता चुनें',
    viewProfile: 'प्रोफ़ाइल देखें',
    bookAppointment: 'अपॉइंटमेंट बुक करें',
    addPrescription: 'पर्चा बनाएं',
    homeCollection: 'घर पर सैंपल संग्रह',

    // Actions & Common
    search: 'खोजें',
    searchPlaceholder: 'दवा, ब्रांड, सॉल्ट या टेस्ट खोजें...',
    filter: 'फ़िल्टर',
    all: 'सभी',
    pending: 'प्रतीक्षारत',
    confirmed: 'पुष्ट (कन्फ़र्म)',
    cancelled: 'रद्द',
    rejected: 'अस्वीकृत',
    completed: 'पूर्ण',
    paid: 'भुगतान संपन्न',
    unpaid: 'अदत्त',
    save: 'सुरक्षित करें',
    cancel: 'रद्द करें',
    send: 'भेजें',
    login: 'लॉग इन',
    register: 'पंजीकरण करें',
    logout: 'लॉग आउट',
    profile: 'प्रोफ़ाइल',
    settings: 'सेटिंग्स',
    support: 'सहायता एवं संपर्क',
    cart: 'कार्ट',
    checkout: 'चेकआउट',
    addToCart: 'कार्ट में जोड़ें',
    total: 'कुल राशि',
    free: 'मुफ़्त',
    mrp: 'एमआरपी',
    price: 'मूल्य',
    youSave: 'बचत',
    language: 'भाषा',
    version: 'संस्करण 1.0.0'
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('nirog_lang') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('nirog_lang', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const t = (key) => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
