<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
});
const state = reactive({});

onMounted(() => {});

const render = () => {
  return (
    <div>
      <h2 style={{ color: "red" }}>
        TODO: 该页面显示合同台账，合同的风险信息
      </h2>
    </div>
  );
};
</script>
<style lang="less"></style>
