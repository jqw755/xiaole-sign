<template>
  <div class="page_container settings-page">
    <TopBar title="设置">
      <template #left>
        <button class="back-btn" @click="$router.push('/')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </template>
    </TopBar>

    <!-- 常规 -->
    <div class="settings-group">
      <div class="group-title">常规</div>
      <SettingRow
        icon="&#x1F514;"
        label="通知提醒"
        :showArrow="false"
      >
        <template #control>
          <ToggleSwitch
            :modelValue="settingsStore.settings.notifications"
            @update:modelValue="(v: boolean) => settingsStore.updateSetting('notifications', v)"
          />
        </template>
      </SettingRow>
      <SettingRow
        icon="&#x1F310;"
        label="语言设置"
        value="简体中文"
        :showArrow="true"
      />
    </div>

    <!-- 外观 -->
    <div class="settings-group">
      <div class="group-title">外观</div>
      <SettingRow
        icon="&#x1F319;"
        label="主题模式"
        :value="settingsStore.settings.theme === 'light' ? '浅色模式' : '深色模式'"
        :showArrow="true"
        @click="toggleTheme"
      />
      <SettingRow
        icon="A"
        label="字体大小"
        :value="fontSizeLabel"
        :showArrow="true"
        @click="cycleFontSize"
      />
    </div>

    <!-- 同步与备份 -->
    <div class="settings-group">
      <div class="group-title">同步与备份</div>
      <SettingRow
        icon="&#x1F504;"
        label="自动同步"
        :showArrow="false"
      >
        <template #control>
          <ToggleSwitch
            :modelValue="settingsStore.settings.autoSync"
            @update:modelValue="(v: boolean) => settingsStore.updateSetting('autoSync', v)"
          />
        </template>
      </SettingRow>
      <SettingRow
        icon="&#x2601;"
        label="手动备份"
        value="备份到文件"
        :showArrow="true"
        @click="manualBackup"
      />
      <SettingRow
        icon="&#x1F552;"
        label="备份频率"
        :value="settingsStore.settings.backupFrequency"
        :showArrow="true"
        @click="cycleBackupFrequency"
      />
    </div>

    <!-- 关于 -->
    <div class="settings-group">
      <div class="group-title">关于</div>
      <SettingRow
        icon="ℹ"
        label="版本"
        value="v1.0.0"
        :showArrow="false"
      />
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import TopBar from '@/components/common/TopBar.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import SettingRow from '@/components/common/SettingRow.vue'
import ToggleSwitch from '@/components/common/ToggleSwitch.vue'

const settingsStore = useSettingsStore()

const fontSizeLabel = computed(() => {
  const map: Record<string, string> = {
    small: '小',
    standard: '标准',
    large: '大'
  }
  return map[settingsStore.settings.fontSize] || '标准'
})

function toggleTheme() {
  const newTheme = settingsStore.settings.theme === 'light' ? 'dark' : 'light'
  settingsStore.updateSetting('theme', newTheme)
}

function cycleFontSize() {
  const sizes: Array<'small' | 'standard' | 'large'> = ['small', 'standard', 'large']
  const idx = sizes.indexOf(settingsStore.settings.fontSize)
  settingsStore.updateSetting('fontSize', sizes[(idx + 1) % sizes.length])
}

function cycleBackupFrequency() {
  const freqs: Array<'每天' | '每周' | '每月'> = ['每天', '每周', '每月']
  const idx = freqs.indexOf(settingsStore.settings.backupFrequency)
  settingsStore.updateSetting('backupFrequency', freqs[(idx + 1) % freqs.length])
}

function manualBackup() {
  alert('备份功能将在后续版本实现')
}
</script>

<style scoped>
.back-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
}

.settings-group {
  margin: 12px 0;
  background: #fff;
  border-radius: 0;
}

.group-title {
  font-size: 13px;
  font-weight: 600;
  color: #999;
  padding: 16px 16px 8px;
}
</style>
