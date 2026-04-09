<!--
 * @Author: xhan4
 * @Date: 2022-05-09 16:47:02
 * @LastEditTime: 2023-12-07 18:37:52
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: UserList
-->
<template>
  <component :is="_renderUserList"/>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  roleId: String,
  refresh: Function
})
_this.roRoleId = props.roleId

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
  _this.voList = voList
}

const relateUser = (e, cb) => {
  debugger
  const that = _this
  const selectedRows = that.voList.getAllSelectedRows();// crossPageSelect 配套使用
  debugger
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }

  const userIds = selectedRows.map((row) => row.id)
  const url = `/auth/admin/user/relateUsers/${that.roRoleId}`
  _this.$rest.post(url, userIds).then(() => {    
    cb && cb()
    _this.$Message.info(langData.base.appframe.system.associatedSuccess)
  })
}

const _renderUserList = () => {
  return (
      <div>
        <DataTable
            dataFormId="system-UserListForRole"
            formReady={formReady}
            dataReady={dataReady}
            params={{roleId: _this.roRoleId}}
            selectionType='multiple'
            crossPageSelect={true}
            pageSize={10}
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
