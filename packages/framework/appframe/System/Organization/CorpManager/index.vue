<template>
  <component :is="_renderCropManager"/>
</template>

<script lang="jsx" setup>
import { onMounted } from 'vue';
import CorpInfo from './CorpInfo'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  getSelected: Function
})
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    type: 'primary',
    name: langData.base.appframe.system.add,
    icon: 'Icon-Btn-Add-2',
    onClick: openCorpDetail
  }, {
    selectBind: true,
    name: langData.base.appframe.system.editor,
    onClick: editCorpInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.system.delete,
    onClick: deleteCorp
  }])
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const openCorpDetail = () => {
  openInfoModal(langData.base.appframe.system.addCompanyInformation, 'add')
}

const editCorpInfo = () => {
  openInfoModal(langData.base.appframe.system.editYourCompanyInformation, 'edit')
}

const deleteCorp = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const corpName = selectedRows[0].corpName
  _this.voList.invoke('deleteCheck', selectedRows[0]).then(() => {
    _this.$Modal.confirm({
      title: langData.base.appframe.system.deleteConfirm,
      content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', corpName)}`,
      onOk: () => {
        _this.voList.deleteRows(selectedRows)
      },
      onCancel: () => {

      }
    })
  }).catch((error) => {
    _this.$Modal.info({
      content: error.message
    })
  })
}

const openInfoModal = (title, operation) => {
  const selectedRows = _this.voList.getSelectedRows()
  const corpId = selectedRows[0] && selectedRows[0].corpId
  _this.$openModal(<CorpInfo corpId={operation === 'edit' ? corpId : null}/>, {
    title,
    defaultButton: true,
    operation,
    corpId: operation === 'edit' ? corpId : null,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      component.corpInfoSave((err, value) => {
        if (!err) {
          modal.close()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel: (modal, component) => {
    }
  })
}


const _renderCropManager = () => {
  const object1 = {objectType : 'OBJECT_TYPE_1', objectId : 'OBJECT_ID_1'}
  const object2 = {objectType : 'OBJECT_TYPE_2', objectId : 'OBJECT_ID_2'}
  const object3 = {objectType : 'OBJECT_TYPE_3', objectId : 'OBJECT_ID_3'}
  const object4 = {objectType : 'OBJECT_TYPE_4', objectId : 'OBJECT_ID_4'}

  const arr = encodeURIComponent([object1])
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="system-CorpList"
                formReady={formReady}
                onSelectRow={props.getSelected}
                showTotal
                params={{
                  ab:"12",
                  idk:btoa(JSON.stringify([object1,object2]))
                }}
            />
          </Col>
        </Row>

      </div>
  )
}
</script>
<style lang="less">

</style>
