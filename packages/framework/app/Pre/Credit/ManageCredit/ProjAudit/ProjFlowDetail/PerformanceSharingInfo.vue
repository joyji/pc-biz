<template>
  <component :is='_renderPerformanceSharingInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import {nextTick, onUnmounted} from "vue";

const props = defineProps(["param", "reading","setReady","bizTypeOnChange","updateOtherInfoProjAssist","clearOtherInfoProjAssist"])
let insThis = {}
insThis.projManageId  = props.param.projManageId ||  props.projManageId
const state = reactive({
    orgNameFull:null,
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

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
  state.orgNameFull = insThis.voInfo.getData().departmentAssistNameFull;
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
                insThis.voInfo.setValue('departmentAssistName', null)
                insThis.voInfo.setValue('departmentAssistId',null)
                props.clearOtherInfoProjAssist&&props.clearOtherInfoProjAssist()
              }}
              onOk={(e, row) => {
                row && insThis.voInfo.setData({
                  projAssistName: row.name,
                  projAssistId: row.id,
                  departmentAssistName: row.orgNameFull.replaceAll('/国耀融汇/国药汇融（上海）医疗科技有限公司/','').replaceAll('/国耀融汇/国耀融汇融资租赁有限公司/','').replaceAll('/国耀融汇/国耀融汇（上海）医疗科技有限公司/',''),
                  departmentAssistId: row.orgId,
                });
                state.orgNameFull = row.orgNameFull;
                props.updateOtherInfoProjAssist&&props.updateOtherInfoProjAssist(row.id,row.name)
              }}
          />
      );
    });
  }
}

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  changeIsPerformanceSharing();
}

const updatePerformanceSharingInfoProjAssistinfo = (projAssistId,projAssistName,departmentAssistId,departmentAssistName) => {
  insThis.voInfo.setData({
    projAssistName: projAssistName,
    projAssistId: projAssistId,
    departmentAssistName: departmentAssistName.match(/([^/]+)\/[^\/]+$/)?departmentAssistName.match(/([^/]+)\/[^\/]+$/)[0]:null,
    departmentAssistId: departmentAssistId,
  });
  state.orgNameFull = departmentAssistName;
}

const clearPerformanceSharingInfoProjAssistinfo = () => {
  insThis.voInfo.setData({
    projAssistName: null,
    projAssistId: null,
    departmentAssistName: null,
    departmentAssistId: null,
  });
  state.orgNameFull = null;
}

const tempSavePerformanceSharingInfo = () => {
  insThis.voInfo.setValue("departmentAssistName",state.orgNameFull)
  nextTick(() => {
    return new Promise((resovle,reject)=>{
      Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
        insThis.voInfo.refresh()
        resovle()
      }).catch(e=>{
        reject(e)
      })
    })
  });
}
const beforeSubmit = async () => {
  insThis.voInfo.setValue("departmentAssistName",state.orgNameFull)
  await nextTick()
  return new Promise(async(resovle,reject)=>{
    return Promise.all([insThis.voInfo.saveData()]).then(r=>{
        insThis.voInfo.refresh()
        resovle()
      }).catch(e=>{
        reject('业绩分成必输项未填写')
      })
  })
}

// 变更 是否业绩分成(是:Y,否:N)
const changeIsPerformanceSharing=()=>{
  if(props.reading){return;}
  if (insThis.voInfo.getValue('isPerformanceSharing') === 'Y'){
    insThis.voInfo.setItemRequired('projAssistName',true)
    insThis.voInfo.setItemRequired('performanceSharingRatio',true)
  } else if (insThis.voInfo.getValue('isPerformanceSharing') === 'N') {
    insThis.voInfo.setItemRequired('projAssistName',false)
    insThis.voInfo.setItemRequired('performanceSharingRatio',false)
    nextTick(() => {
      insThis.voInfo.setValue('projAssistId',null)
      insThis.voInfo.setValue('projAssistName',null)
      insThis.voInfo.setValue('departmentAssistId',null)
      insThis.voInfo.setValue('departmentAssistName',null)
      insThis.voInfo.setValue('departmentAssistNameFull',null)
      insThis.voInfo.setValue('performanceSharingRatio',null)
      state.orgNameFull = null
      props.clearOtherInfoProjAssist&&props.clearOtherInfoProjAssist()
    });
  } else {
    insThis.voInfo.setItemRequired('projAssistName',false)
    insThis.voInfo.setItemRequired('performanceSharingRatio',false)
  }
  insThis.voInfo.setItemOnChange('isPerformanceSharing', (text) => {
    if (text === 'Y'){
      insThis.voInfo.setItemRequired('projAssistName',true)
      insThis.voInfo.setItemRequired('performanceSharingRatio',true)
    } else if (text === 'N') {
      insThis.voInfo.setItemRequired('projAssistName',false)
      insThis.voInfo.setItemRequired('performanceSharingRatio',false)
      nextTick(() => {
        insThis.voInfo.setValue('projAssistId',null)
        insThis.voInfo.setValue('projAssistName',null)
        insThis.voInfo.setValue('departmentAssistId',null)
        insThis.voInfo.setValue('departmentAssistName',null)
        insThis.voInfo.setValue('departmentAssistNameFull',null)
        insThis.voInfo.setValue('performanceSharingRatio',null)
        state.orgNameFull = null
        props.clearOtherInfoProjAssist&&props.clearOtherInfoProjAssist()
      });
    } else {
      insThis.voInfo.setItemRequired('projAssistName',false)
      insThis.voInfo.setItemRequired('performanceSharingRatio',false)
    }
  })
}

const _renderPerformanceSharingInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-PerformanceSharingInfo"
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
  beforeSubmit,tempSavePerformanceSharingInfo,updatePerformanceSharingInfoProjAssistinfo,clearPerformanceSharingInfoProjAssistinfo
})
</script>
<style lang='less'>

</style>
