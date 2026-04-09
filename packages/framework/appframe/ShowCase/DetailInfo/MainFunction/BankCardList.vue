<!--
 * @Author: rhuang
 * @Date: 2022-03-25 09:53:25
 * @LastEditTime: 2022-04-01 14:56:23
 * @LastEditors: rhuang
 * @Description: bankcardlist
-->

<template>
  <component :is="_renderBankCardList"/>
</template>
<script lang="jsx" setup>
import {DataTable} from "@amix/components"

const props = defineProps({
  personId: String,
  langData: Object
})

const {proxy} = getCurrentInstance()
const _this = proxy
_this.roPersonId = props.personId

const addRecord = () => {
  _this.formList.addRow({personId: _this.roPersonId, status: 'Y'})
}

const saveRecord = () => {
  _this.formList
      .saveData()
      .then(() => {
        _this.formList.refresh()
      })
      .then(() => {
        _this.$Message.success(props.langData.base.appframe.showCase.saveSuccess)
      })
}

const deleteRecord = () => {
  const selectedRows = _this.formList.getSelectedRows()
  const cardNo = _this.formList.getSelectedValue('cardNo')
  _this.$Modal.confirm({
    title: props.langData.base.appframe.showCase.deleteConfirm,
    content: `${props.langData.base.appframe.showCase.areYouSureYouDeleteTheCardNumber}[${cardNo}]${props.langData.base.appframe.showCase.deleteDataUnrecoverable}`,
    onOk: () => {
      _this.formList.deleteRows(selectedRows)
    }
  })
}

const tableRefresh = () => {
  _this.formList.refresh()
}

const formReady = (formList) => {
  _this.formList = formList
  _this.formList.addButton([
    {
      name: props.langData.base.appframe.showCase.add,
      onClick: () => addRecord()
    },
    {
      name: props.langData.base.appframe.showCase.save,
      onClick: () => saveRecord()
    },
    {
      name: props.langData.base.appframe.showCase.delete,
      onClick: () => deleteRecord(),
      selectBind: true
    }
  ])
}

const _renderBankCardList = () => {
  return (
      <div>
        <DataTable
            dataFormId="demo-PersonBankCardList"
            formReady={formReady}
            params={{personId: _this.roPersonId}}
            editMode={true}
            showPagination={false}
        />
      </div>
  )
}
</script>
<style lang="less">
</style>
