<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { Tabs } from "@amix/components";
import EquipTable from "./EquipTable.vue"
import EquipFlowRecordList from "./EquipFlowRecordList.vue"

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
});

const _render = () => {
  const tabsOptions = [
    {
      tab: '设备台账',
      key: 'info',
      content: <EquipTable param={props.param}/>
    },
    {
      tab: '设备流程记录',
      key: 'task',
      content: <EquipFlowRecordList param={props.param}/>
    }
  ]
  return (
      <div>
        <Tabs options={tabsOptions} />
      </div>
  )
}
</script>