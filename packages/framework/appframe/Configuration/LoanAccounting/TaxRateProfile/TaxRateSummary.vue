<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:25:31
 * @LastEditTime: 2022-05-13 14:27:04
 * @LastEditors: xhan4
 * @Description: TaxRateSummary
-->
<template>
  <component :is="_renderTaxRateSummary"/>
</template>

<script lang="jsx" setup>
import {DataTablePicker, DatePicker, DetailInfo} from "@amix/components"
import dayjs from 'dayjs'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  refresh: Function
})
const formReady = (voInfo) => {
  _this.voInfo = voInfo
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

const _renderTaxRateSummary = () => {
  return (
      <DetailInfo
          dataFormId="configuration-TaxRateSummary"
          formReady={formReady}
      />
  )
}

defineExpose({
  summarySave
})
</script>
<style lang="less">

</style>
