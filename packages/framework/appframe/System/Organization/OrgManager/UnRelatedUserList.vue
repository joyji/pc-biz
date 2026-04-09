<!--
 * @Author: xhan4
 * @Date: 2022-05-09 09:51:42
 * @LastEditTime: 2023-12-07 18:36:23
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: UnRelatedUserList
-->
<template>
  <component :is="_renderUnRelatedUserList"/>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  orgId: String,
  refresh: Function
})

_this.roOrgId = props.orgId

const formReady = (voList) => {
  _this.voList = voList
}

const relateUser = (e, cb) => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Notify.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }
  const userIds = selectedRows.map((row) => row.id)
  const url = `/auth/admin/org/relateUsers/${_this.roOrgId}`
  _this.$rest.post(url, userIds).then(() => {
    _this.$refresh()
    _this.$Notify.info(langData.base.appframe.system.associatedSuccess)
  })
  cb && cb()
}

const _renderUnRelatedUserList = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="system-UnrelatedUserListForOrgManage"
                selectionType="multiple"
                params={{orgId: _this.roOrgId}}
                formReady={formReady}
            />
          </Col>
        </Row>
      </div>
  )
}
defineExpose({
  relateUser
})
</script>
<style lang="less">

</style>
