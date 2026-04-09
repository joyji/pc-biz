<!--
 * @Author: xhan4
 * @Date: 2022-05-20 10:04:12
 * @LastEditTime: 2023-12-07 18:39:07
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: ParamItemTreeList
-->
<template>
  <component :is='_renderParamItemTreeList'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  paramCode: String,
  onCancel: Function,
  refresh: Function
})
const state = reactive({})

_this.roParamCode = props.paramCode

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {name: langData.base.appframe.system.add, icon: 'Icon-Btn-Add-2', onClick: () => addRecord()},
    {name: langData.base.appframe.system.save, onClick: () => saveRecord()},
    {name: langData.base.appframe.system.delete, onClick: () => deleteRecord()}
  ])
  voList.setColumnTemplate('paramCode', (text, record, index) => {
    return (<div>{text}</div>)
  })
}

const addRecord = () => {
  _this.voList.addRow({paramCode: _this.roParamCode})
}

const saveRecord = () => {
  _this.voList.saveData().then(() => {
    _this.$Message.success(langData.base.appframe.system.saveSuccess)
    props.onCancel && props.onCancel()
    _this.$refresh()
  })
}

const deleteRecord = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info('langData.base.appframe.system.pleaseSelectOneLine！')
    return
  }

  const paramItemName = selectedRows[0].name
  let contentMsg = langData.base.appframe.system.areYouSureToDeleteUnrecoverable
  if (paramItemName) {
    contentMsg = langData.base.appframe.system.areYouSureToDelete.replace('{name}', paramItemName)
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: contentMsg,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const _renderParamItemTreeList = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="common-ParamItemTreeList"
                params={{paramCode: _this.roParamCode}}
                formReady={formReady}
                editMode={true}
            />
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang='less'>

</style>
