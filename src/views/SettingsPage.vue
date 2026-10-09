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
    </div>

    <!-- 同步与备份 -->
    <div class="settings-group">
      <div class="group-title">{{ t('group_backup') }}</div>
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
        icon-name="删除"
        :label="t('setting_cleanup_images')"
        :value="t('cleanup_images_value')"
        :showArrow="true"
        @click="cleanupImages"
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
        :valueTitle="dataDir"
        :showArrow="true"
        @click="openDataDir"
      />
      <div class="data-dir-edit">
        <button v-if="!editingDataDir" class="data-dir-btn" @click="startEditDataDir">修改数据目录</button>
        <div v-else class="data-dir-form">
          <input
            v-model="newDataDir"
            class="data-dir-input"
            type="text"
            placeholder="输入新的数据目录完整路径"
            @keyup.enter="saveDataDir"
          />
          <div class="data-dir-actions">
            <button class="dialog-btn cancel" @click="cancelEditDataDir">取消</button>
            <button class="dialog-btn confirm" @click="saveDataDir">保存</button>
          </div>
        </div>
      </div>
    </div>

    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'
import { useNotesStore } from '@/stores/notesStore'
import { exportNotes, importNotes, getDataDir, getImagesDir, cleanupOrphanImages, setDataDir as setDataDirApi, setMainAlwaysOnTop, openDataDir as openDataDirApi } from '@/utils/storage'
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
const editingDataDir = ref(false)
const newDataDir = ref('')

const fontSizeLabel = computed(() => {
  const map: Record<string, string> = {
    small: t('font_small'),
    standard: t('font_standard'),
    large: t('font_large')
  }
  return map[settingsStore.settings.fontSize] || t('font_standard')
})

onMounted(async () => {
  dataDir.value = await getDataDir()
})

async function openDataDir() {
  const ok = await openDataDirApi()
  if (!ok) alert('打开数据目录失败')
}

function startEditDataDir() {
  newDataDir.value = dataDir.value
  editingDataDir.value = true
}

function cancelEditDataDir() {
  editingDataDir.value = false
  newDataDir.value = ''
}

async function saveDataDir() {
  const dir = newDataDir.value.trim()
  if (!dir) {
    alert('请输入数据目录路径')
    return
  }
  const res = await setDataDirApi(dir)
  if (res.ok) {
    dataDir.value = dir
    editingDataDir.value = false
    newDataDir.value = ''
    alert('数据目录已修改，数据已迁移。下次启动应用后完全生效。')
  } else {
    alert('修改失败：' + (res.message || '未知错误'))
  }
}

function toggleTheme() {
  const newTheme = settingsStore.settings.theme === 'light' ? 'dark' : 'light'
  settingsStore.updateSetting('theme', newTheme)
}

function cycleFontSize() {
  const sizes: Array<'small' | 'standard' | 'large'> = ['small', 'standard', 'large']
  const idx = sizes.indexOf(settingsStore.settings.fontSize)
  settingsStore.updateSetting('fontSize', sizes[(idx + 1) % sizes.length])
}

async function handleAlwaysOnTop(v: boolean) {
  await settingsStore.updateSetting('windowAlwaysOnTop', v)
  await setMainAlwaysOnTop(v)
}

async function manualBackup() {
  const ok = await exportNotes()
  if (!ok) {
    alert('备份已取消或失败')
    return
  }
  // 图片是独立文件，不包含在导出的 json 里，必须提醒用户一并带走
  const dir = await getImagesDir()
  alert(
    '备份成功。\n\n' +
      '注意：便签里的图片不在这个备份文件中，它们单独存放在本机目录：\n' +
      `${dir}\n\n` +
      '请把该文件夹一并复制带走，否则换机器恢复后图片将无法显示。'
  )
}

async function manualImport() {
  const merged = await importNotes()
  if (!merged) {
    alert('导入已取消或失败')
    return
  }
  // 重新读取失败时如实提示，避免显示"导入完成"却看不到数据
  if (!(await notesStore.loadNotes())) {
    alert('导入完成，但重新读取数据失败，请重启应用后查看')
    return
  }
  alert(`导入完成，当前共 ${merged.length} 条便签`)
}

// 清理未被任何便签引用的图片文件：先统计给用户看，确认后再真删
async function cleanupImages() {
  // 便签还没成功加载过就不允许清理，避免"读取失败导致便签为空"被误判成没有引用，把图片全删掉
  if (!notesStore.loaded) {
    alert('便签数据尚未成功读取，为避免误删图片，已取消清理')
    return
  }
  const names = notesStore.getReferencedImageNames()
  const preview = await cleanupOrphanImages(names, true)
  if (!preview.ok) {
    alert('统计失败：' + (preview.message || '未知错误'))
    return
  }
  if (preview.count === 0) {
    alert('没有未被引用的图片，无需清理')
    return
  }
  if (!confirm(`将删除 ${preview.count} 个未被任何便签引用的图片（约 ${formatSize(preview.bytes)}），删除后无法恢复，确定吗？`)) {
    return
  }
  const res = await cleanupOrphanImages(names, false)
  if (!res.ok) {
    alert('清理失败：' + (res.message || '未知错误'))
    return
  }
  alert(`已清理 ${res.count} 个图片，释放约 ${formatSize(res.bytes)}${res.failed ? `，${res.failed} 个删除失败` : ''}`)
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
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

/* 数据目录修改 */
.data-dir-edit {
  padding: 0 16px 16px;
}

.data-dir-btn {
  width: 100%;
  padding: 8px 0;
  background: var(--border-light);
  border: none;
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
}

.data-dir-btn:hover {
  background: var(--border-input);
}

.data-dir-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.data-dir-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--border-input);
  border-radius: 6px;
  font-size: 12px;
  color: var(--text-primary);
  background: var(--bg-input);
  outline: none;
}

.data-dir-input:focus {
  border-color: var(--accent);
}

.data-dir-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.dialog-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}

.dialog-btn.cancel {
  background: var(--border-light);
  color: var(--text-secondary);
}

.dialog-btn.confirm {
  background: var(--accent);
  color: #fff;
}
</style>
