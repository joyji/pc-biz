<template>
  <component :is="_renderRoleToUserList"/>
</template>

<script lang="jsx" setup>
import UserList from './UserList'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  roleId: String
})
const attrs = useAttrs()
_this.roRoleId = props.roleId

const formReady = (voList) => {
  _this.voList = voList
  if(_this.$cache.getUser().accountType=='Administrator'){
    _this.voList.addButton([{
    name: langData.base.appframe.system.associatedUser,
    type: 'primary',
    onClick: openUserList
  }, {
    name: langData.base.appframe.system.removeUserAssociated,
    type: 'primary',
    selectBind: true,
    onClick: deleteUser
  }])
  }

}

const dataReady = (voList) => {
  _this.voList = voList
}

const openUserList = (row) => {
  _this.$openModal(<UserList refresh={tableRefresh}/>, {
    title: '请选择关联用户',
    ...props,
    ...attrs,
    defaultButton: true,
    roleId: _this.roRoleId,
    refresh: tableRefresh,
    onOk(a, b) {      
      b.relateUser(null, () => {
        tableRefresh()
        a.close()
      })
    },
    onCancel(a, b) {
    }
  })
}

const deleteUser = () => {
  const that = _this
  const selectedRows = that.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }

  _this.$Modal.confirm({
    title: langData.base.appframe.system.removeUserConfirm,
    content: `${langData.base.appframe.system.areYouSureToRemoveUsers}[${selectedRows[0].name}]${langData.base.app.investcontract.deleteDataUnrecoverable}`,
    onOk() {
      const userId = that.voList.getSelectedRows()[0].id
      const url = `/auth/admin/user/deleteRole/${userId}/${that.roRoleId}`
      _this.$rest.post(url).then(() => {
        tableRefresh()
        _this.$Message.info(langData.base.appframe.system.removeSuccess)
      })
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderRoleToUserList = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="system-UserListForRoleManage"
                params={{roleId: _this.roRoleId}}
                formReady={formReady}
                dataReady={dataReady}
            />
          </Col>
        </Row>
      </div>
  )
}
defineExpose({
  tableRefresh
})
</script>
<style lang="less">

</style>
