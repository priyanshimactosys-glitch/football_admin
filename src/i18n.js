import i18n from "i18next";
import Backend from "i18next-xhr-backend";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import * as Constants from "./helper/Constants";
import * as transLang from "assets/i18n/translations";
import * as DFSLang from "./Local/i18n/locale/index";
import PTLang from "./Component/PickemTournament/PTLang.json";
import PTMLang from "./Component/PickemTournament/PTMLang.json";
import LQLang from "./LiveQuiz/LQLang.json";
import SLLang from "../src/SeasonLong/SLLang.json";
import OTLang from './OpinionTrade/OTLang.json';
import ONBLang from "./Onboarding/ONBLang.json";
import custom_lang from "../src/CustmLang/custom_lang.json";

const { REACT_APP_SERVE_LANG_LOCALLY } = process.env;

const getLangObj = (data, lang) => {
  return data[lang]
}

const getLang = (lang = 'en') => {
  return REACT_APP_SERVE_LANG_LOCALLY == 1 ? {
    ...transLang[lang] || {},
    ...DFSLang[lang] || {},
    ...getLangObj(PTLang, lang),
    ...getLangObj(PTMLang, lang),
    ...getLangObj(LQLang, lang),
    ...getLangObj(SLLang, lang),
    ...getLangObj(OTLang, lang),
    ...getLangObj(ONBLang, lang),
    ...getLangObj(custom_lang, lang),
  } : Constants.LANGUAGE_OBJ
}

Constants.setValue.setLanguage([
  { value: "en", label: "English", desc: "English" },
  { value: "hi", label: "हिंदी", desc: "Hindi" },
  { value: "guj", label: "ગુજરાતી", desc: "Gujarati" },
  { value: "fr", label: "Français", desc: "French" },
  { value: "ben", label: "বাংলা", desc: "Bengali" },
  { value: "pun", label: "ਪੰਜਾਬੀ", desc: "Punjabi" },
  { value: "tam", label: "தமிழ்", desc: "Tamil" },
  { value: "th", label: "ไทย", desc: "Thai" },
  { value: "ru", label: "русский", desc: "Russian" },
  { value: "id", label: "bahasa Indonesia", desc: "Indonesian" },
  { value: "tl", label: "Tagalog", desc: "Tagalog" },
  { value: "zh", label: "中国人", desc: "Chinese" },
  { value: "kn", label: "ಕನ್ನಡ", desc: "Kannada" },
  { value: "es", label: "Español", desc: "Spanish" },
  { value: "ar", label: "عربي", desc: "Arabic" },
  { value: "si", label: "සිංහල", desc: "Sinhala" },
])

i18n
  .use(LanguageDetector)
  .use(Backend)
  .use(initReactI18next)
  .init({
    debug: false,
    fallbackLng: "en",
    resources: {
      en: {
        translations: getLang('en')
      },
      hi: {
        translations: getLang('hi')
      },
      guj: {
        translations: getLang('guj')
      },
      fr: {
        translations: getLang('fr')
      },
      ben: {
        translations: getLang('ben')
      },
      pun: {
        translations: getLang('pun')
      },
      tam: {
        translations: getLang('tam')
      },
      th: {
        translations: getLang('th')
      },
      ru: {
        translations: getLang('ru')
      },
      id: {
        translations: getLang('id')
      },
      tl: {
        translations: getLang('tl')
      },
      zh: {
        translations: getLang('zh')
      },
      kn: {
        translations: getLang('kn')
      },
      es: {
        translations: getLang('es')
      },
      ar: {
        translations: getLang('ar')
      },
      si: {
        translations: getLang('si')
      }
    },
    ns: ["translations"],
    defaultNS: "translations",
    keySeparator: false,
    returnObjects: true,
    interpolation: {
      escapeValue: false,
      formatSeparator: ","
    },
    react: {
      wait: true,
      useSuspense: false,
    }
  });

export default i18n;
