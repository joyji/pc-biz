<!--
 * @Author: xhan4
 * @Date: 2022-05-12 09:54:26
 * @LastEditTime: 2022-05-13 10:55:14
 * @LastEditors: xhan4
 * @Description: DocListItemInfo
-->
<template>
  <component :is="_renderDocListItemInfo"/>
</template>

<script lang="jsx" setup>
import {DataTablePicker, DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  doclistCode: String,
  itemCode: String,
  refresh: Function,
  edit: Boolean
})
_this.roDoclistCode = props.doclistCode
_this.roItemCode = props.itemCode

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (!_this.roItemCode) {
    _this.voInfo.setValueReadonly('itemCode', false)
    _this.voInfo.setValue('importance', 'MUST')
    _this.voInfo.setValue('itemStatus', 'VALID')
  }
  _this.voInfo.setValue('doclistCode', _this.roDoclistCode)
  _this.voInfo.setItemSuffix('groupCode', (value, item) => {
    return appendModalInput()
  })
}

const getGroupCodeParam = () => {
  return {doclistCode: _this.roDoclistCode}
}

const appendModalInput = () => {
  return (
      <DataTablePicker
          dataFormId="configuration-DocListGroupList"
          params={{doclistCode: _this.roDoclistCode}}
          title={'选择文件大类'}
          onOk={(e, row) => {
            row && _this.voInfo.setData({
              groupId: row.groupId,
              groupCode: row.groupCode,
              groupName: row.groupName
            })
          }}
      />
  )
}

const docListItemInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed)
    }
    cb(err, values)
  })
}

const _renderDocListItemInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="configuration-DocListItemInfo"
            dataReady={dataReady}
            params={{itemCode: props.itemCode, doclistCode: props.doclistCode,operation: props.edit ? 'add' : 'edit'}}
            labelWidth={100}
        />
      </div>

  )
}

defineExpose({
  docListItemInfoSave
})
</script>
<style lang="less">

</style>
