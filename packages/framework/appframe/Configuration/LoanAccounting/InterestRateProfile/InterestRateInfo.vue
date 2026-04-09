<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:59:32
 * @LastEditTime: 2022-05-11 17:02:57
 * @LastEditors: xhan4
 * @Description: InterestRateInfo
-->
<template>
  <component :is="_renderInterestRateInfo"/>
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

const _renderInterestRateInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId='configuration-InterestRateInfo'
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
