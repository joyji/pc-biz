<!--
 * @Author: rhuang
 * @Date: 2022-05-06 10:04:39
 * @LastEditTime: 2023-12-08 11:17:33
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  paramCode: String,
  refresh: Function,
  onCancel: Function
})

_this.paramCodeThis = props.paramCode

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {name: langData.base.appframe.common.add, onClick: () => addRecord()},
    {
      name: langData.base.appframe.common.save,
      icon: 'Icon-Btn-Save-3',
      type: 'success',
      onClick: () => saveRecord()
    },
    {name: langData.base.appframe.common.delete, onClick: () => deleteRecord(), selectBind: true},
    {name: langData.base.appframe.common.return, onClick: () => closeSelf()}
  ])
  _this.voList.setColumnTemplate('paramCode', (text) => {
    return (<div>{text}</div>)
  })
}

const addRecord = () => {
  _this.voList.addRow({paramCode: _this.paramCodeThis})
}

const saveRecord = () => {
  _this.voList.saveData().then(() => {
    _this.$Message.success(langData.base.appframe.common.saveSuccess)
    closeSelf(true)
  })
}

const closeSelf = (needRefresh) => {
  props.onCancel && props.onCancel()
  needRefresh && _this.$refresh()
}

const deleteRecord = () => {
  const paramItemName = _this.voList.getSelectedValue('name')
  let contentMsg = langData.base.appframe.common.areYouSureToDeleteTheCurrentData
  if (paramItemName) {
    contentMsg = `${langData.base.appframe.common.areYouSureToDeleteTheEntryName.replace('{name}', paramItemName)}`
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: contentMsg,
    onOk: () => {
      _this.voList.deleteRows(_this.voList.getSelectedRows())
      closeSelf(true)
    }
  })
}

const render = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="common-ParamItemTreeList"
                params={{paramCode: _this.paramCodeThis}}
                formReady={formReady}
                editMode={true}
                showPagination={false}
                pageSize={100}
                scroll={{y: 180}}
            />
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="">

</style>
