<template>
  <component :is='_renderDataFormConfig'></component>
</template>

<script lang="jsx" setup>
import {Button} from "@amix/components"
import EditableParamItemTree from '../../../Common/EditableParamItemTree'
import {getParamItemsTree} from '@/lib/base'


let _this  = getCurrentInstance().proxy
const comSize = 'small'
const ButtonGroup = Button.Group

const state = reactive({
  dataFromPack: '_ALL_',
  dataSource: []
})

onMounted(() => {
  reloadTree()
})

const reloadTree = () => {
  getParamItemsTree('DataFromPackTree').then((data) => {
    state.dataSource = data
  })
}

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('id', (text, record, i) => {
    return (<a onClick={() => createTab(record)}>{text}</a>)
  })
  const column = {
    title: langData.base.appframe.system.operation,
    key: 'buttonComponent',
    sortCode: '0010',
    width: 150,
    render: (text, record, index) => {
      return (<div style={{textAlign: 'center'}}>
        <ButtonGroup>
          <Button onClick={() => addTemplate(record, index)} icon="Icon-Btn-Add-2" type="primary"
                  size={comSize}/>
          <Button onClick={() => deleteTemplate(record, index)} icon="fa-minus" type="primary"
                  size={comSize}/>
          <Button onClick={() => cloneTableData(record, index)} icon="fa-copy" type="primary"
                  size={comSize}/>
        </ButtonGroup>
      </div>)
    }
  }
  _this.voList.addColumn(column)
}

const cloneTableData = (record, index) => {
  _this.$Modal.info({
    title: langData.base.appframe.system.warmPrompt,
    content: langData.base.appframe.system.displayTemplateConfigurationHasBeenMovedToTool
  })
}

const refreshSelf = () => {
  console.log(langData.base.appframe.system.componentRefresh)
  _this.voList.refresh()
}

const createTab = (record) => {
  let dataFromPackValue = state.dataFromPack
  if (!state.dataFromPack || state.dataFromPack === '_ALL_') {
    dataFromPackValue = 'demo'
  }
  _this.$flexTabs.open(`${langData.base.appframe.system.template}:${record.name}`, 'System/SystemManage/DisplayTemplate/TemplateDetail/', {
    dataId: record.id,
    dataFromPack: dataFromPackValue,
    flag: record.flag || false
  })
}

const addTemplate = (record, index) => {
  _this.$Modal.info({
    title: langData.base.appframe.system.warmPrompt,
    content: langData.base.appframe.system.displayTemplateConfigurationHasBeenMovedToTool
  })
}

const deleteTemplate = (record) => {
  _this.$Modal.info({
    title: langData.base.appframe.system.warmPrompt,
    content: langData.base.appframe.system.displayTemplateConfigurationHasBeenMovedToTool
  })
}

const treeOnSelect = (selectedKeys, info) => {
  if (!selectedKeys[0]) {
    state.dataFromPack = '_ALL_'
  } else {
    state.dataFromPack = selectedKeys[0]
  }
}

const _renderDataFormConfig = () => {
  return (
      <div>
        <Row>
          <Col span={3}>
            <EditableParamItemTree
                title={langData.base.appframe.system.accordingToTemplateTreeGraphManagement}
                paramCode={'DataFromPackTree'}
                reloadTree={reloadTree}
            />
            <div>
              <Tree
                  showLine
                  defaultExpandedKeys={['_ALL_']}
                  defaultSelectedKeys={['_ALL_']}
                  onSelect={treeOnSelect}
                  dataSource={state.dataSource}
                  nodeTitle="value.name" nodeKey="value.code" childrenKey="children">
              </Tree>
            </div>
          </Col>

          <Col span={20}>
            <DataTable
                dataFormId="system-DataFormConfigList"
                params={{dataFromPack: state.dataFromPack}}
                formReady={formReady}
            />
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang='less'>

</style>
