<!--
 * @Author: xhan4
 * @Date: 2022-05-12 09:48:05
 * @LastEditTime: 2023-12-07 18:30:16
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DocListGroupList
-->
<template>
  <component :is="_renderDocListGroupList"/>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object
})

_this.doclistCode = props.param.doclistCode
const formReady = (voList) => {
  _this.voList = voList
  // if(_this.$cache.getUser().code==='zhaolong'){
    _this.voList.addButton([
    {
      name: langData.base.appframe.configuration.add,
      type: 'primary',
      onClick: () => addGroup()
    },
    {
      name: langData.base.appframe.configuration.save,
      onClick: () => saveGroup()
    },
    {
      selectBind: true,
      danger: true,
      name: langData.base.appframe.configuration.delete,
      onClick: () => deleteGroup()
    }
  ])
  // }

}

const addGroup = () => {
  _this.voList.addRow({doclistCode: _this.doclistCode})
}

const saveGroup = () => {
  _this.voList.saveData().then(() => {
    _this.voList.refresh()
  }).then(() => {
    _this.$Message.success(langData.base.appframe.configuration.saveSuccess)
  })
}

const deleteGroup = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const groupName = selectedRows[0].groupName
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', groupName)}`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderDocListGroupList = () => {
  return (
      <div>
        <DataTable
            dataFormId="configuration-DocListGroupList"
            formReady={formReady}
            params={{doclistCode: _this.doclistCode}}
            editMode={true}
        />
      </div>
  )
}

</script>
<style lang="less">

</style>
