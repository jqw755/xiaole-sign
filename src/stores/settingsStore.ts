import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Settings } from '@/types'
import { loadSettingsFromFile, saveSettingsToFile, setOpenAtLogin } from '@/utils/storage'

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<Settings>({
    notifications: true,
    language: '简体中文',
    theme: 'light',
    fontSize: 'standard',
    minimizeToTray: true,
    openAtLogin: false,
    sortBy: 'recent',
    windowAlwaysOnTop: false
  })

  async function loadSettings() {
    const data = await loadSettingsFromFile()
    if (data) {
      settings.value = { ...settings.value, ...data }
    }
  }

  // 写盘失败不能让 promise 抛出去（模板里的 @click 直接调用，抛出去就是"点了没反应"）
  async function updateSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<boolean> {
    settings.value[key] = value
    try {
      await saveSettingsToFile(settings.value)
    } catch (e) {
      console.error('[settings] 保存设置失败', e)
      return false
    }
    if (key === 'openAtLogin') {
      await setOpenAtLogin(value as unknown as boolean)
    }
    return true
  }

  return {
    settings,
    loadSettings,
    updateSetting
  }
})
