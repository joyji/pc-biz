<!--
 * @Author: rhuang
 * @Date: 2022-05-06 09:51:11
 * @LastEditTime: 2023-12-07 18:54:20
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Upload} from "@amix/components"

import WorkflowProcessorConfig from "../../../appframe/Common/Workflow/Processor.json";
import AddModelInfo from './AddModelInfo';
import WorkflowMutexList from "./WorkflowMutexList.vue";

let _this  = getCurrentInstance().proxy

const props = defineProps({
  param: Object,
  refresh: Function
})

const state = reactive({
  selectedRows: [],
  loading: false,
  listVM: null,
  dataTable: null
})

const dataReady = (vm) => {
  state.listVM = vm
}

const formReady = (vm) => {
  state.dataTable = vm
  vm.addButton([
    {
      name: langData.base.appframe.system.addModel,
      icon: 'Icon-Btn-Add-2',
      type: 'primary',
      onClick: addModel,
    },
    {
      name: langData.base.appframe.system.deploymentAll,
      onClick: deployAll,
    },
    {
      name: langData.base.appframe.system.batchExport,
      selectBind: true,
      onClick: downloadBatch,
    },{
      name: "互斥流程设置",
      selectBind: true,
      onClick: mutexFlow,
    }
  ])

  vm.addTemplate([
    <Upload
        buttonType
        action={`/workflow/design/fileUploadAdd`}
        onChange={listRefresh}
        multiple={true}
        name={langData.base.appframe.system.bulkImport}
    />
  ])

  vm.setColumnTemplate('button', (text, record, i) => {
    return (
        <div>
          <Button onClick={() => openWorkflowEditor(record)}>
            <Icon type="Icon-Btn-Edit"/>
            {langData.base.appframe.system.processDesign}
          </Button>
          <Dropdown
              overlay={
                <Menu>
                  <MenuItem>
                    <Button onClick={() => deploy(vm, record)}>
                      <Icon type="Icon-Step-Done-Nomal"/>
                      {langData.base.appframe.system.deployment}
                    </Button>
                  </MenuItem>
                  <MenuItem>
                    <Button onClick={() => deployUpgrade(vm, record)}>
                      <Icon type="Icon-Step-Done-Nomal"/>
                      {langData.base.appframe.system.mandatoryUpdateDeployment}
                    </Button>
                  </MenuItem>
                  <MenuItem>
                    <Button onClick={() => start(record)}>
                      <Icon type="Icon-Step-Done-Nomal"/>
                      {langData.base.appframe.system.testStart}
                    </Button>
                  </MenuItem>
                  <MenuItem>
                    <Upload
                        action={`/workflow/design/fileUploadUpdate/${record.id}`}
                        onChange={upload}
                        name={langData.base.appframe.system.import}
                    />
                  </MenuItem>
                  <MenuItem>
                    <Button onClick={() => download(record)}>
                      <Icon type="Icon-Btn-Download-4"/>
                      {langData.base.appframe.system.export}
                    </Button>
                  </MenuItem>
                  <MenuItem>
                    <Button onClick={() => deleteModel(record)}>
                      <Icon type="gy-delete"/>
                      {langData.base.appframe.system.delete}
                    </Button>
                  </MenuItem>
                </Menu>
              }
          >
            <Button>
              <Icon type="Icon-Menu-Setting"/>
              {langData.base.appframe.system.operation}
            </Button>
          </Dropdown>
        </div>
    )
  })

  vm.setColumnTemplate('name', (value, record, index) => {
    return (
        <a style={{cursor:'pointer'}} onClick={() => updateModel(record)}>{value}</a>
    )
  })
}

const deploy = (vm, row) => {
  _this.$rest
      .post(`/workflow/design/model/${row.id}/deploy`)
      .then((res) => {
        if (res !== null) {
          _this.$Notify.success(langData.base.appframe.system.deploymentSuccessful)
        }
      })
      .catch((res) => {
        _this.$Notify.error(res.message)
      })
}

const deployAll = () => {
  _this.$Modal.confirm({
    title: '部署所有模型提示信息',
    content: '是否部署所有流程模型？',
    onOk() {
      state.loading = true
      _this.$rest
          .get(`/workflow/design/deployAll`)
          .then((res) => {
            if (res !== null) {
              _this.$Notify.success(langData.base.appframe.system.deploymentSuccessful)
            }
            state.loading = false
          })
          .catch((res) => {
            state.loading = false
            _this.$Modal.info({
              title: '部署所有模型提示信息',
              content: res.message,
            })
          })
    },
    onCancel() {
    },
  })
}

const deployUpgrade = (dataTable, row) => {
  
  _this.$Modal.confirm({
    title: langData.base.appframe.system.carefulOperation,
    content: langData.base.appframe.system.actionWill,
    onOk() {
      _this.$Modal.confirm({
        title: langData.base.appframe.system.confirmAgain,
        content: langData.base.appframe.system.newVersionOfProcessDesignTaskNodeDefinitionOfHasComeAfterModified,
        onOk() {
          doDeployUpgrade(row)
        },
        onCancel() {
        },
      })
    },
    onCancel() {
    },
  })
}

const doDeployUpgrade = (row) => {
  let {modelKey,id} = row;
  _this.$rest.post("/workflow/design/model/" + id + "/deployUpgrade")
      .then((res) => {
        if (res !== null) {
          _this.$Notify.success(langData.base.appframe.system.mandatoryUpdateDeploymentIsSuccessful)
        }
      }).catch((res) => {
    _this.$Notify.error(res.message)
  })
}

