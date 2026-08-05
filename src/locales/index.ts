import { computed } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { zhCN } from './zh-CN'
import { enUS } from './en-US'

export const LOCALES = {
  '简体中文': zhCN,
  English: enUS
} as const

export type LocaleKey = keyof typeof LOCALES
export type Dict = typeof zhCN

export const SUPPORTED_LANGUAGES: LocaleKey[] = ['简体中文', 'English']

export function useI18n() {
  const settingsStore = useSettingsStore()
  const dict = computed<Dict>(() => {
    const lang = settingsStore.settings.language as LocaleKey
    return LOCALES[lang] || zhCN
  })
  function t(key: keyof Dict): string {
    return dict.value[key] || zhCN[key] || (key as string)
  }
  return { t }
}
