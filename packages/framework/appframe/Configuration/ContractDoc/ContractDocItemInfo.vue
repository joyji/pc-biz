<!--
 * @Author: xhan4
 * @Date: 2022-05-12 14:33:10
 * @LastEditTime: 2022-05-12 14:38:57
 * @LastEditors: xhan4
 * @Description: ContractDocItemInfo
-->
<template>
  <component :is="_renderContractDocItemInfo"/>
</template>

<script lang="jsx" setup>
import {DataTablePicker} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  doclistCode: String,
  itemCode: String,
  refresh: Function,
  operation: String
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
  _this.voInfo.setItemSuffix('groupCode', () => {
    const data = voInfo.getData()
    return (
        <DataTablePicker
            dataFormId="configuration-ContractDocListGroupList"
            params={{doclistCode: _this.roDoclistCode}}
            pageSize={5}
            title={langData.base.appframe.configuration.selectDocumentListGroup}
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                groupCode: row.groupCode
              })
            }}
        />
    )
  })
}

const ContractDocItemInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderContractDocItemInfo = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DetailInfo
                dataFormId="configuration-ContractDocItemInfo"
                dataReady={dataReady}
                params={{
                  doclistCode: _this.roDoclistCode,
                  itemCode: _this.roItemCode,
                  operation: props.operation
                }}
            />
          </Col>
        </Row>
      </div>

  )
}

defineExpose({
  ContractDocItemInfoSave
})
</script>
<style lang="less">

</style>
