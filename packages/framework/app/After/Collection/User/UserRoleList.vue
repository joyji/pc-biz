<template>
  <component :is="_renderUserRoleList" />
</template>

<script lang="jsx" setup>
import UnRelatedRoleList from "./UnRelatedRoleList";
import RelatedRoleList from "./RelatedRoleList";
import RoleSummary from "./RoleSummary";

const _this = getCurrentInstance().proxy;
const props = defineProps(["userId", "gkUsersTabId", "gkCompanyTabId"]);
_this.roUserId = props.userId
_this.roGkUsersTabId = props.gkUsersTabId
_this.roGkCompanyTabId = props.gkCompanyTabId

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.system.associationRole,
    onClick: showRelateRoleModal
  }])

  _this.voList.addButton([{
    name: langData.base.appframe.system.unbindRole,
    onClick: showUnbindRoleModal
  }])

}
const showRelateRoleModal = () => {

  const that = _this
  _this.$openModal(<UnRelatedRoleList />, {
    title: langData.base.appframe.system.associationRole,
    ...props,
    userId: that.roUserId,
    gkUsersTabId: that.roGkUsersTabId,
    gkCompanyTabId: that.roGkCompanyTabId,
    defaultButton: true,
    refresh: tableRefresh,
    onOk(a, b) {
      b.relateRole(null, () => {
        a.close()
      })
    },
    onCancel(a, b) {
    }
  })
}

const showUnbindRoleModal = () => {
  const that = _this
  console.log(that)
  _this.$openModal(<RelatedRoleList />, {
    title: langData.base.appframe.system.unbindRole,
    ...props,
    userId: that.roUserId,
    gkUsersTabId: that.roGkUsersTabId,
    gkCompanyTabId: that.roGkCompanyTabId,
    defaultButton: true,
    refresh: tableRefresh,
    onOk(a, b) {
      b.relateRole(null, () => {
        a.close()
      })
    },
    onCancel(a, b) {
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}
const _renderUserRoleList = () => {
  return (
    <div>
      <Row gutter={12}>
        <Col span={24}>
          <DataTable
            dataFormId="collection-CollectionUserRoleList"
            contextPath="after"
            params={{
              userId: _this.roUserId, gkUsersTabId: _this.gkUsersTabId,
              gkCompanyTabId: _this.gkCompanyTabId
            }}
            formReady={formReady}
          />
        </Col>
      </Row>
    </div>
  )
}
</script>