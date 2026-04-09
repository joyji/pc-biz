<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:51:04
 * @LastEditTime: 2022-05-11 17:02:59
 * @LastEditors: xhan4
 * @Description:LPRInterestRateInfo
-->
<template>
  <component :is="_renderLPRInterestRateInfo"/>
</template>

<script lang="jsx" setup>

import {DetailInfo} from "@amix/components"

/**
 * 利率维护详情
 */
const {proxy} = getCurrentInstance()
const _this = proxy
const props = defineProps({
  id: String,
  readOnly: Boolean
})
_this.roId = props.id
_this.roReadOnly = props.readOnly

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const save = (cb) => {
  if (_this.roReadOnly) {
    cb && cb(null, null)
    return
  }
  _this.voInfo.saveData((error, values) => {
    if (!error) {
      _this.$Notify.success('用户维护利率信息成功')
    }
    cb && cb(error, values)
  })
}

const _renderLPRInterestRateInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId='configuration-LPRInterestRateInfo'
            formReady={formReady}
            params={{id: _this.roId}}
            reading={_this.roReadOnly}
            saveMessageEnable={false}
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
