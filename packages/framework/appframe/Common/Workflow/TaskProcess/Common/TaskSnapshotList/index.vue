<!--
 * @Author: rhuang
 * @Date: 2022-04-21 17:42:40
 * @LastEditTime: 2022-05-10 09:54:03
 * @LastEditors: rhuang
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Button} from "@amix/components"

const props = defineProps({
  param: Object,
})
const attrs = useAttrs()
console.log(attrs)
const _this = getCurrentInstance().proxy
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('operate', (text, record, i) => {
        return (
            <div>
              <Button style={{border: '0px'}} icon={'container'}
                      onClick={() => showSnapshot(record)}>
              </Button>
            </div>)
      }
  )
}

const showSnapshot = (record) => {
  const url = 'Lease/Common/SnapShot/SnapshotProcessor'
  _this.resourceUrl = `/workflow/resource/histTaskResource/${record.taskId}`
  _this.summaryUrl = `/snapshot/workflow/query/workflowTask/${record.taskId}`
  _this.$flexTabs.open('快照信息', url, {
    resourceUrl: _this.resourceUrl,
    summaryUrl: _this.summaryUrl,
    taskDefKey: record.taskDefKey,
    taskId: record.taskId,
    procId: props.param.procId
  })
}

const render = () => {
  return (
      <div>
        <DataTable
            dataFormId="workflow-TaskSnapshotList"
            params={{procId: props.param.procId}}
            formReady={formReady}
        />
      </div>
  )
}
</script>
<style lang="">

</style>
