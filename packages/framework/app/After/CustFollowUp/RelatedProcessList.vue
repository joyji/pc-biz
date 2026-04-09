<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param"]);
const _this = getCurrentInstance().proxy;

const render = () => {
  return (
    <div>
      <div style="color:red;font-weight: bold; margin-right: 20px;">{'合同管理《相关流程》未开发完成，后续再完善'}</div>
    </div>
  );
};
defineExpose({});
</script>
