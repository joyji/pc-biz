<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>
const props = defineProps(['specialEventId','suppId'])
const _this = getCurrentInstance().proxy;

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setValue("suppId",props.suppId)
}

const saveInfo = (cb) => {
  return _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  });
}


const render = () => {
  return (
      <DetailInfo
          dataFormId="supplier-AddSpecialEventPicker"
          params={{specialEventId: props.specialEventId}}
          formReady={formReady}
          disabledContainer={true}
          contextPath={'cust'}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="less">

</style>
