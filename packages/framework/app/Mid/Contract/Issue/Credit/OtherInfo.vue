<template>
  <component :is="_renderOtherInfo"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["param", "reading", "setReady", "bizTypeOnChange"]);
let insThis = {}
insThis.contractApplyId = props.param.contractApplyId || props.contractApplyId;
insThis.roId = props.id;
const state = reactive({
  readOnly: props.reading,
});
const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
};

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
  if (!state.readOnly) {
    // insThis.voInfo.setItemSuffix("projAssistName", () => {
    //   return (
    //     <DataTablePicker
    //       dataFormId="contractissue-pickUser"
    //       pageSize={10}
    //       title="请选择协办人"
    //       onOk={(e, row) => {
    //         row &&
    //           insThis.voInfo.setData({
    //             projAssistName: row.name + "（" + row.code + "）",
    //             projAssistId: row.id,
    //           });
    //       }}
    //     />
    //   );
    // });
  }
};

const saveOtherInfo = (cb) => {
  // insThis.voInfo.saveData((err, values) => {
  //   if (err) {
  //     _this.$Message.error(langData.base.appframe.system.saveFailed);
  //   } else {
  //     _this.$refresh();
  //   }
  //   cb(err, values);
  // });
};
const tempSaveOtherInfo = () => {
  // return new Promise((resovle, reject) => {
  //   Promise.all([insThis.voInfo.saveWithoutValidate()])
  //     .then((r) => {
  //       resovle();
  //     })
  //     .catch((e) => {
  //       reject(e);
  //     });
  // });
  return new Promise((resovle, reject) => {
    resovle();
  });
};

const _renderOtherInfo = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-CreditOtherInfo"
      dataReady={dataReady}
      contextPath="mid"
      formReady={formReady}
      params={{ contractApplyId: insThis.contractApplyId }}
      reading={props.reading}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveOtherInfo,
  tempSaveOtherInfo,
});
</script>
<style lang="less"></style>
