<!--
 * @Author: rhuang
 * @Date: 2022-04-14 15:33:14
 * @LastEditTime: 2023-12-07 18:28:19
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: AddUserTaskInfo
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo, Fieldset} from "@amix/components"

const props = defineProps({
  params: Object
})
const state = reactive({})
const _this = getCurrentInstance().proxy
let insThis = {}
onUnmounted(()=>{

})


insThis.taskId = props.params.taskId
insThis.procDefKey = props.params.procDefKey
const formReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const resourceFormReady = (voList) => {
  insThis.voList = voList
}

const resourceDataReady = (voList) => {
  insThis.voList = voList
}

const getTaskInfo = (cb) => {
  const taskInfo = insThis.voInfo.getData()
  if (taskInfo.name === null || taskInfo.candidateType === null) {
    cb('任务基本信息不能为空！', null)
    return
  }
  const resource = insThis.voList.getAllSelectedRows()
  if (resource === null || resource.length === 0) {
    cb('流程资源为空！', null)
    return
  }
  const param = {
    taskInfo,
    resource
  }
  cb('', param)
}

const render = () => {
  return (
      <div>
        <div>
          <Fieldset legend="任务基本信息">
            <DetailInfo
                dataFormId="workflow-AddUserTaskInfo"
                formReady={formReady}
                dataReady={dataReady}
                params={{taskId: insThis.taskId}}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend="流程资源">
            <DataTable
                dataFormId="workflow-WkflResouceList"
                formReady={resourceFormReady}
                dataReady={resourceDataReady}
                params={{taskId: insThis.taskId, procDefKey: insThis.procDefKey, operate: 'addUserTask'}}
                selectionType='multiple'
                // onSelectRow={ insThis.candidateSelect}
                majorKey='resourceId'

            />
          </Fieldset>
        </div>
      </div>

  )
}
</script>
<style lang="">

</style>
