<!--
 * @Author: rhuang
 * @Date: 2022-04-14 14:55:32
 * @LastEditTime: 2022-04-15 16:50:25
 * @LastEditors: rhuang
 * @Description: SelectBackActivitys
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {DetailInfo, Fieldset} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  params: Object
})
let insThis = {}
onUnmounted(()=>{

})


insThis.taskId = props.params.taksId
insThis.comment = props.params.comment
const formReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const taskformReady = (voList) => {
  insThis.voList = voList
}

const taskdataReady = (voList) => {
  insThis.voList = voList
}

const confirm = (cb) => {
  const data = {
    taskId: insThis.taskId,
    comment: insThis.comment,
    datainfo: insThis.voInfo.getData(),
    datalist: insThis.voList.getSelectedRow()
  }

  _this.$rest.post('/workflow/process/sendBack', data).then((res) => {
    cb('', '')
  }).catch((error) => {
    cb(error.message, '')
  })
}

const render = () => {
  return (
      <div>
        <div>
          <DetailInfo
              dataFormId="workflow-WorkFlowBackFrontInfo"
              formReady={formReady}
              dataReady={dataReady}
              params={{taskId: insThis.taskId}}
          />
        </div>
        <Fieldset legend="退回阶段选择">
          <DataTable
              dataFormId="workflow-WorkFlowBackActivityList"
              formReady={taskformReady}
              dataReady={taskdataReady}
              params={{taskId: insThis.taskId}}
              selectionType='single'
              majorKey='taskKey'
          />
        </Fieldset>
      </div>

  )
}
</script>
<style lang="">

</style>
