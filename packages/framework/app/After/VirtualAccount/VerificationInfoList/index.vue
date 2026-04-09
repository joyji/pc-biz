<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>

const props = defineProps([]);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.setColFixed(["virtualAccountNo","statementNo","receivedAmount",'canUseAmt','contractNo'], 'left');
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <div>
    <DataTable dataFormId="virtualaccount-VerificationInfoList"
      formReady={formReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
    />
  </div>;
}
</script>
