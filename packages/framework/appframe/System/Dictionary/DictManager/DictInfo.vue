<!--
 * @Author: xhan4
 * @Date: 2022-05-19 17:41:16
 * @LastEditTime: 2023-12-13 14:39:51
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DictInfo
-->
<template>
  <component :is='_renderDictInfo'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  refresh: Object,
  dictCode: String,
  dictCategory: String
})

_this.roDictCode = null
_this.roDictCategory = 'OTHER'

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (_this.roDictCode) {
    _this.voInfo.setValueReadonly('code', true)
  } else {
    _this.voInfo.setValue('categoryCode', _this.roDictCategory)
  }
}

const dictInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      props.refresh();
    }
    cb(err, values)
  })
}

const _renderDictInfo = () => {
  _this.roDictCode = props.dictCode
  if (props.roDictCategory === '_ALL_') {
    _this.roDictCategory = 'OTHER'
  } else {
    _this.roDictCategory = props.dictCategory
  }

  return (
      <div>
        <DetailInfo
            dataFormId="system-DictInfo"
            dataReady={dataReady}
            params={{dictCode: _this.roDictCode}}
            disabledContainer={true}
        />
      </div>
  )
}
defineExpose({
  dictInfoSave
})
</script>
<style lang='less'>

</style>
