<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:55:14
 * @LastEditTime: 2022-05-13 14:26:56
 * @LastEditors: xhan4
 * @Description:LPRAddInterestRateInfo
-->
<template>
  <component :is="_renderLPRAddInterestRateInfo"/>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

const {proxy} = getCurrentInstance()
const _this = proxy
const props = defineProps({
  rateType: String
})
_this.roRateType = props.rateType

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setDefaultValue('rateType', _this.roRateType)
  _this.voInfo.setItemOnChange('termCode', (value) => termCodeChangeEvent(value))
  // voInfo.setItemTemplate("effectDate", () => {
  //     return <DatePicker value={null}  disabledDate = {this.disabledDate}/>
  // })
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

// const disabledDate = (current) => {
//   return current && current < moment().endOf('day').subtract(1, 'day')
// }

const save = (cb) => {
  if (_this.voInfo.getValue('effectDate') === '') {
    _this.voInfo.setData({effectDate: null})
  }
  _this.voInfo.saveData((error, values) => {
    if (!error) {
      _this.$Notify.success('用户新增利率信息成功')
    } else {
      _this.$Notify.error('保存失败!')
    }
    cb && cb(error, values)
  })
}

/**
 * 期限代码onchange触发事件
 * @param value 期限代码的值
 */
const termCodeChangeEvent = (value) => {
  const name = _this.voInfo.getDictItemName('termCode', value)
  _this.voInfo.setValue('summary', name)
}

const _renderLPRAddInterestRateInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId='configuration-LPRAddInterestRate'
            formReady={formReady}
            dataReady={dataReady}
            saveMessageEnable={false}
            disabledContainer={true}
        />
      </div>
  )
}

defineExpose({
  save
})
</script>
<style lang="less">

</style>
