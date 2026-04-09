<!--
 * @Author: xhan4
 * @Date: 2022-05-19 17:47:10
 * @LastEditTime: 2023-12-13 14:39:47
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DictItemInfo
-->
<template>
  <component :is="_renderDictItemInfo"/>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  dictCode: String,
  dictItemCode: String,
  refresh: Function
})

_this.roDictCode = props.dictCode
_this.roDictItemCode = props.dictItemCode

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (_this.roDictItemCode) {
    _this.voInfo.setValueReadonly('code', true)
  } else {
    _this.voInfo.setValue('status', '1')
  }
  _this.voInfo.setValue('dictCode', _this.roDictCode)
}

const dictItemInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      props.refresh();
    }
    cb(err, values)
  })
}

const _renderDictItemInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="system-DictItemInfo"
            dataReady={dataReady}
            params={{dictCode: _this.roDictCode, dictItemCode: _this.roDictItemCode}}
        />
      </div>

  )
}
defineExpose({
  dictItemInfoSave
})
</script>
<style lang="less">

</style>
