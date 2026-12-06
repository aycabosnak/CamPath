/**
 * English interface text. This file defines the shape every other
 * language must match (see ./index.ts). Keep strings short: many
 * readers are 10–17 and still learning English.
 */
export const en = {
  langName: "English",
  langSwitch: { label: "Language", tr: "Türkçe", en: "English" },

  nav: {
    home: "Home",
    levels: "Levels",
    exams: "Exams",
    journey: "My Journey",
    classes: "My Classes",
    teacher: "Teacher",
    placement: "Find my level",
    signIn: "Sign in",
    account: (name: string) => `Account: ${name}`,
  },

  footer: {
    tagline: "Learn English step by step, from A1 to C1. Free.",
    levels: "Levels",
    platform: "CamPath",
    about: "About",
    allLevels: "All levels",
    weakest: "Practise your weakest skill",
    journey: "My Journey",
    placement: "Placement Test",
    classes: "My Classes",
    teachers: "For teachers",
    signIn: "Sign in",
    aboutUs: "About CamPath",
    exams: "Cambridge exams",
    faq: "FAQ",
    privacy: "Privacy",
    terms: "Terms of use",
    note: "Progress is saved on this device, and in your account when you sign in.",
    disclaimer: "CamPath is independent and is not affiliated with Cambridge University Press & Assessment.",
  },

  levelNames: {
    "a1-elementary": "Starter",
    "a2-pre-intermediate": "Elementary",
    "b1-intermediate": "Intermediate",
    "b1-plus-upper-intermediate": "Bridge to B2",
    "b2-pre-advanced": "Upper-intermediate",
    "c1-advanced": "Advanced",
  } as Record<string, string>,

  skills: {
    grammar: "Grammar",
    vocabulary: "Vocabulary",
    reading: "Reading",
    listening: "Listening",
    writing: "Writing",
    speaking: "Speaking",
    useOfEnglish: "Use of English",
  },

  route: {
    aria: "Levels from A1 to C1",
    yourLevel: "Your level",
    notYet: "Coming later",
  },

  home: {
    heroTitle: "Learn English, one step at a time.",
    heroLead: "Find your level, then grow with short lessons. Everything is free.",
    heroPrimary: "Find my level",
    heroSecondary: "See the levels",
    heroNote: "No account needed.",
    routeTitle: "Your road from A1 to C1",
    routeHint: "Tap a level to open it.",

    howTitle: "How it works",
    how: [
      { title: "Find your level", text: "Take a 15-minute test." },
      { title: "Do the lessons", text: "A short explanation, then a few questions." },
      { title: "See your progress", text: "Watch each skill grow." },
    ],

    pathTitle: "What do you want to do?",
    pathLearner: "I'm learning English",
    pathLearnerText: "Pick your level.",
    pathExam: "I'm preparing for an exam",
    pathExamText: "Pick your Cambridge exam.",
    pathTeacher: "I'm a teacher",
    pathTeacherText: "Follow your students' progress.",
    teacherCreate: "Create a teacher account",
    teacherCode: "I have a class code",

    skillsTitle: "Six skills at every level",
    skillsText: "Every level has lessons for each skill.",
    skillBlurb: {
      grammar: "How sentences work",
      vocabulary: "New words to use",
      reading: "Understand texts",
      listening: "Understand speech",
      writing: "Write clearly",
      speaking: "Say it out loud",
      useOfEnglish: "Grammar and words together",
    },

    whyTitle: "Why CamPath?",
    why: [
      { title: "Totally free", text: "Every lesson and test." },
      { title: "Nothing is locked", text: "Open any level you like." },
      { title: "Every answer explained", text: "Learn from your mistakes." },
      { title: "No points, no pressure", text: "Just your real progress." },
    ],

    closeTitle: "Ready?",
    closeText: "Find your level in about 15 minutes.",
    closeButton: "Start the test",
  },
};

export type Dictionary = typeof en;
