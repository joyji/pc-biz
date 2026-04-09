<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
const _this = getCurrentInstance().proxy;

const props = defineProps(['id']);

const state = reactive({
  id: props.id ? props.id : ''
});

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
}

const render = () => {
  return (
    <div>
      <DataTable 
        dataFormId="virtualaccount-VirtualAccountRelatedDetailList"
        formReady={formReady}
        contextPath="after"
        params={{id: state.id}}
      />
    </div>
  );
}
</script>
