<!--
 * @Author: rhuang
 * @Date: 2022-04-18 15:28:51
 * @LastEditTime: 2023-12-08 10:16:35
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const state = reactive({
  processInstanceId: null
})

_this.operationFunction = [{
  code: 'summary',
  cb: (text, record) => {
    return (<a onClick={() => openWorkflowEditor(record)}>{text}</a>)
  }
}, {
  code: 'button',
  cb: (text, record) => {
    return (<div>
      <EmebedButtonGroup style={{width: '100%', display: 'flex'}}>
        <EmebedButton onClick={() => openProcInstResource(record)}><Icon
            type="Icon-Table-Details-Nomal"/>{langData.base.appframe.common.businessInformation}</EmebedButton>
        <EmebedButton onClick={() => openProcInstSchedule(record)}><Icon
            type="Icon-Btn-Process-4"/>{langData.base.appframe.common.processSchedule}</EmebedButton>
      </EmebedButtonGroup>
    </div>)
  }
}]
const formReady = (dataTable) => {
  _this.voList = dataTable
  dataTable.addButton([{
    name: langData.base.appframe.common.refresh,
    onClick: refresh
  }])

  // dataTable.setColumnTemplate('summary', (text, record, index) => {
  //     return (<a onClick={() => this.openWorkflowEditor(record)}>{text}</a>);
  // });

  // dataTable.setColumnTemplate('button', (text, record) => {
  //     const {langData} = this.props;
  //     return (<div>
  //         <EmebedButtonGroup style={{width: '100%', display: 'flex'}}>
  //             <EmebedButton onClick={() => this.openProcInstResource(record)}><Icon
  //                 type="fa-list-alt"/>{langData.base.appframe.common.businessInformation}</EmebedButton>
  //             <EmebedButton onClick={() => this.openProcInstSchedule(record)}><Icon
  //                 type="Icon-Btn-Process-4"/>{langData.base.appframe.common.processSchedule}</EmebedButton>
  //         </EmebedButtonGroup>
  //     </div>)
  // })
  _this.operationFunction.forEach(item => {
    dataTable.setColumnTemplate(item.code, item.cb)
  })
}

const openProcInstResource = (record) => {
  _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/ProcInstResource', {
    record,
    preId: props.param.__id
  })
}

const openProcInstSchedule = (record) => {
  const url = '/diagram-viewer/index.html?processInstanceId=' +
      record.procId + '&processDefinitionId=' + record.procDefId
  _this.$flexTabs.openIframe(langData.base.appframe.common.viewProcessScheduleChart, url)
}

const openWorkflowEditor = (row) => {
  _this.$flexTabs.open(`${langData.base.appframe.common.processInstanceDetail}:${row.procName}`, 'System/Workflow/Monitor/ProcInstInfo', {
    procId: row.procId
  })
}

const refresh = () => {
  _this.voList.refresh()
}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-MyProcInstList"
          formReady={formReady}
          operationFunction={_this.operationFunction}
      />
  )
}
</script>
<style lang="">

</style>
