<template>
  <component :is='_renderDictManager'></component>
</template>

<script lang="jsx" setup>
import DictItemList from './DictItemList'
import DictInfo from './DictInfo'
import EditableParamItemTree from '../../../Common/EditableParamItemTree'
import {getParamItemsTree} from '@/lib/base'


let _this  = getCurrentInstance().proxy

const state = reactive({
  dictCode: null,
  dictCategory: '_ALL_',
  dataSource: [],
  dictTabDisplayType: 'none'
})


onMounted(() => {
  reloadTree()
})

const reloadTree = () => {
  _this.$openLoading()
  getParamItemsTree('DictCategoryTree').then((data) => {
    state.dataSource = data
    _this.$closeLoading()
  })
}

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.system.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: () => openDictInfoModal(null, langData.base.appframe.system.addDataDictionary)
  }, {
    selectBind: true,
    name: langData.base.appframe.system.delete,
    danger: true,
    onClick: deleteDict
  }])
  _this.voList.setColumnTemplate('name', (text, record, i) => {
    return (
        <a onClick={() => openDictInfoModal(record.code, langData.base.appframe.system.checkDataDictionary)}>{text}</a>)
  })
}

const selectRow = (key, rows) => {
  if (rows.length > 0) {
    state.dictCode = rows[0].code
    state.dictTabDisplayType = ''
  }
}

const openDictInfoModal = (dictCode, title) => {
  _this.$openModal(
      <DictInfo
          dictCode={dictCode}
          dictCategory={state.dictCategory}
          refresh={() => {
            tableRefresh();
          }}
      />, {
        title,
        defaultButton: true,
        onOk: (modal, component, btn) => {
          component.dictInfoSave((err, values) => {
            if (err) {
              btn.setDisabled(false);
            } else {
              modal.close();
            }
          })
        }
      })
}

const deleteDict = () => {
  const selectedRows = _this.voList.getAllSelectedRows();
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    onOk: () => {
      _this.voList.deleteRows(selectedRows).then((value) => {
        if(value){
          tableRefresh();
        }
      })
    },
    onCancel: () => {
    },
  });
}

const tableRefresh = () => {
  state.dictCode = null
  state.dictTabDisplayType = 'none'
  _this.voList.refresh()
}

const treeOnSelect = (selectedKeys, info) => {
  if (!selectedKeys[0]) {
    state.dictCategory = '_ALL_'
  } else {
    state.dictCategory = selectedKeys[0]
    state.dictCode = null
    state.dictTabDisplayType = 'none'
  }
}

const _renderDictManager = () => {
  return (
      <Row gutter={12}>
        <Col span={12}>
          <DataTable
              dataFormId="system-DictList"
              params={{dictCategory: state.dictCategory}}
              formReady={formReady}
              onSelectRow={selectRow}
          />
        </Col>
        <Col span={12}>
          <div style={{display: state.dictTabDisplayType}}>
            <DictItemList dictCode={state.dictCode}/>
          </div>
        </Col>
      </Row>
  )
}
</script>
<style lang='less'>

</style>
