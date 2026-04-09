<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="_renderTaxRateInfo"/>
</template>

<script lang="jsx" setup>
import {DataTablePicker, DatePicker, DetailInfo} from "@amix/components"
import dayjs from 'dayjs'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  readOnly: Boolean,
  taxId: String,
  refresh: Function
})
_this.roReadOnly = props.readOnly

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  if (!_this.roReadOnly) {
    voInfo.setItemSuffix('taxRate2', () => {
      return (
          <div>
            <DataTablePicker
                dataFormId="configuration-EffectTaxRateList"
                pageSize={10}
                title="选择关联税率"
                onOk={(e, row) => {
                  row && _this.voInfo.setData({
                    relativeTaxRateId: row.taxRateId,
                    taxRate2: row.taxRate
                  })
                }}
            />
          </div>
      )
    })
    voInfo.setItemTemplate('effectDate', () => {
      return <DatePicker disabledDate={disabledDate}/>
    })
  }
}

const disabledDate = (current) => {
  return current && current < dayjs().endOf('day').subtract(1, 'day')
}

const summarySave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderTaxRateInfo = () => {
  return (
      <DetailInfo
          dataFormId="configuration-TaxRateSummary"
          params={{id: props.taxId}}
          formReady={formReady}
          reading={_this.roReadOnly}
      />
  )
}

defineExpose({
  summarySave
})
</script>
<style lang="less">

</style>
