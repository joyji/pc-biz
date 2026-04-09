<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import HomeBlockInfo from './HomeBlockInfo';


let _this  = getCurrentInstance().proxy
const props = defineProps({})

const state = reactive({})

onMounted(() => {
})

const formReady = (voList) => {
  _this.voList = voList

  _this.voList.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: addNewRecord
  }, {
    selectBind: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteRecord
  }])

  _this.voList.setColumnTemplate('name', (text, record, i) => {
    return (<a onClick={() => openBlockConfInfo(record)}>{text}</a>)
  })
}

const openBlockConfInfo = (record) => {
  _this.$openModal(<HomeBlockInfo boardKey={record.boardKey} refresh={tableRefresh}/>, {
    title: langData.base.appframe.configuration.smallComponentDetails,
    width: '50%',
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close()
        } else {
          but.setDisabled(false)
        }
      })
    }
  })
}


const addNewRecord = () => {
  _this.$openModal(<HomeBlockInfo refresh={tableRefresh}/>, {
    title: langData.base.appframe.configuration.addSmallComponent,
    width: '50%',
    defaultButton: true,
    onOk: (modal, component, but) => {
      component.saveInfo((err, value) =>  {
        if (!err) {
          modal.close()
        } else {
          but.setDisabled(false)
        }
      })
    }
  })
}


const deleteRecord = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}


const render = () => {
  return (
      <DataTable
          dataFormId='configuration-HomeBlockList'
          formReady={formReady}
      />
  )
}
</script>

<style lang='less'>
</style>
