<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DetailInfo, Upload} from '@amix/components';
import {is} from "bpmn-js/lib/util/ModelUtil";

const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
_this.childWindow = {};
const props = defineProps({
  id: {
    type: String
  },
  isModify: {
    type: Boolean
  }
})

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  const isModify = props.isModify;
  if (isModify) {
    _this.voinfo.setValueReadonly('area', true);
  }


  _this.dictItems = JSON.parse(JSON.stringify(
      _this.voinfo.getDictItems('area')
  ))
  _this.voinfo.setItemDict('area', () => {
    return _this.dictItems.filter(item => item.code.substring(2, 6) === '0000')
  })

}

const saveData = (cb) => {
  _this.voinfo.saveData((err, values) => {
    cb(err, values);
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="configuration-HigRiskAreasInfo"
        formReady={formReady}
        nospaces
        // autoScroll={true}
        params={{id: props.id}}
    />
  </div>;
}

defineExpose({saveData});

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
