<template>
  <component :is='_renderOtherInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","updatePerformanceSharingInfoProjAssistinfo","clearPerformanceSharingInfoProjAssistinfo"])

_this.projManageId  = props.param.projManageId ||  props.projManageId
const state = reactive({
    readOnly:props.reading
})
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  if(!state.readOnly){
    _this.voInfo.setItemSuffix('projAssistName', () => {
      return (
        <DataTablePicker
          dataFormId="creditconfig-credit_pickUser"
          contextPath="config"
          pageSize={10}
          title = '请选择协办人'
          showClearBtn={!state.readOnly}
          clear={()=>{
            _this.voInfo.setValue('projAssistName', null)
            _this.voInfo.setValue('projAssistId',null)
            props.clearPerformanceSharingInfoProjAssistinfo&&props.clearPerformanceSharingInfoProjAssistinfo()
          }}
          onOk={(e, row) => {
            row && _this.voInfo.setData({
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
    Promise.all([_this.voInfo.saveWithoutValidate()]).then(r=>{
      _this.voInfo.refresh()
      resovle()
    }).catch(e=>{
      _this.voInfo.refresh()
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveData()]).then(r=>{
      _this.voInfo.refresh()
      resovle()
    }).catch(e=>{
      _this.voInfo.refresh()
      reject(e)
    })
  })
}

const updateOtherInfoProjAssist = (projAssistId,projAssistName) => {
  _this.voInfo.setData({
    projAssistName: projAssistName,
    projAssistId: projAssistId,
  });
}

const clearOtherInfoProjAssist = () => {
  _this.voInfo?.setData({
    projAssistName: null,
    projAssistId: null,
  });
}

const _renderOtherInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-CopyOtherInfo"
          dataReady={dataReady}
          saveMessageEnable={false}
          formReady={formReady}
          params={{projManageId  :_this.projManageId }}
          reading={props.reading}
          contextPath={'pre'}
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
