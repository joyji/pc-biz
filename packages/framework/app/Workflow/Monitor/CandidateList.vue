<!--
 * @Author: rhuang
 * @Date: 2022-05-09 09:40:15
 * @LastEditTime: 2023-12-07 18:40:10
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Card} from 'ant-design-vue'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object
})
const state = reactive({})

const formReady = (dataTable) => {
  _this.dataTable = dataTable
  _this.dataTable.setColumnTemplate('operate', (text, record, i) => {
    return (
        <div>
          <Button onClick={() => deleteCandidate(record)}><Icon type="gy-delete"/>{langData.base.appframe.system.delete}
          </Button>
        </div>
    )
  })
}

const formReady2 = (dataTable) => {
  _this.dataTable2 = dataTable
  _this.dataTable2.setColumnTemplate('operate', (text, record, i) => {
    return (
        <div>
          <Button onClick={() => deleteCandidateGroup(record)}><Icon
              type="gy-delete"/>{langData.base.appframe.system.delete}</Button>
        </div>
    )
  })
}

const formReady3 = (dataTable) => {
  _this.dataTable3 = dataTable
  _this.dataTable3.setColumnTemplate('operate', (text, record, i) => {
    return (
        <div>
          <Button onClick={() => updateAssignee(record)}><Icon type="gy-delete"/>{langData.base.appframe.system.modifyThe}
          </Button>
        </div>
    )
  })
}

const dataReady = (a) => {
  _this.common = a
}

const listRefresh = () => {
  _this.dataTable && _this.dataTable.refresh()
  _this.dataTable2 && _this.dataTable2.refresh()
  _this.dataTable3 && _this.dataTable3.refresh()
}

const updateAssignee = (record) => {
  const refresh = _this.listRefresh
  console.log(_this.common)
  openUsersModel({dataFormId: 'workflow-WorkflowUsersList'}, (modal, data) => {
    modal.close()
    _this.$rest.post('/workflow/process/changeAssignee', {taskId: state.taskId, userId: data[0].id}).then(() => {
      _this.$Modal.info({
        title: langData.base.appframe.system.returnsTheMessage,
        content: langData.base.appframe.system.handleASuccessful,
        onOk: () => {
          refresh && refresh()
        }
      })
    })
  }, langData.base.appframe.system.modifiedSelectionBox)
}

const deleteCandidateGroup = (record) => {
  const param = {
    ...record,
    taskId: state.taskId
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToRemoveTheCandidateSet}`,
    onOk: () => {
      _this.$rest.post('/workflow/process/deleteCandidateGroup', {taskId: state.taskId, orgId: record.id}, {
        data: _this.$utils.param(params, true),
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest'
        }
      }).then(() => {
        _this.$Message.info(langData.base.appframe.system.deleteSuccess)
        listRefresh()
      }).catch((e) => {
        console.log(e)
      })
    },
    onCancel: () => {

    }
  })
}

const deleteCandidate = (record) => {
  const param = {
    ...record,
    taskId: state.taskId
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete}`,
    onOk: () => {
      _this.$rest.post('/workflow/process/deleteCandidateUser', {taskId: state.taskId, userId: record.id}, {
        data: _this.$utils.param(param),
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        }
      }).then(() => {
        _this.$Message.info(langData.base.appframe.system.deleteSuccess)
        listRefresh()
      }).catch((e) => {
        console.log(e)
      })
    },
    onCancel: () => {

    }
  })
}

const _selectRow = (keys, rows) => {
  _this.rows = rows
}

const openUsersModel = (data, cb, title) => {
  _this.$openModal(<DataTable dataFormId={data.dataFormId} onSelectRow={_selectRow}/>, {
    onOk: (modal) => cb(modal, _this.rows),
    defaultButton: true,
    title
  })
}

const openSubmitDialog = (data, cb, title) => {
  // 打开弹出框
  if (data.dataFormId) {
    // 弹出列表
    _this.$openModal(<DataTable selectionType="multiple" dataFormId={data.dataFormId} onSelectRow={_selectRow}/>, {
      onOk: (modal) => cb(modal, _this.rows),
      defaultButton: true,
      title
    })
  } else {
    // 弹出接口请求
    _this.$openModal(<TaskSelect onSelectRow={_selectRow} procInstId={data.procInstId} rest={rest}/>, {
      onOk: (modal) => cb(modal, _this.rows),
      defaultButton: true,
      title
    })
  }
}

const addCandidate = (res) => {
  console.log(_this.common)
  const refresh = _this.listRefresh
  openSubmitDialog({dataFormId: 'workflow-WorkflowUsersList'}, (modal, data) => {
    let ids = []
    ids = data.map((item) => item.id)
    modal.close()
    _this.$rest.post('/workflow/process/addCandidateUsers',
        {taskId: res.taskId, userIds: ids}).then(() => {
      _this.$Modal.info({
        title: langData.base.appframe.system.returnsTheMessage,
        content: langData.base.appframe.system.handleASuccessful,
        onOk() {
          refresh && refresh()
        }
      })
    }).catch((e) => {
      _this.$Modal.error({
        title: langData.base.appframe.system.addTasksCandidatesFail,
        content: e.message
      })
    })
  }, langData.base.appframe.system.addTheCandidateSelectionBox)
}

const addCandidateGroup = (res) => {
  const refresh = _this.listRefresh
  openSubmitDialog({dataFormId: 'workflow-WorkflowRoleList'}, (modal, data) => {
    let ids = []
    ids = data.map((item) => item.roleId)
    modal.close()
    _this.$rest.post('/workflow/process/addCandidateGroup',
        {taskId: res.taskId, roleIds: ids}).then(() => {
      _this.$Modal.info({
        title: langData.base.appframe.system.returnsTheMessage,
        content: langData.base.appframe.system.handleASuccessful,
        onOk() {
          refresh && refresh()
        }
      })
    })
  }, langData.base.appframe.system.addTheCandidateSelectionBoxCharacters)
}

const render = () => {
  return (
      <div>
        <Card style={{width: '95%'}}>
          <DataTable
              dataFormId="workflow-TaskOwnerList"
              params={{taskId: props.param.taskId}}
              formReady={formReady3}
          />
        </Card>
        <br/>
        <Card title={<Button onClick={() => addCandidate({taskId: state.taskId})}><Icon
            type="Icon-Btn-Edit"/>{langData.base.appframe.system.increase}</Button>} style={{width: '95%'}}>
          <DataTable
              dataFormId="workflow-TaskCandidateList"
              params={{taskId: props.param.taskId}}
              dataReady={dataReady}
              formReady={formReady}
          />
        </Card>
        <br/>
        <Card title={<Button onClick={() => addCandidateGroup({taskId: state.taskId})}><Icon
            type="Icon-Btn-Edit"/>{langData.base.appframe.system.increase}</Button>} style={{width: '95%'}}>
          <DataTable
              dataFormId="workflow-TaskCandidateGroupList"
              params={{taskId: props.param.taskId}}
              formReady={formReady2}
          />
        </Card>
      </div>
  )
}
</script>
<style lang="">

</style>
