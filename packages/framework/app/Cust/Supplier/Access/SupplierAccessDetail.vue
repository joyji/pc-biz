<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { Tabs } from "@amix/components";
import SupplierAccessApply from "./SupplierAccessApply.vue"
import SuppMaterialList from "./SuppMaterialList.vue"

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
});

const _render = () => {
  const materialParam = {
    objectId : props.param.suppAccessId,
    objectType : 'Access',
    suppId : props.param.suppId
  };
  const tabsOptions = [
    {
      tab: '供应商准入详情',
      key: 'info',
      content: <SupplierAccessApply param={props.param} readOnly={props.param.readOnly}/>
    },
    {
      tab: '附件一览',
      key: 'task',
      content: <SuppMaterialList readOnly={props.param.readOnly} param = {materialParam}/>
    }
  ]
  return (
      <div>
      <div style={{height:'12px',background:'rgb(244, 245, 249)'}}></div>
        <Tabs options={tabsOptions} />
      </div>
  )
}
</script>