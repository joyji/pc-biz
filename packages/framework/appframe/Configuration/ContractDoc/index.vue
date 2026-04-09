<template>
  <component :is="_renderContractDoc"/>
</template>

<script lang="jsx" setup>
import ContractDocInfo from './ContractDocInfo'
import ContractDocItemList from './ContractDocItemList'
import {getParamItemsTree} from '@/lib/base'
import EditableParamItemTree from '../../Common/EditableParamItemTree'


let _this  = getCurrentInstance().proxy

const state = reactive({
  doclistCode: null,
  classification: '_ALL_',
  dataSource: [],
  dictTabDisplayType: 'none'
})


onMounted(() => {
  reloadTree()
})

const reloadTree = () => {
  _this.$openLoading()
  getParamItemsTree('ContractDocTemplate').then((data) => {
    state.dataSource = data
    _this.$closeLoading()
  })
}

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openContractDocInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteContractDoc
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.checkGroup,
    onClick: viewContractDocListGroup
  }])
}

const dataReady = (api) => {
  _this.voList.setColumnTemplate('doclistName', (text, record, i) => {
    return (<a onClick={() => editContractDoctInfo(record)}>{text}</a>)
  })
}

const selectRow = (key, rows) => {
  if (rows.length > 0) {
    state.dictTabDisplayType = ''
    state.doclistCode = rows[0].doclistCode
  } else {
    state.dictTabDisplayType = 'none'
  }
}

const openContractDocInfo = () => {
  openContractDoctInfoModal(null, langData.base.appframe.configuration.addContractTemplate)
}

const editContractDoctInfo = (row) => {
  const doclistCode = row.doclistCode
  openContractDoctInfoModal(doclistCode, langData.base.appframe.configuration.checkContractTemplate)
}

const openContractDoctInfoModal = (doclistCode, title) => {
  _this.$openModal(<ContractDocInfo/>, {
    title,
    doclistCode,
    width: '35%',
    classification: state.classification,
    defaultButton: true,
    refresh: tableRefresh,
    onOk: (a, b) => {
      b.contractDocInfoSave((err, value) => {
        if (!err) {
          a.close()
        }
      })
    }
  })
}

const deleteContractDoc = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const doclistName = selectedRows[0].doclistName
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', doclistName)}`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    }
  })
}

const viewContractDocListGroup = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const doclistName = selectedRows[0].doclistName
  const doclistCode = selectedRows[0].doclistCode
  _this.$flexTabs.open(`${doclistName}-${langData.base.appframe.configuration.groupInformation}`, 'Configuration/ContractDoc/ContractDocListGroupList', {
    doclistCode
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const treeOnSelect = (selectedKeys, info) => {
  if (!selectedKeys[0]) {
    state.classification = '_ALL_'
  } else {
    state.classification = selectedKeys[0]
    state.dictTabDisplayType = 'none'
  }
}

const _renderContractDoc = () => {
  return (
      <div>
        <Row>
          <Col span={4}>
            <EditableParamItemTree
                title={langData.base.appframe.configuration.documentTemplateConfigurationTreeGraphManagement}
                paramCode={'ContractDocTemplate'}
                reloadTree={reloadTree}
            />
            <Tree
                showLine
                defaultExpandedKeys={['_ALL_']}
                defaultSelectedKeys={['_ALL_']}
                onSelect={treeOnSelect}
                dataSource={state.dataSource}
                nodeTitle="value.name" nodeKey="value.code" childrenKey="children">
            </Tree>
          </Col>

          <Col span={20}>
            <Row gutter={12}>
              <Col span={12}>
                <DataTable
                    dataFormId="configuration-ContractDocList"
                    params={{classification: state.classification}}
                    formReady={formReady}
                    dataReady={dataReady}
                    onSelectRow={selectRow}
                />
              </Col>
              <Col span={12}>
                {state.dictTabDisplayType === 'none' ? null :
                    <ContractDocItemList doclistCode={state.doclistCode}/>
                }
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="less">

</style>
