<!--
 * @Author: rhuang
 * @Date: 2022-05-09 09:46:40
 * @LastEditTime: 2023-12-08 10:38:36
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import ProcInstNodeList from './ProcInstNodeList'


let _this  = getCurrentInstance().proxy
const formReady = (dataTable) => {
  dataTable.setColumnTemplate('summary', (text, record, index) => {
    return (<a onClick={() => openWorkflowEditor(record)}>{text}</a>)
  })

  dataTable.setColumnTemplate('button', (text, record) => {
    return (
        <div>
          <Button onClick={() => openProcInstSchedule(record)}>
            <Icon type='Icon-Form-Input-Search-Nomal'/>
            {langData.base.appframe.system.theProcessSchedule}
          </Button>
          <Button onClick={() => openTaskList(record)}><Icon type='Icon-Form-Input-Search-Nomal'/>
            {langData.base.appframe.system.theTaskList}
          </Button>
          <Button onClick={() => sysWkflData(record)}><Icon type='Icon-Form-Input-Search-Nomal'/>
            重新同步业务数据
          </Button>
        </div>
    )
  })
}

const openProcInstSchedule = (row) => {
  const url = `/diagram-viewer/index.html?processInstanceId=${row.procId}&processDefinitionId=${row.procDefId}`
  _this.$flexTabs.openIframe(langData.base.appframe.system.checkProcessScheduleChart, url,{},'workflow')
}

const recoverProc = (row) => {
  if (row.WorkflowStatus !== 'finished') {
    _this.$Message.error('未完成的流程无法激活！')
    return
  }
  _this.$openModal(<ProcInstNodeList/>, {
    title: '选择激活节点',
    width: '90%',
    defaultButton: true,
    procId: row.procId,
    onOk: (modal, component, btn) => {
      component.recoverProc((data, optionData, infoType) => {
        if (optionData === '') {
          _this.$Message.info('激活成功！')
        } else {
          _this.$Message.error('激活失败！' + optionData.message)
        }
        btn.setLoading(false)
      })
      modal.close()
    }
  })
}

const copyAndEdit = (row) => {
  // 复制当前model
  _this.$rest.post('/workflow/design/model/' + row.procId + '/copyModel')
      .then((res) => {
        if (res !== null) {
          const url = _this.$rest.getRequestURL(`/modeler.html?modelId=${res}`, true)
          window.open(url)
        }
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const changeFlow = (row) => {
  _this.$rest.post('/workflow/design/model/' + row.procId + '/deployInProc')
      .then((res) => {
        _this.$Notify.success('在途流程应用成功！请刷新流程！')
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const openWorkflowEditor = (row) => {
  _this.$flexTabs.open(`${langData.base.appframe.system.detailsOfTheProcessInstance}:${row.procName}`, 'System/Workflow/Monitor/ProcInstInfo', {
    procId: row.procId
  })
}

const openTaskList = (row) => {
  _this.$flexTabs.open(`${langData.base.appframe.system.theProcessInstance}:[${row.procName}]${langData.base.appframe.system.theTaskList}`, 'System/Workflow/Monitor/ProcInstTaskList', {
    procId: row.procId,
    procDefId: row.procDefId,
    procInstId: row.procInstId
  })
}

const sysWkflData = (row) => {
  _this.$rest.post(`/workflow/manage/sysWkflData/${row.procId}`,undefined,undefined,'workflow')
      .then((res) => {
        _this.$Notify.success('同步成功！')
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })

}


const render = () => {
  return (
      <DataTable
          dataFormId='workflow-ProcInstList'
          formReady={formReady}
          contextPath={"workflow"}
      />
  )
}
</script>
<style lang=''>

</style>
