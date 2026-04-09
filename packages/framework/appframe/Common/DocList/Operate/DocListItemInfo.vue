<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(['itemId', 'objectId', 'objectType', "refresh"])
const _this = getCurrentInstance().proxy;
_this.itemId = props.itemId;
_this.objectId = props.objectId ? props.objectId : '0001';
_this.objectType = props.objectType ? props.objectType : 'INVEST_PLAN';

const state = reactive({});

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setItemSuffix('groupName', (value, item) => {
    return appendModalInput();
  });
}
const appendModalInput = () => {
  return <DataTablePicker
      dataFormId="common-CmonDocListGroupList"
      params={{
        objectId: _this.objectId,
        objectType: _this.objectType
      }}
      showPagination={false}
      pageSize={999}
      title={props?.title || langData.base.appframe.common.selectADocumentListingGrouping}
      onOk={(e, row) => {
        _this.voInfo.setData({
          groupId: row.groupId,
          groupCode: row.groupCode,
          groupName: row.groupName
        });
      }}/>;
}
const docListItemInfoSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.common.saveFailed);
    } else {
      const {
        refresh
      } = props;
      refresh && refresh();
    }
    cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="common-CmonDocListItemInfo"
        params={{
          itemId: _this.itemId,
          objectId: _this.objectId,
          objectType: _this.objectType
        }}
        dataReady={dataReady}
        labelWidth={158}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
