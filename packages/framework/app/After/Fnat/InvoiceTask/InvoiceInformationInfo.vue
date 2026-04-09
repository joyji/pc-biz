<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(["invoiceId"]);

const state = reactive({});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const saveData = ()=>{
  return _this.voInfo.saveData();
}

const _render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="fnat-InvoiceInformationInfo"
        params={{
          invoiceId: props.invoiceId,
        }}
        formReady={formReady}
        contextPath="after"
        saveMessageEnable={false}
      />
    </div>
  );
};

defineExpose({saveData});
</script>
