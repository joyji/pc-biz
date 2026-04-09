<!--
 * @Author: rhuang
 * @Date: 2022-04-14 14:40:24
 * @LastEditTime: 2022-04-14 15:22:30
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Fieldset} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  params: Object

})

const state = reactive({
  taskKey: null,
  userList: null,
  data: new Map()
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
  const data = insThis.voList.getData()
  data && insThis.voList.setSelectedRows([].concat(data[0]))
}

const candidateformReady = (volist1) => {
  insThis.volist1 = volist1
}

const candidatedataReady = (volist1) => {
  insThis.volist1 = volist1
  const taskKey = state.taskKey
  const map = state.data
  let data
  if (map === null) {
    insThis.volist1.setSelectedRows(null)
    return
  }
  map.forEach(function (value, key, map) {
    if (key === taskKey) {
      data = value
    }
  })
  insThis.volist1.setSelectedRows(data)
}

const selectNodeRow = (keys, rows) => {
  if (rows.length === 1) {
    state.taskKey = rows[0].taskKey
    state.userList = rows[0].userList
  } else {
    state.taskKey = null
    state.userList = null
  }
}

const candidateSelect = (keys, rows) => {
  const map = state.data
  const key = state.taskKey
  map.set(key, rows)
  state.data = map
}

const confirm = (cb) => {
  const map = state.data
  // map转object
  const obj = Object.create(null)
  for (const [k, v] of map) {
    obj[k] = v
  }
  const data = {
    object: obj,
    taskId: insThis.taskId,
    comment: insThis.comment
  }

  _this.$rest.post('/workflow/process/assignCommit', data).then((res) => {
    cb('', '')
  }).catch((error) => {
    cb(error.message, '')
  })
}

const render = () => {
  return (
      <div>
        <div>
          <DataTable
              dataFormId="workflow-WorkFlowNextNodeList"
              formReady={formReady}
              dataReady={dataReady}
              params={{taskId: insThis.taskId}}
              onSelectRow={selectNodeRow}
          />
        </div>
        <div style={{display: state.taskKey !== null ? 'block' : 'none'}}>
          <Fieldset legend="候选人选择">
            <DataTable
                dataFormId="workflow-WorkFlowTaskCandidataUserList"
                formReady={candidateformReady}
                dataReady={candidatedataReady}
                onSelectRow={candidateSelect}
                params={{
                  users: (state.userList === null || state.userList === 0) ? ['0'] : state.userList
                }}
                selectionType='single'
                majorKey='id'
            />
          </Fieldset>
        </div>
      </div>

  )
}
</script>
<style lang="">

</style>
