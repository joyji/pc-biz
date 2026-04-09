<!--
 * @Author: xhan4
 * @Date: 2022-05-09 11:55:53
 * @LastEditTime: 2022-05-09 16:01:51
 * @LastEditors: xhan4
 * @Description: PartTimeOrgInfo
-->
<template>
  <component :is="_renderPartTimeOrgInfo"/>
</template>

<script lang="jsx" setup>
import {DataTablePicker, DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  partTimeId: String,
  userId: String
})
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('orgName', () => {
    return (
        <DataTablePicker
            params={{userId: props.userId}}
            dataFormId="system-Orgs"
            pageSize={5}
            title={langData.base.appframe.system.choiceOfInstitution}
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                orgName: row.name,
                orgId: row.id
              })
            }}
        />
    )
  })
}

const relateUser = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Notify.error(langData.base.appframe.system.saveFailed)
    }
    cb && cb(err, values)
  }, {..._this.voInfo.getData(), userId: props.userId})
}

const _renderPartTimeOrgInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="system-PartTimeInfo"
            formReady={formReady}
            params={{id: props.partTimeId}}
        />
      </div>
  )
}

defineExpose({
  relateUser
})
</script>
<style lang="less">

</style>
