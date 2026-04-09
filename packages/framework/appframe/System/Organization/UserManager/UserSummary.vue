<!--
 * @Author: xhan4
 * @Date: 2022-05-09 11:17:40
 * @LastEditTime: 2022-05-09 11:23:00
 * @LastEditors: xhan4
 * @Description: UserSummary
-->
<template>
  <component :is="_renderUserSummary"/>
</template>

<script lang="jsx" setup>
import {DataTablePicker, DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy


const props = defineProps({
  userId: String,
  refresh: Function,
})


const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (props.userId) {
    _this.voInfo.setItemVisible('id', true)
  } else {
    _this.voInfo.setValue('status', 'Using')
  }
  _this.voInfo.setItemSuffix('orgname', () => {
    return (
        <DataTablePicker
            dataFormId="system-OrgSummaryList"
            pageSize={5}
            title={langData.base.appframe.system.selectInstitutions}
            onOk={(e, row) => {
              row && _this.voInfo.setValue('orgname', row.name)
              _this.voInfo.setValue('orgId', row.id)
            }}
        />
    )
  })
}

const userInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderUserSummary = () => {
  return (
      <DetailInfo
          dataFormId="system-UserSummary"
          dataReady={dataReady}
          params={{userId: props.userId}}
          labelWidth="130px"
      />
  )
}
defineExpose({
  userInfoSave
})

</script>
<style lang="less">

</style>
