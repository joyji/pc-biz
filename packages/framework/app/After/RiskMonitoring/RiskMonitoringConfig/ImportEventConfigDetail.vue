<template>
  <component :is='_renderImportEventConfigDetail'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

const _this = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function
})

_this.roId = props.id

const formReady = (voinfo) => {
  _this.voinfo = voinfo

  // _this.voinfo.setValueReadonly('riskLevel', false);
  // _this.voinfo.setValueReadonly('keyWord',false)
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', _this.roId)
}

const saveImportEventConfigDetail = (cb) => {
  if (isEmpty(_this.voinfo.getValue('riskLevel')) && isEmpty(_this.voinfo.getValue('keyWord'))) {
    _this.$Message.error('风险等级”和“关键词”至少填写一项');
    return;
  }
  nextTick(() => {
    _this.voInfo.saveData((err, values) => {
      cb(err, values)
    })
  })
}

const isEmpty = (field) => {
  // null、undefined、""
  if ((field ?? '') === '') {
    return true;
  }
  // 空数组
  if (Array.prototype.isPrototypeOf(field) && field.length === 0) {
    return true;
  }
  // 空对象
  if (Object.prototype.isPrototypeOf(field) && Object.keys(field).length === 0) {
    return true;
  }
  return false;
}


const _renderImportEventConfigDetail = () => {
  return (
    <DetailInfo
      dataFormId="riskmonitoring-KeyWordInfo"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
      params={{ id: props.id }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveImportEventConfigDetail
})
</script>
