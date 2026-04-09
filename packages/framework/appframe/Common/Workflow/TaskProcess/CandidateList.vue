<!--
 * @Author: rhuang
 * @Date: 2022-04-14 17:15:16
 * @LastEditTime: 2022-04-15 16:47:07
 * @LastEditors: rhuang
 * @Description: CandidateList
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
const props = defineProps({
  params: Object
})
const state = reactive({})
const _this = getCurrentInstance().proxy
let insThis = {}
onUnmounted(()=>{

})


insThis.taskId = props.params.taskId
insThis.candidateType = props.params.taskInfo.candidateType
const formReady = (voList) => {
  insThis.voList = voList
}

const dataReady = (voList) => {
  insThis.voList = voList
}

const candidateformReady = (volist1) => {
  insThis.volist1 = volist1
}

const candidatedataReady = (volist1) => {
  insThis.volist1 = volist1
}

const groupformReady = (volist2) => {
  insThis.volist2 = volist2
}

const groupdataReady = (volist2) => {
  insThis.volist2 = volist2
}

const getUsers = (cb) => {
  let users = null
  if (insThis.candidateType === 'assignee') {
    users = insThis.voList.getSelectedRows()
  } else if (insThis.candidateType === 'candidateUsers') {
    users = insThis.volist1.getSelectedRows()
  } else if (insThis.candidateType === 'candidateGroups') {
    users = insThis.volist2.getSelectedRows()
  }

  if (users === null || users.length === 0) {
    cb('受理人员为空！', null)
  } else {
    cb(null, users)
  }
}

const render = () => {
  return (
      <div>
        <div style={{display: insThis.candidateType === 'assignee' ? 'block' : 'none'}}>
          <Fieldset legend="指定受理人选择">
            <DataTable
                dataFormId="workflow-UserOrgList"
                formReady={formReady}
                dataReady={dataReady}
                params={{taskId: insThis.taskId}}

            />
          </Fieldset>
        </div>
        <div style={{display: insThis.candidateType === 'candidateUsers' ? 'block' : 'none'}}>
          <Fieldset legend="候选人选择">
            <DataTable
                dataFormId="workflow-UserOrgList"
                formReady={candidateformReady}
                dataReady={candidatedataReady}
                params={{taskId: insThis.taskId}}
                selectionType='multiple'
            />
          </Fieldset>
        </div>
        <div style={{display: insThis.candidateType === 'candidateGroups' ? 'block' : 'none'}}>
          <Fieldset legend="候选选择">
            <DataTable
                dataFormId="workflow-WorkflowRoleList"
                formReady={groupformReady}
                dataReady={groupdataReady}
                params={{taskId: insThis.taskId}}
                selectionType='multiple'
            />
          </Fieldset>
        </div>
      </div>

  )
}
</script>
<style lang="">

</style>
