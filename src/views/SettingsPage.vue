<template>
  <div class="page_container settings-page">
    <TopBar :title="t('title_settings')">
      <template #left>
        <button class="back-btn" @click="$router.push('/')">
          <AppIcon name="顶栏返回箭头" :size="20" color="#333" />
        </button>
      </template>
    </TopBar>

    <!-- 常规 -->
    <div class="settings-group">
      <div class="group-title">{{ t('group_general') }}</div>
      <SettingRow
        icon-name="删除"
        :label="t('nav_trash')"
        :value="String(notesStore.trashedNotes.length)"
        :showArrow="true"
        @click="$router.push('/trash')"
      />
      <SettingRow
        icon-name="提醒"
        :label="t('setting_notifications')"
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
        icon-name="置顶"
        :label="t('setting_alwaysontop')"
        :showArrow="false"
      >
        <template #control>
          <ToggleSwitch
            :modelValue="settingsStore.settings.windowAlwaysOnTop"
            @update:modelValue="handleAlwaysOnTop"
          />
        </template>
      </SettingRow>
      <SettingRow
        icon-name="底部导航「设置」"
        :label="t('setting_openatlogin')"
        :showArrow="false"
      >
        <template #control>
          <ToggleSwitch
            :modelValue="settingsStore.settings.openAtLogin"
            @update:modelValue="(v: boolean) => settingsStore.updateSetting('openAtLogin', v)"
          />
        </template>
      </SettingRow>
      <SettingRow
        icon-name="最小化"
        :label="t('setting_minimize_to_tray')"
        :showArrow="false"
      >
        <template #control>
          <ToggleSwitch
            :modelValue="settingsStore.settings.minimizeToTray"
            @update:modelValue="(v: boolean) => settingsStore.updateSetting('minimizeToTray', v)"
          />
        </template>
      </SettingRow>
    </div>

    <!-- 外观 -->
    <div class="settings-group">
      <div class="group-title">{{ t('group_appearance') }}</div>
      <SettingRow
        icon-name="主题模式"
        :label="t('setting_theme')"
        :value="settingsStore.settings.theme === 'light' ? t('theme_light') : t('theme_dark')"
        :showArrow="true"
        @click="toggleTheme"
      />
      <SettingRow
        icon="T"
        :label="t('setting_fontsize')"
        :value="fontSizeLabel"
        :showArrow="true"
        @click="cycleFontSize"
      />
      <SettingRow
        icon-name="排序"
        :label="t('setting_sort')"
        :value="sortLabel"
        :showArrow="true"
        @click="cycleSort"
      />
    </div>

    <!-- 同步与备份 -->
    <div class="settings-group">
      <div class="group-title">{{ t('group_backup') }}</div>
      <SettingRow
        icon-name="同步"
        :label="t('setting_autosync')"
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
        icon-name="导出"
        :label="t('setting_export')"
        :value="t('export_to_file')"
        :showArrow="true"
        @click="manualBackup"
      />
      <SettingRow
        icon-name="导入"
        :label="t('setting_import')"
        :value="t('import_from_file')"
        :showArrow="true"
        @click="manualImport"
      />
      <SettingRow
        icon-name="频率"
        :label="t('setting_backup_freq')"
        :value="freqLabel"
        :showArrow="true"
        @click="cycleBackupFrequency"
      />
    </div>

    <!-- 数据统计 -->
    <div class="settings-group">
      <div class="group-title">{{ t('group_stats') }}</div>
      <SettingRow
        icon-name="统计"
        :label="t('stat_total_notes')"
        :value="String(notesStore.activeNotes.length)"
        :showArrow="false"
      />
      <SettingRow
        icon-name="待办完成"
        :label="t('stat_todo_done')"
        :value="todoStats"
        :showArrow="false"
      />
      <SettingRow
        icon-name="分类数量"
        :label="t('stat_categories')"
        :value="String(notesStore.categories.length)"
        :showArrow="false"
      />
    </div>

    <!-- 关于 -->
    <div class="settings-group">
      <div class="group-title">{{ t('group_about') }}</div>
      <SettingRow
        icon-name="版本信息"
        :label="t('setting_version')"
        value="v1.0.0"
        :showArrow="false"
      />
      <SettingRow
        icon-name="数据目录"
        :label="t('setting_data_dir')"
        :value="dataDir"
        :showArrow="false"
      />
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { useNotesStore } from '@/stores/notesStore'
import { exportNotes, importNotes, getDataDir } from '@/utils/storage'
import { useI18n } from '@/locales'
import TopBar from '@/components/common/TopBar.vue'
import BottomNav from '@/components/common/BottomNav.vue'
import SettingRow from '@/components/common/SettingRow.vue'
import ToggleSwitch from '@/components/common/ToggleSwitch.vue'
import AppIcon from '@/components/common/AppIcon.vue'

const settingsStore = useSettingsStore()
const notesStore = useNotesStore()
const { t } = useI18n()

const dataDir = ref('')

const fontSizeLabel = computed(() => {
  const map: Record<string, string> = {
    small: t('font_small'),
    standard: t('font_standard'),
    large: t('font_large')
  }
  return map[settingsStore.settings.fontSize] || t('font_standard')
})

const sortLabel = computed(() => {
  const map: Record<string, string> = {
    recent: t('sort_recent'),
    created: t('sort_created'),
    title: t('sort_title')
  }
  return map[settingsStore.settings.sortBy] || t('sort_recent')
})

const todoStats = computed(() => {
  let done = 0
  let total = 0
  notesStore.activeNotes.forEach((n) => {
    if (Array.isArray(n.todoList)) {
      total += n.todoList.length
      done += n.todoList.filter((i) => i.checked).length
    }
  })
  return `${done}/${total}`
})

const freqLabel = computed(() => {
  const map: Record<string, string> = {
    '每天': 'Daily',
    '每周': 'Weekly',
    '每月': 'Monthly'
  }
  const v = settingsStore.settings.backupFrequency
  return settingsStore.settings.language === '简体中文' ? v : (map[v] || v)
})

onMounted(async () => {
  dataDir.value = await getDataDir()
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

function cycleSort() {
  const sorts: Array<'recent' | 'created' | 'title'> = ['recent', 'created', 'title']
  const idx = sorts.indexOf(settingsStore.settings.sortBy)
  settingsStore.updateSetting('sortBy', sorts[(idx + 1) % sorts.length])
}

async function handleAlwaysOnTop(v: boolean) {
  await settingsStore.updateSetting('windowAlwaysOnTop', v)
}

function cycleBackupFrequency() {
  const freqs: Array<'每天' | '每周' | '每月'> = ['每天', '每周', '每月']
  const idx = freqs.indexOf(settingsStore.settings.backupFrequency)
  settingsStore.updateSetting('backupFrequency', freqs[(idx + 1) % freqs.length])
}

async function manualBackup() {
  const ok = await exportNotes()
  alert(ok ? '备份成功' : '备份已取消或失败')
}

async function manualImport() {
  const merged = await importNotes()
  if (!merged) {
    alert('导入已取消或失败')
    return
  }
  await notesStore.loadNotes()
  alert(`导入完成，当前共 ${merged.length} 条便签`)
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
  background: var(--bg-group);
  border-radius: 0;
}

.group-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  padding: 16px 16px 8px;
}
</style>
