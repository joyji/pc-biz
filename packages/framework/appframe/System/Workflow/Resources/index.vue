<!--
 * @Author: rhuang
 * @Date: 2022-05-07 09:31:37
 * @LastEditTime: 2023-12-07 18:41:50
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import ParamsList from './ParamsList'
import ResourceList from './ResourceList'
import WorkflowProcessorConfig from '../../../Common/Workflow/Processor.json'


let _this  = getCurrentInstance().proxy
const state = reactive({
  activeTab: 'resourceList',
  procDefKey: null,
  bomId: null,
  contextPath:null
})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
  _this.voList = voList
}

const selectOneRow = (key, rows) => {
  let row = rows[0];
  
  if (row) {
    let {modelKey} = row;
  let processor = WorkflowProcessorConfig.find(item=>item.key===modelKey)?.['processor'];
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
    state.procDefKey = rows[0].modelKey
    state.bomId = rows[0].bomId
    state.contextPath = contextPath;
  }
}

const render = () => {
  const tabsOptions = [
    {
      tab: langData.base.appframe.system.processResources,
      key: 'resourceList',
      content: <ResourceList
          procDefKey={state.procDefKey}
          activeTab={state.activeTab}
          contextPath={state.contextPath}
      />
    },
    {
      tab: langData.base.appframe.system.processParameters,
      key: 'paramList',
      content: <ParamsList
          procDefKey={state.procDefKey}
          contextPath={state.contextPath}

      />

    }
  ]
  return (
      <div>
        <Row gutter={12}>
          <Col span={10}>
            <DataTable
                dataFormId="workflow-DesignerModelListForParam"
                dataReady={dataReady}
                formReady={formReady}
                canSelect={true}
                onSelectRow={selectOneRow}
            />
          </Col>
          <Col span={14}>
            <Tabs
                // todo 这边加了key，不加key不会重新渲染，应该是ant-design-vue的bug
                key={state.procDefKey}
                options={tabsOptions}
                type='line'
                onTabsChange={(key) => state.activeTab = key}
            />
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="">

</style>
