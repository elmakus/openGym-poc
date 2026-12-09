#!/usr/bin/env node
// Android launcher-shortcut labels (res/xml/shortcuts.xml).
// Run node frontend/scripts/voice-strings.mjs after changing these translations.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const ANDROID_RES = join(here, '..', 'android', 'app', 'src', 'main', 'res')

export const LANGUAGES = ['de', 'fr', 'es', 'it', 'pt-PT', 'pt-BR', 'pl', 'hu', 'tr', 'ru', 'uk', 'ar', 'hi', 'bn', 'th', 'ko', 'zh-Hans', 'zh-Hant', 'sv']
// Android's resource folder for each language.
const ANDROID_DIR = { 'pt-PT': 'values-pt', 'pt-BR': 'values-pt-rBR', 'zh-Hans': 'values-zh-rCN', 'zh-Hant': 'values-zh-rTW' }

const STRINGS = {
  'Start workout': {
    de: 'Training starten', fr: 'Lancer la séance', es: 'Empezar entreno', it: 'Inizia allenamento', 'pt-PT': 'Iniciar treino', 'pt-BR': 'Iniciar treino',
    pl: 'Rozpocznij trening', hu: 'Edzés indítása', tr: 'Antrenmanı başlat', ru: 'Начать тренировку', uk: 'Почати тренування', ar: 'ابدأ التمرين',
    hi: 'वर्कआउट शुरू करें', bn: 'ওয়ার্কআউট শুরু করুন', th: 'เริ่มการฝึก', ko: '운동 시작', 'zh-Hans': '开始训练', 'zh-Hant': '開始訓練', sv: 'Starta passet',
  },
  'Log weight': {
    de: 'Gewicht eintragen', fr: 'Noter le poids', es: 'Registrar peso', it: 'Registra peso', 'pt-PT': 'Registar peso', 'pt-BR': 'Registrar peso',
    pl: 'Zapisz wagę', hu: 'Súly rögzítése', tr: 'Kilo kaydet', ru: 'Записать вес', uk: 'Записати вагу', ar: 'سجّل الوزن',
    hi: 'वज़न दर्ज करें', bn: 'ওজন লিখুন', th: 'บันทึกน้ำหนัก', ko: '체중 기록', 'zh-Hans': '记录体重', 'zh-Hant': '記錄體重', sv: 'Logga vikt',
  },
}

// The long-press shortcuts (res/xml/shortcuts.xml): resource name → English and the words above.
export const ANDROID = {
  shortcut_start: 'Start workout',
  shortcut_weigh: 'Log weight',
  shortcut_stats: 'Stats',
}
const STATS = {
  de: 'Statistik', fr: 'Stats', es: 'Estadísticas', it: 'Statistiche', 'pt-PT': 'Estatísticas', 'pt-BR': 'Estatísticas', pl: 'Statystyki', hu: 'Statisztika',
  tr: 'İstatistikler', ru: 'Статистика', uk: 'Статистика', ar: 'الإحصاءات', hi: 'आँकड़े', bn: 'পরিসংখ্যান', th: 'สถิติ', ko: '통계', 'zh-Hans': '统计', 'zh-Hant': '統計', sv: 'Statistik',
}
const androidWord = (key, lang) => (key === 'Stats' ? STATS[lang] : STRINGS[key][lang])

const xmlEsc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, "\\'").replace(/"/g, '\\"')

function main () {
  const xml = words => '<?xml version="1.0" encoding="utf-8"?>\n<!-- Written by frontend/scripts/voice-strings.mjs: change it there. -->\n<resources>\n' +
    Object.entries(words).map(([name, v]) => `    <string name="${name}">${xmlEsc(v)}</string>\n`).join('') + '</resources>\n'
  writeFileSync(join(ANDROID_RES, 'values', 'voice_strings.xml'), xml(ANDROID))
  for (const lang of LANGUAGES) {
    const dir = join(ANDROID_RES, ANDROID_DIR[lang] || `values-${lang}`)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'voice_strings.xml'), xml(Object.fromEntries(Object.entries(ANDROID).map(([n, k]) => [n, androidWord(k, lang)]))))
  }
  console.log(`wrote ${LANGUAGES.length} Android value folders`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
