<template>
  <component :is="_renderFnastatList"/>
</template>

<script lang="jsx" setup>
import FnastatListInfo from './FnastatListInfo'


let _this  = getCurrentInstance().proxy
const state = reactive({
  selectedRows: [],
  fnastatDefId: null
})

const formReady = (vm) => {
  _this.dateTable = vm
  vm.setColumnTemplate('fnastatDefId', (text, record, i) => {
    return (<a onClick={() => openFnastatSubject(record)}>{text}</a>)
  })
  _this.dateTable.addButton([{
    name: langData.base.appframe.configuration.add,
    icon: 'Icon-Btn-Add-2',
    onClick: openFnastatListInfo
  }, {
    selectBind: true,

    name: langData.base.appframe.configuration.edit,
    onClick: editFnastatListInfo
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteFnastatList
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.saveList,
    onClick: saveFnastatList
  }])
}

const openFnastatListInfo = () => {
  openInfoModal(null, langData.base.appframe.configuration.addFinancialReportingModel)
}

const editFnastatListInfo = () => {
  const fnastatDefId = rowIsSelected()
  if (fnastatDefId !== null) {
    openInfoModal(fnastatDefId, langData.base.appframe.configuration.editFinancialStatementModel)
  }
}

const deleteFnastatList = () => {
  const that = _this
  const fnastatDefId = rowIsSelected()
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', fnastatDefId)}`,
    onOk: () => {
      that.dateTable.deleteRows(state.selectedRows).then(() => {
      })
    },
    onCancel: () => {

    }
  })
}

const saveFnastatList = () => {
  const that = _this
  const fnastatDefId = rowIsSelected()
  if (fnastatDefId !== null) {
    that.dateTable.saveData(state.selectedRows).then(() => {
      _this.$Message.info(langData.base.appframe.configuration.saveSuccess)
    })
  }
}

const rowIsSelected = () => {
  return state?.selectedRows?.[0]?.fnastatDefId || null
}

const openInfoModal = (fnastatDefId, title) => {
  _this.$openModal(<FnastatListInfo/>, {
    title,
    fnastatDefId,
    defaultButton: true,
    selectedRows: state.selectedRows,
    refresh: tableRefresh,
    onOk: (a, b, btn) => {
      b.FnastatListInfoSave((err) => {
        if (!err) {
          a.close()
          state.selectedRows = []
        }
        btn.setLoading(false)
      })
    },
    onCancel: (a, b) => {
    }
  })
}

const openFnastatSubject = (row) => {
  _this.$flexTabs.open(`${langData.base.appframe.configuration.subjectInformation}:${row.fnastatDefName}`, 'Configuration/FnastatSubjectList/', {
    fnastatDefId: row.fnastatDefId
  })
}

const tableRefresh = () => {
  _this.dataTable.refresh()
}

const _renderFnastatList = () => {
  return (
      <div>
        <DataTable
            dataFormId="configuration-FnastatList"
            formReady={formReady}
            onSelectRow={(k, row) => state.selectedRows = row}
            editMode
        />
      </div>
  )
}

</script>
<style lang="less">

</style>
