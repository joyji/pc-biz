<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps(['itemId', 'objectId', 'objectType', 'groupCode', "refresh"])
const _this = getCurrentInstance().proxy;

const dataReady=(voInfo)=> {
  _this.voInfo = voInfo;
  _this.voInfo.setValue('groupCode', props.groupCode);
}
const docListItemInfoSave=(cb)=> {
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

const render = ()=> {
  return <div>
    <DetailInfo
        dataFormId="common-CmonDocListItemInfoHidingGroup"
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
