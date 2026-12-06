import type { Dictionary } from "./en";

/** Türkçe arayüz metinleri. Kısa ve sade tut: okuyanların çoğu 10–17 yaşında. */
export const tr: Dictionary = {
  langName: "Türkçe",
  langSwitch: { label: "Dil", tr: "Türkçe", en: "English" },

  nav: {
    home: "Ana sayfa",
    levels: "Seviyeler",
    exams: "Sınavlar",
    journey: "Yolculuğum",
    classes: "Sınıflarım",
    teacher: "Öğretmen",
    placement: "Seviyemi bul",
    signIn: "Giriş yap",
    account: (name: string) => `Hesap: ${name}`,
  },

  footer: {
    tagline: "A1'den C1'e adım adım İngilizce. Ücretsiz.",
    levels: "Seviyeler",
    platform: "CamPath",
    about: "Hakkında",
    allLevels: "Tüm seviyeler",
    weakest: "En zayıf becerini çalış",
    journey: "Yolculuğum",
    placement: "Seviye testi",
    classes: "Sınıflarım",
    teachers: "Öğretmenler için",
    signIn: "Giriş yap",
    aboutUs: "CamPath hakkında",
    exams: "Cambridge sınavları",
    faq: "Sık sorulan sorular",
    privacy: "Gizlilik",
    terms: "Kullanım şartları",
    note: "İlerlemen bu cihazda, giriş yaptığında da hesabında saklanır.",
    disclaimer: "CamPath bağımsız bir projedir; Cambridge University Press & Assessment ile bağlantılı değildir.",
  },

  levelNames: {
    "a1-elementary": "Başlangıç",
    "a2-pre-intermediate": "Temel",
    "b1-intermediate": "Orta",
    "b1-plus-upper-intermediate": "B2'ye köprü",
    "b2-pre-advanced": "Orta üstü",
    "c1-advanced": "İleri",
  },

  skills: {
    grammar: "Dilbilgisi",
    vocabulary: "Kelime",
    reading: "Okuma",
    listening: "Dinleme",
    writing: "Yazma",
    speaking: "Konuşma",
    useOfEnglish: "Dil kullanımı",
  },

  route: {
    aria: "A1'den C1'e seviyeler",
    yourLevel: "Senin seviyen",
    notYet: "Yakında",
  },

  home: {
    heroTitle: "İngilizceni adım adım geliştir.",
    heroLead: "Önce seviyeni bul, sonra kısa derslerle ilerle. Hepsi ücretsiz.",
    heroPrimary: "Seviyemi bul",
    heroSecondary: "Seviyelere göz at",
    heroNote: "Hesap açmana gerek yok.",
    routeTitle: "A1'den C1'e yolun",
    routeHint: "Açmak için bir seviyeye dokun.",

    howTitle: "Nasıl çalışır?",
    how: [
      { title: "Seviyeni bul", text: "15 dakikalık testi çöz." },
      { title: "Dersleri yap", text: "Kısa bir anlatım, sonra birkaç soru." },
      { title: "İlerlemeni gör", text: "Her becerinin nasıl geliştiğini izle." },
    ],

    pathTitle: "Ne yapmak istiyorsun?",
    pathLearner: "İngilizce öğreniyorum",
    pathLearnerText: "Seviyeni seç.",
    pathExam: "Sınava hazırlanıyorum",
    pathExamText: "Cambridge sınavını seç.",
    pathTeacher: "Öğretmenim",
    pathTeacherText: "Öğrencilerinin ilerlemesini takip et.",
    teacherCreate: "Öğretmen hesabı aç",
    teacherCode: "Sınıf kodum var",

    skillsTitle: "Her seviyede 6 beceri",
    skillsText: "Her seviyede her beceri için dersler var.",
    skillBlurb: {
      grammar: "Cümleler nasıl kurulur",
      vocabulary: "Yeni kelimeler",
      reading: "Metinleri anla",
      listening: "Konuşulanı anla",
      writing: "Açık ve doğru yaz",
      speaking: "Sesli söyle",
      useOfEnglish: "Dilbilgisi ve kelime bir arada",
    },

    whyTitle: "Neden CamPath?",
    why: [
      { title: "Tamamen ücretsiz", text: "Bütün dersler ve testler." },
      { title: "Kilitli ders yok", text: "İstediğin seviyeyi aç." },
      { title: "Her cevap açıklamalı", text: "Hatalarından öğren." },
      { title: "Puan yok, baskı yok", text: "Sadece gerçek ilerlemen." },
    ],

    closeTitle: "Hazır mısın?",
    closeText: "Seviyeni yaklaşık 15 dakikada öğren.",
    closeButton: "Teste başla",
  },
};
