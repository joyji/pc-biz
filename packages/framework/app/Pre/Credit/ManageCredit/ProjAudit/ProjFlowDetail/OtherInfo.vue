<template>
  <component :is='_renderOtherInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import {onUnmounted} from "vue";

const props = defineProps(["param", "reading","updatePerformanceSharingInfoProjAssistinfo","clearPerformanceSharingInfoProjAssistinfo"])
let insThis = {}
insThis.projManageId  = props.param.projManageId ||  props.projManageId
const state = reactive({
    readOnly:props.reading
})

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
  if(!state.readOnly){
    insThis.voInfo.setItemSuffix('projAssistName', () => {
      return (
        <DataTablePicker
          dataFormId="creditconfig-credit_pickUser"
          contextPath="config"
          pageSize={10}
          title = '请选择协办人'
          showClearBtn={!state.readOnly}
          clear={()=>{
            insThis.voInfo.setValue('projAssistName', null)
            insThis.voInfo.setValue('projAssistId',null)
            props.clearPerformanceSharingInfoProjAssistinfo&&props.clearPerformanceSharingInfoProjAssistinfo()
          }}
          onOk={(e, row) => {
            row && insThis.voInfo.setData({
              projAssistName: row.name,
              projAssistId: row.id,
            });
            props.updatePerformanceSharingInfoProjAssistinfo&&props.updatePerformanceSharingInfoProjAssistinfo(row.id,row.name,row.orgId,row.orgNameFull)
          }}
        />
      );
    });
  }
  
}

const tempSaveOtherInfo = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
      insThis.voInfo.refresh()
      resovle()
    }).catch(e=>{
      insThis.voInfo.refresh()
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveData()]).then(r=>{
      insThis.voInfo.refresh()
      resovle()
    }).catch(e=>{
      insThis.voInfo.refresh()
      reject(e)
    })
  })
}

const updateOtherInfoProjAssist = (projAssistId,projAssistName) => {
  insThis.voInfo.setData({
    projAssistName: projAssistName,
    projAssistId: projAssistId,
  });
}

const clearOtherInfoProjAssist = () => {
  insThis.voInfo?.setData({
    projAssistName: null,
    projAssistId: null,
  });
}

const _renderOtherInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-OtherInfo"
          dataReady={dataReady}
          saveMessageEnable={false}
          formReady={formReady}
          params={{projManageId  :insThis.projManageId ,
            taskDefKey:props.param?.workflowTask?.taskDefKey}}
          reading={props.reading}
          contextPath = {'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  beforeSubmit,tempSaveOtherInfo,updateOtherInfoProjAssist,clearOtherInfoProjAssist
})
</script>
<style lang='less'>

</style>
