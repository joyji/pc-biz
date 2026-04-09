<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:40:29
 * @LastEditTime: 2022-04-11 15:45:10
 * @LastEditors: xhan4
 * @Description: PrepaymentInfo
-->
<template>
  <component :is="_renderPrepaymentInfo"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
_this.dictCode = null
_this.dictCategory = 'OTHER'

const formReady = (formInfo) => {
  _this.formInfo = formInfo
  _this.formInfo.addButton([{

    name: langData.base.appframe.showCase.triggeringEvent,
    type: 'primary',
    onClick: triggerEvent
  }])
  _this.formInfo.setItemOnChange('isUseStandardMoney', isUseStandardMoneyOnChange)
}

const isUseStandardMoneyOnChange = (value) => {
  if (value === 'Y') {
    _this.formInfo.setItemVisible('originalCurrency', false)
    _this.formInfo.setItemVisible('originalAmt', false)
    _this.formInfo.setItemVisible('exchangeRateType', false)
    _this.formInfo.setItemVisible('exchangeRate', false)
    _this.formInfo.setItemRequired('originalCurrency', false)
    _this.formInfo.setItemRequired('originalAmt', false)
    _this.formInfo.setItemRequired('exchangeRateType', false)
    _this.formInfo.setItemRequired('exchangeRate', false)

    _this.formInfo.setItemVisible('occurAmt', true)
    _this.formInfo.setItemRequired('occurAmt', true)
  } else {
    _this.formInfo.setItemVisible('originalCurrency', true)
    _this.formInfo.setItemVisible('originalAmt', true)
    _this.formInfo.setItemVisible('exchangeRateType', true)
    _this.formInfo.setItemVisible('exchangeRate', true)

    _this.formInfo.setItemRequired('originalCurrency', true)
    _this.formInfo.setItemRequired('originalAmt', true)
    _this.formInfo.setItemRequired('exchangeRateType', true)
    _this.formInfo.setItemRequired('exchangeRate', true)

    _this.formInfo.setItemVisible('occurAmt', false)
    _this.formInfo.setItemRequired('occurAmt', false)
  }
}

const triggerEvent = () => {
  const data = _this.formInfo.getData()
  _this.formInfo.invoke('trigger', data).then((data) => {
    _this.$Notify.success(data && langData.base.appframe.showCase.eventTriggerSuccess)
  })
      .catch((error) => {
        _this.$Modal.info({
          content: error.message
        })
      })
}

const _renderPrepaymentInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="demo-PrepaymentInfo"
            formReady={formReady}
        />
      </div>

  )
}
</script>
<style lang="">

</style>
