<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
const COMPONENT_NAME = 'RoPrintCom'
defineOptions({
  name: COMPONENT_NAME
})

const _this = getCurrentInstance().proxy
const props = defineProps({
  callback: Function,
  filterColumns: Array
})

const state = reactive({})

const instances = ref([]);
const hasRequest = ref(false);

const addInstance = (id) => {
  hasRequest.value = true;
  instances.value.push(id);
};

const removeInstance = (id) => {
  instances.value = instances.value.filter((i) => i !== id);
  callBackFuc();
};

const callBackFuc = () => {
  if (instances.value.length === 0) {
    if (!flag.value) {
      flag.value = true;
      props?.callback();
    }
  }
};

const flag = ref(false);

provide('printCompose', {
  isPrint: true,
  addInstance,
  removeInstance,
  filterColumns: props.filterColumns
})

const render = () => {
  return (
      <div>
        {_this.$slots.default && _this.$slots.default()}
      </div>
  )
}
</script>

<style lang="less">
</style>
