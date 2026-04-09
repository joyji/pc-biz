<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
const _this = getCurrentInstance().proxy;
const props = defineProps(['equipId']);


const formReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const saveData = (equipId,operationType,modifyFlag) => {
  return _this.voInfo.saveData(null, {equipId,operationType,modifyFlag});
}

const saveDataWithoutValidate = (equipId,operationType,modifyFlag) => {
  return _this.voInfo.saveWithoutValidate(null, {equipId,operationType,modifyFlag});
};

const render = () => {
  return (
      <Fieldset legend={"价格信息"}>
        <DetailInfo
            dataFormId="equip-PriceDetail"
            formReady={formReady}
            params={{equipId : props.equipId}}
            contextPath={'Prod'}
            saveMessageEnable={false}
        />
      </Fieldset>
  );
};

defineExpose({
  saveData,
  saveDataWithoutValidate
})

</script>

<style lang="less"></style>
