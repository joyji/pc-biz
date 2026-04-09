<!--
 * @Author: xhan4
 * @Date: 2022-05-09 10:00:07
 * @LastEditTime: 2023-12-07 18:36:12
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is="_renderOrgRoleList"/>
</template>

<script lang="jsx" setup>
import UnRelatedUserList from './UnRelatedUserList'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  orgId: String
})
_this.roOrgId = props.orgId

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.system.associatedUser,
    type: 'primary',
    onClick: showRelateUserModal
  }, {
    name: langData.base.appframe.system.dissociated,
    type: 'primary',
    selectBind: true,
    onClick: deleteOrgUser
  }])
}

const showRelateUserModal = () => {
  const that = _this
  _this.$openModal(<UnRelatedUserList/>, {
    title: langData.base.appframe.system.associatedUser,
    ...that.props,
    orgId: that.roOrgId,
    defaultButton: true,
    refresh: tableRefresh,
    onOk(a, b) {
      b.relateUser(null, () => {
        a.close()
      })
    },
    onCancel(a, b) {
    }
  })
}

const deleteOrgUser = () => {
  const that = _this
  const selectedRows = that.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Notify.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }

  _this.$Modal.confirm({
    title: langData.base.appframe.system.removeConfirm,
    content: `${langData.base.appframe.system.areYouSureToRemove}[${selectedRows[0].name}]${langData.base.appframe.system.userUnRecovery}`,
    onOk() {
      const userId = that.voList.getSelectedRows()[0].id
      const url = `/auth/admin/org/deleteUser/${that.roOrgId}/${userId}`
      _this.$rest.post(url).then(() => {
        tableRefresh()
        _this.$Notify.info(langData.base.appframe.system.removeSuccess)
      })
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderOrgRoleList = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="system-SimpleUserListForOrgManage"
                params={{orgId: _this.roOrgId}}
                formReady={formReady}
            />
          </Col>
        </Row>
      </div>
  )
}

</script>
<style lang="less">

</style>
