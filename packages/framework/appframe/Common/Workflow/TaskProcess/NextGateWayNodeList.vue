<!--
 * @Author: rhuang
 * @Date: 2022-04-14 17:21:54
 * @LastEditTime: 2023-12-07 18:28:36
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: NextGateWayNodeList
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  params: Object
})
const state = reactive({
  taskName: null,
  taskKey: null,
  userList: null,
  data: new Map()
})
let insThis = {}
onUnmounted(()=>{

})


insThis.taskId = props.params.taskId
insThis.comment = props.params.comment
insThis.nodeList = props.params.nodeList
insThis.seqKey = insThis.nodeList.map(item => item.seqKey)
insThis.seqName = insThis.nodeList.map(item => item.seqName)
insThis.taskKey = insThis.nodeList.map(item => item.taskKey)
insThis.taskName = insThis.nodeList.map(item => item.taskName)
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
  const length = rows.length
  if (rows.length >= 1) {
    state.taskName = rows[length - 1].taskName
    state.taskKey = rows[length - 1].taskKey
    state.userList = rows[length - 1].userList
  } else if (rows.length === 0) {
    state.taskName = null
    state.taskKey = null
    state.userList = null
  }
}

const candidateSelect = (keys, rows) => {
  const rows1 = insThis.volist1.getSelectedRows()
  const idlist = rows.map(item => item.id)
  const map = state.data
  const key = state.taskKey
  map.set(key, rows)
  state.data = map
}

const confirm = (cb) => {
  const rows = insThis.voList.getSelectedRows()
  const taskKeys = rows.map(item => item.taskKey)
  const map = state.data
  const map1 = new Map()
  taskKeys.map(item => map1.set(item, map.get(item)))

  // map转object
  const obj = Object.create(null)
  for (const [k, v] of map1) {
    obj[k] = v
  }
  const selectedSeqKey = rows.map(item => item.seqKey)
  const param = {
    object: obj,
    seqKey: insThis.seqKey,
    selectedSeqKey,
    taskId: insThis.taskId,
    comment: (insThis.comment === null || insThis.comment === '') ? '同意' : insThis.comment
  }

  _this.$rest.post('/workflow/process/commitChose', param).then((res) => {
    cb('', '')
  }).catch((error) => {
    cb(error.message, '')
  })
}

const render = () => {
  const columns = [{
    title: 'seqnkey',
    dataIndex: 'seqKey'
  }, {
    title: '线路名称',
    dataIndex: 'seqName'
  }, {
    title: 'taskKey',
    dataIndex: 'taskKey'
  }, {
    title: '任务名称',
    dataIndex: 'taskName'
  }]

  return (
      <div>
        <div>
          <Fieldset legend="线路选择">
            <DataTable
                dataFormId="workflow-WorkChoseNodeList"
                formReady={formReady}
                dataReady={dataReady}
                onSelectRow={selectNodeRow}
                params={{
                  taskId: insThis.taskId,
                  seqKey: insThis.seqKey,
                  seqName: insThis.seqName,
                  taskKey: insThis.taskKey,
                  taskName: insThis.taskName
                }}
                majorKey='seqKey'
                selectionType='multiple'
            />
          </Fieldset>
        </div>
        <div style={{display: state.taskKey !== null ? 'block' : 'none'}}>
          <Fieldset legend={state.taskName + '候选人选择'}>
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
