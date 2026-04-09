<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { Tabs } from "@amix/components";
import SupplierCooperationSignApply from "./SupplierCooperationSignApply.vue"
import SuppMaterialList from "../Access/SuppMaterialList.vue"

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
});

const _render = () => {
  const materialParam = {
    objectId : props.param.suppCoopSignId,
    objectType : 'CoopSign'
  };
  const tabsOptions = [
    {
      tab: '供应商准入详情',
      key: 'info',
      content: <SupplierCooperationSignApply param={props.param}/>
    },
    {
      tab: '附件一览',
      key: 'task',
      content: <SuppMaterialList readOnly={props.param.readOnly} param = {materialParam}/>
    }
  ]
  return (
      <div>
        <Tabs options={tabsOptions} />
      </div>
  )
}
</script>