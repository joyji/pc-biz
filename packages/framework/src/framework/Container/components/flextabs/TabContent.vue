<template>
  <div id='tab-contents' :style="{ backgroundColor: tabContentColor }">
    <div
        v-for="tabItem in filteredTabs"
        :key="tabItem.__id"
        :style="{ display: tabItem.show, backgroundColor: tabContentColor }"
        class="tab-content"
    >
      <ComposeCom
          :comProps="tabItem.comProps"
          :tab="tabItem"
          :activeTabId="activeTabId"
          :tabItem="tabItem"
          :refreshId="refreshId"
          :refreshStatus="refreshStatus"
          :refreshParam="refreshParam"
          :menuWidth="menuWidth"
          :dashButton="dashButton"
          :resetDashBtn="handleDashButton"
      />
    </div>
  </div>
</template>

<script lang='jsx' setup>
import {useAppStore} from '@/stores/app'
import {GlobalConfig} from "@amix/components"
import ComposeCom from '../../ComposeCom.vue'
import {getCurrentInstance} from "vue";

defineOptions({
  name: 'TabContent'
})
const _this = getCurrentInstance().proxy;
const store = useAppStore()
const props = defineProps(['activeTabId', 'tabs', 'refreshId', 'refreshStatus', 'refreshParam', 'menuWidth', 'pageType', 'dashButton', 'handleDashButton'])

const tabContentColor = "#FFFFFF";

// 计算属性，用于过滤和显示适当的标签项
const filteredTabs = computed(() => {
  if (!props.tabs || props.tabs.length === 0) return [];

  return props.tabs
      .filter(tabItem => {
        if (props.pageType !== 'tabs') {
          return props.activeTabId === tabItem.__id;
        }
        return true;
      })
      .map(tabItem => ({
        ...tabItem,
        show: props.activeTabId === tabItem.__id ? '' : 'none'
      }));
});
</script>

<style lang='less'>
</style>
