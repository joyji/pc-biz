<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import {onUnmounted} from "vue";
const { formatDate } = utils;
import {cache, utils} from '@amix/tools'
const props = defineProps(["param","readly"])
const state = reactive({
});
const user = cache.getUser();
let _this  = getCurrentInstance().proxy
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      name: "导出",
      icon: "Icon-Form-Add-Nomal",
      permissionCode: 'D334',
      onClick: uploadExcel,
    }
      ])
};
const dataReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.totalFooter(null,["quantity","buyTotalPrice","discountedTotlePrice","useMoney","noUseMoney"])
};


const uploadExcel = ()=>{
  const dateStr = formatDate(new Date(), 'yyyy-MM-dd');
  insThis.voList.exportExcel(true,'纯回审核租赁物池列表'+dateStr);
}

const _render = () => {
  return (
      <DataTable
          dataFormId="backleaser-PureLeaseBackList"
          formReady={formReady}
          dataReady={dataReady}
          autoScroll={true}
          pageSize={20}
          contextPath={"prod"}
          showToolTip={false}
      />
  );
};

defineExpose({
  // 暴露方法供父组件调用
})
</script>
<style lang="less"></style>