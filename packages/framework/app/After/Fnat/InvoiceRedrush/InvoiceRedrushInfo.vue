<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(["redrushId"]);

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
        dataFormId="fnat-InvoiceRedrushInfo"
        params={{
          redrushId: props.redrushId,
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
