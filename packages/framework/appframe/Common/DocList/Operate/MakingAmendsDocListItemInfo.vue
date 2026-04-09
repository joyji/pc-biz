<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(['itemId', 'itemCode', 'itemReading', "refresh"])
const _this = getCurrentInstance().proxy;

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  if (props.itemReading) {
    _this.voInfo.setValueReadonly('makeAmends', true);
    _this.voInfo.setValueReadonly('amendDate', true);
  }
  if (props.itemReading || props.itemCode) {
    _this.voInfo.setValueReadonly('itemName', true);
    _this.voInfo.setValueReadonly('importance', true);
  }
  _this.voInfo.setItemOnChange('makeAmends', makeAmendsOnChange);
  makeAmendsOnChange(_this.voInfo.getValue('makeAmends'));
}
const makeAmendsOnChange = (value) => {
  if (value === 'Y') {
    _this.voInfo.setItemRequired('amendDate', true);
    _this.voInfo.setValue('amendStatus', '10');
  } else {
    _this.voInfo.setItemRequired('amendDate', false);
    _this.voInfo.setValue('amendStatus', '');
  }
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
        dataFormId="common-CmonMakingAmendsDocListItemInfo"
        params={{
          itemId: props.itemId,
          objectId: props.objectId,
          objectType: props.objectType
        }}
        dataReady={dataReady}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
