<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components";
import ExportedTaskList from './ExportedTaskList.vue'
import ExportingTaskList from './ExportingTaskList.vue'

const props = defineProps(['param']);

const exportingTaskListRef = ref()

const exportedTaskListRef = ref()

const tabsOptions = ref([
  {
    tab: '正在导出',
    key: 1,
    content: <ExportingTaskList ref={exportingTaskListRef} />
  },
  {
    tab: '导出完成',
    key: 2,
    content: <ExportedTaskList ref={exportedTaskListRef} />
  }
])

const onTabsChange = (key) => {
  if (key === 1) exportingTaskListRef.value._this.volist.refresh()
  if (key === 2) exportedTaskListRef.value._this.volist.refresh()
}

const _render = () => {
  return (
      <div>
        <Tabs options={tabsOptions} onTabsChange={onTabsChange} forceRender={true} />
      </div>

  )
}
</script>
