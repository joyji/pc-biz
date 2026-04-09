<template>
  <component :is="_renderUnRelatedRoleList" />
</template>

<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps({
  userId: String,
  gkUsersTabId: String,
  gkCompanyTabId: String,
  refresh: Object
});

_this.roUserId = props.userId;
_this.roGkUsersTabId = props.gkUsersTabId
_this.roGkCompanyTabId = props.gkCompanyTabId

const formReady = (voList) => {
  _this.voList = voList
}

const relateRole = (e, cb) => {
  const that = _this
  const selectedRows = that.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }
  const url = `/collection/company/relateRoles/${that.roUserId}`
  _this.$rest.post(url, selectedRows, null, 'after').then(() => {
    _this.$refresh()
    _this.$Message.success(langData.base.appframe.system.associatedSuccess)
  }).catch((res) => {
    _this.$Message.error(res.message)
  })
  cb && cb()
}

const _renderUnRelatedRoleList = () => {
  return (
    <div>
      <Row>
        <Col span={24}>
          <DataTable
            dataFormId="collection-CollectionUnrelatedRoleList"
            selectionType="multiple"
            contextPath="after"
            params={{
              userId: _this.roUserId, gkUsersTabId: _this.roGkUsersTabId,
              gkCompanyTabId: _this.roGkCompanyTabId
            }}
            formReady={formReady}
          />
        </Col>
      </Row>
    </div>
  )
}
defineExpose({ relateRole })
</script>
