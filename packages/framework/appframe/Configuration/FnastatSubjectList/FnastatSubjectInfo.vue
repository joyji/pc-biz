<!--
 * @Author: xhan4
 * @Date: 2022-05-13 15:52:47
 * @LastEditTime: 2022-05-13 16:00:51
 * @LastEditors: xhan4
 * @Description: FnastatSubjectInfo
-->
<template>
  <component :is="_renderFnastatSubjectInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  subjectId: String,
  refresh: Function,
  fnastatDefId: String
})
const state = reactive({
  subjectId: props.subjectId ? props.subjectId : null
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  if (props.fnastatDefId) {
    _this.voInfo.setValue('fnastatDefId', props.fnastatDefId)
  }
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (props.fnastatDefId) {
    _this.voInfo.setValue('fnastatDefId', props.fnastatDefId)
  }
}

const saveData = (cb) => {
  return _this.voInfo && _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.info(langData.base.appframe.configuration.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderFnastatSubjectInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="configuration-FnastatSubjectInfo"
            params={{fnastatDefId: props.fnastatDefId, subjectId: state.subjectId}}
            formReady={formReady}
            // dataReady={dataReady}
        />
      </div>
  )
}

defineExpose({
  saveData
})
</script>
<style lang="less">

</style>
