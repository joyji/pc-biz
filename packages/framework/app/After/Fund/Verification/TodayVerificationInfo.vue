<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

const props = defineProps([]);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
};

const dataReady = (voList) => {
  _this.voList = voList;
};


const render = () => {
  return (
    <div>
      <DataTable
        dataFormId="fund-TodayAutoVerificationList"
        params={{
        }}
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
      />
    </div>
  );
};

defineExpose({
});
</script>