const formReady1 = (formList) => {
  _this.formList = formList
}

const formatGroupName = (voList, dataList, subList) => {
  let groupName = langData.base.appframe.showCase.noGroup
  const warningLevel = subList[0].warningLevel
  const dicts = _this.formList.getColumnDict('warningLevel')
  const foundDict = dicts.find(item => item.code === warningLevel);
  if (foundDict) {
    groupName = foundDict.name;
  }
  let groupHeader = <span>{langData.base.appframe.showCase.noGroup}</span>
  if (groupName) {
    if (groupName === '阻断') {
      groupHeader =
          <span style={{color: '#e63f24'}}>{groupName}<i style={{color: '#001529'}}>({subList.length})</i></span>
    }
    if (groupName === '警告') {
      groupHeader =
          <span style={{color: '#ff8712'}}>{groupName}<i style={{color: '#001529'}}>({subList.length})</i></span>
    }
    if (groupName === '提示') {
      groupHeader =
          <span style={{color: '#3078d7'}}>{groupName}<i style={{color: '#001529'}}>({subList.length})</i></span>
    }
  }
  return groupHeader
}

const start = (row) => {

  _this.$rest.get("/workflow/demo/model/start/" + row.modelKey).then((res) => {
    if (res !== null) {
      _this.$Notify.success(langData.base.appframe.system.startUpSuccess)
    } else {
      _this.$Notify.error(langData.base.appframe.system.bootFailure)
    }
  })
}


const upload = (fileStatus) => {
  if (fileStatus === "done") {
    _this.$Modal.info({
      title: langData.base.appframe.system.uploadResult,
      content: langData.base.appframe.system.uploadedSuccessful
    })
    listRefresh()
  } else if (fileStatus === "uploading") {
    console.log('uploading')
  } else {
    _this.$Modal.info({
      title: langData.base.appframe.system.uploadResult,
      content: langData.base.appframe.system.uploadFailed
    })
  }
}


const download = (row) => {
  const url = _this.$rest.getRequestURL(`/workflow/design/export/${row.id}`)
  window.open(url)
}

const downloadBatch = () => {
  const preDownModelIds = []
  state.selectedRows.forEach((pd) => {
    preDownModelIds.push(pd.id)
  })

  const fullURL = _this.$rest.getRequestURL(`/workflow/design/exportBatch?`)
  const queryStr = preDownModelIds.map(item => "&modelIds=" + item).join("&")
  window.open(fullURL + queryStr)
}

const downloadAll = () => {
  const url = _this.$rest.getRequestURL(`/workflow/design/exportAllModel`)
  window.open(url)
}

const addModel = () => {
  _this.$openModal(<AddModelInfo />, {
    defaultButton: true,
    title: "新增流程模型",
    // modelId: "1",
    onOk(modal, component, button) {
      component.saveInfo((err, value) => {
        if (!err) {
          _this.$Message.info('模型添加成功')
          modal.close();
        } else {
          _this.$Message.error(value)
        }
      });
    },
    onCancel: (a, b) => { },
  });
}



const mutexFlow = () => {
  let selectRows = state.dataTable.getSelectedRows();
  if (selectRows.length != 1) {
    _this.$Message.error("请选择一个流程！");
    return;
  }
  console.log("xxxx",selectRows[0].modelKey);
  _this.$openModal(<WorkflowMutexList param = {{key: selectRows[0].modelKey} }/>, {
    defaultButton: true,
    title: "互斥流程设置",
    key: selectRows[0].modelKey,
    onOk(modal, component, button) {
      modal.close();
    },
    onCancel: (a, b) => { },
  });
}


const updateModel = (record) => {
  const modelId=record.id;
  _this.$openModal(<AddModelInfo />, {
    defaultButton: true,
    title: "修改流程模型",
    modelId: modelId,
    onOk(modal, component, button) {
      component.saveInfo((err, value) => {
        if (!err) {
          _this.$Message.info('模型修改成功')
          modal.close();
          listRefresh();
        } else {
          _this.$Message.error(value)
        }
      });
    },
    onCancel: (a, b) => { },
  });
}

const deleteModel = (row) => {
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', row.name)}`,
    onOk: () => {
      _this.$rest.post(`/workflow/design/deleteModel/${row.id}`).then(() => {
        _this.$Message.info(langData.base.appframe.system.modelCanSuccessfulRemove)
      }).then(() => {
        listRefresh()
      })
    },
    onCancel: () => {
    },
  })
}

const openWorkflowEditor = (row) => {
  const url = _this.$rest.getRequestURL(`/modeler.html?modelId=${row.id}`, true)
  window.open(url)
}

const openModelManage = (row) => {
  _this.$flexTabs?.open?.(langData.base.appframe.system.processEdit, 'ShowCase/Workflow/ModelManage', {
    modelId: row.id,
    modelKey: row.modelKey
  })
}

const refresh = () => {
  const {refresh} = props
  refresh && refresh()
}

const listRefresh = () => {
  state.listVM && state.listVM.refresh()
}

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-DesignerModelList"
          dataReady={dataReady}
          formReady={formReady}
          selectionType="multiple"
          onSelectRow={(k, rows) => state.selectedRows = rows}
          autoScroll={true}
          pageSize={20}
      />
  )
}
</script>
<style lang="">
</style>
