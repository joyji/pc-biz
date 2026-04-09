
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
  _this.voList.setColumnTemplate('summary', (value, record, index) => {
    return (
        <a onClick={() => openProcInstResource(record)}>{value}</a>
    )
  })
}

const openProcInstResource = (record) => {
  _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/ProcInstResource', {
    record,
    preId: props.param.__id,
    showSignComment: false
  })
}


const render = () => {
  return (
      <div>
        <Fieldset legend={'租前'}  >
          <DataTable
              dataFormId="workflow-RelationPreProcList"
              params={{procId: props.param.procId,taskId:props.param.record.taskId,serverId :"biz-mlease-pre"}}
              formReady={formReady}
              simpleTable={true}
              contextPath={'workflow'}
          />
        </Fieldset>
        <Fieldset legend={'租中'}  >
          <DataTable
              dataFormId="workflow-RelationMidProcList"
              params={{procId: props.param.procId,taskId:props.param.record.taskId,serverId :"biz-mlease-mid"}}
              formReady={formReady}
              simpleTable={true}
              contextPath={'workflow'}
          />
        </Fieldset>
        <Fieldset legend={'租后'}  >
          <DataTable
              dataFormId="workflow-RelationAfterProcList"
              params={{procId: props.param.procId,taskId:props.param.record.taskId,serverId :"biz-lease-after"}}
              simpleTable={true}
              formReady={formReady}
              contextPath={'workflow'}
          />
        </Fieldset>
        <Fieldset legend={'客户'}  >
          <DataTable
              dataFormId="workflow-RelationCustProcList"
              params={{procId: props.param.procId,taskId:props.param.record.taskId,serverId :"biz-lease-cust"}}
              simpleTable={true}
              formReady={formReady}
              contextPath={'workflow'}
          />
        </Fieldset>
        <Fieldset legend={'其他'}  >
          <DataTable
              dataFormId="workflow-RelationOtherProcList"
              params={{procId: props.param.procId,taskId:props.param.record.taskId}}
              simpleTable={true}
              formReady={formReady}
              contextPath={'workflow'}
          />
        </Fieldset>
      </div>
  )
}
</script>
<style lang="">

</style>
