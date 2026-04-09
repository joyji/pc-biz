<!--
 * @Author: rhuang
 * @Date: 2022-04-14 17:19:38
 * @LastEditTime: 2023-12-08 11:24:31
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: ForwardNodeInfoList
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  params: Object
})
let insThis = {}
onUnmounted(()=>{

})


insThis.taskId = props.params.taskId
insThis.comment = props.params.comment
const formReady = (voList) => {
  insThis.voList = voList
}

const dataReady = (voList) => {
  insThis.voList = voList
}

const confirm = (cb) => {
  const rows = insThis.voList.getSelectedRows()
  const keys = rows.map(item => item.taskKey)
  const data = {
    keys,
    taskId: insThis.taskId,
    comment: insThis.comment
  }

  _this.$rest.post('/workflow/process/forwardCommit', data).then((res) => {
    cb('', '')
  }).catch((error) => {
    cb(error.message, '')
  })
}

const render = () => {
  return (
      <div>
        <DataTable
            dataFormId="workflow-WorkFlowForwardNodeList"
            formReady={formReady}
            dataReady={dataReady}
            params={{taskId: insThis.taskId}}
            onSelectRow={selectNodeRow}
        />
      </div>
  )
}
</script>
<style lang="">

</style>
