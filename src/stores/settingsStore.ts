import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Settings } from '@/types'
import { loadSettingsFromFile, saveSettingsToFile } from '@/utils/storage'

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<Settings>({
    notifications: true,
    language: '简体中文',
    theme: 'light',
    fontSize: 'standard',
    autoSync: true,
    backupFrequency: '每天'
  })

  async function loadSettings() {
    const data = await loadSettingsFromFile()
    if (data) {
      settings.value = { ...settings.value, ...data }
    }
  }

  async function updateSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    settings.value[key] = value
    await saveSettingsToFile(settings.value)
  }

  return {
    settings,
    loadSettings,
    updateSetting
  }
})
