<template>
  <component :is="_renderUserRoleList"/>
</template>

<script lang="jsx" setup>
import UnRelatedRoleList from './UnRelatedRoleList'
import UserRelatedRoleInfo from './UserRelatedRoleInfo'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  userId: String
})

_this.roUserId = props.userId

const formReady = (voList) => {
  _this.voList = voList
  if(_this.$cache.getUser().accountType=='Administrator'){
    _this.voList.addButton([{
    name: langData.base.appframe.system.associationRole,
    onClick: openRelateRole
  }, {
    name: langData.base.appframe.system.deleteRole,
    onClick: deleteRole,
    danger: true,
    selectBind: true
  }])
  }

}



const deleteRole = () => {
  const that = _this
  const selectedRows = that.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureYouDeleteTheRole}[${selectedRows[0].name}]${langData.base.appframe.system.afterDeletingDataUnrecoverable}`,
    onOk() {
      const relatedId = that.voList.getSelectedRows()[0].userRoleId
      const url = `/auth/admin/user/deleteRole/${relatedId}`
      _this.$rest.post(url).then(() => {
        tableRefresh()
        _this.$Message.info(langData.base.appframe.system.deleteSuccess)
      })
    },
    onCancel() {

    }
  })
}

const dataReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('code', (text, record, i) => {
    return (
        <a onClick={() => openRelateRole(record)}>{text}</a>
    )
  })
}

const openRelateRole = (record) => {
  _this.$openModal(<UserRelatedRoleInfo/>, {
    title: '关联角色',
    ...props,
    userId: _this.roUserId,
    relatedId: record.userRoleId,
    defaultButton: true,
    width: '36%',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component.relateRole((value) => {
        if (value) {
          btn.setDisabled(false)
        } else {
          modal.close()
          tableRefresh && tableRefresh()
        }
      })
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderUserRoleList = () => {
  return (
      <div>
            <DataTable
                dataFormId="system-SimpleRoleListForUserManage"
                params={{userId: _this.userId}}
                formReady={formReady}
                dataReady={dataReady}
            />
      </div>
  )
}
</script>
<style lang="less">

</style>
