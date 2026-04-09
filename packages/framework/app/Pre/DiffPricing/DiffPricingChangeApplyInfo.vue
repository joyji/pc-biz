<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Notify, rest} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(['id','readOnly','compareL','compareR','compareId','showDiff','dataReady'])

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  props.dataReady&&props.dataReady()
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const refresh = () =>{
  return _this.voInfo.refresh()
}
const getVoInfo = () => {
  return _this.voInfo;
}


const _render = () => {
  return (
      <div key={props.id}>
        <DetailInfo
            dataFormId="diffpricing-ChangeApplyInfo"
            dataReady={dataReady}
            formReady={formReady}
            params={{id: props.id}}
            saveMessageEnable={false}
            reading={props.readOnly}
            compareL={props.compareL}
            compareR={props.compareR}
            compareId={props.compareId}
            contextPath={'pre'}
            showDiff={props.showDiff}
        />
      </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  refresh,
  getVoInfo,
})
</script>
<style lang='less'>

</style>
