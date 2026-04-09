<!--
 * @Author: xhan4
 * @Date: 2022-05-09 11:46:09
 * @LastEditTime: 2023-12-07 18:38:17
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: UnRelatedRoleList
-->
<template>
  <component :is="_renderUnRelatedRoleList"/>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  userId: String,
  refresh: Object
})
_this.roUserId = props.userId

const formReady = (voList) => {
  _this.voList = voList
}

const relateRole = (e, cb) => {
  const that = _this
  const selectedRows = that.voList.getAllSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }

  const roleIds = selectedRows.map((row) => row.id)
  const url = `/auth/admin/user/relateRoles/${that.roUserId}`
  _this.$rest.post(url, roleIds).then(() => {
    // _this.$refresh()
    _this.$Message.info(langData.base.appframe.system.associatedSuccess)
    cb && cb()
  })
  
}

const _renderUnRelatedRoleList = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="system-UnrelatedRoleListForUserManage"
                selectionType="multiple"
                params={{userId: _this.roUserId}}
                formReady={formReady}
                crossPageSelect={true}
            />
          </Col>
        </Row>
      </div>
  )
}
defineExpose({relateRole})
</script>
<style lang="less">

</style>
