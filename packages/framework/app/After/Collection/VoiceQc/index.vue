<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps([]);

const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: "导出",
      icon: "Icon-Btn-Download-4",
      permissionCode: "B189",
      onClick: exportExcel,
    },
  ]);
};

const exportExcel = () => {
  _this.volist.exportExcel(true, "语音质检管理.xlsx");
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-VoiceQualifiedCheckList"
        formReady={formReady}
        contextPath="after"
        pageSize={20} 
        autoScroll={true}
      />
    </div>
  );
};
</script>
