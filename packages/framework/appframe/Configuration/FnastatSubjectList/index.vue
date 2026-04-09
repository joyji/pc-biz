<template>
  <component :is="_renderFnastatSubjectList"/>
</template>

<script lang="jsx" setup>
import FnastatSubjectInfo from './FnastatSubjectInfo'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object,
  refresh: Object
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    name: langData.base.appframe.configuration.add,
    onClick: addFnastatSubject
  }, {
    type: 'default',
    selectBind: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteFnastatSubject
  }, {
    type: 'default',
    selectBind: true,
    name: langData.base.appframe.configuration.edit,
    onClick: updateFnastatSubject
  }])
}
const refresh = () => {
  _this.$refresh()
}
const tableRefresh = () => {
}
const updateFnastatSubject = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.configuration.pleaseSelectOneLine)
    return
  }
  const fnastatDefId = selectedRows[0].fnastatDefId
  const subjectId = selectedRows[0].subjectId
  _this.$openModal(<FnastatSubjectInfo/>, {
    title: langData.base.appframe.configuration.financialSubjectsInformationDetails,
    defaultButton: true,
    refresh: tableRefresh,
    fnastatDefId,
    subjectId,
    onOk: (currentModal, currentCom, button) => {
      currentCom.saveData((errors, value) => {
        if (!errors) {
          currentModal.close()
        } else {
          button.setDisabled(false)
        }
      })
      refresh()
    }
  })
}

const deleteFnastatSubject = () => {
  const that = _this
  const selectedRows = that.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.configuration.pleaseSelectOneLine)
    return
  }
  const subjectName = selectedRows[0].subjectName
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', subjectName)}`,
    onOk() {
      that.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const addFnastatSubject = (row) => {
  _this.$openModal(<FnastatSubjectInfo/>, {
    title: langData.base.appframe.configuration.addFinancialAccountInformation,
    defaultButton: true,
    refresh: tableRefresh,
    fnastatDefId: props.param.fnastatDefId,
    onOk(currentModal, currentCom) {
      currentCom.saveData((errors, value) => {
        if (!errors) {
          currentModal.close()
        }
      })
      refresh()
    }
  })
}

const _renderFnastatSubjectList = () => {
  return (
      <DataTable dataFormId="configuration-FnastatSubjectList"
                 params={{
                   fnastatDefId: props.param.fnastatDefId
                 }}
                 formReady={formReady}
      />
  )
}
</script>
<style lang="less">

</style>
