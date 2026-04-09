<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";
import env from "@/../app/Prod/env";

const _this = getCurrentInstance().proxy;

const props = defineProps(["custId", "param"]);

onMounted(() => { });
const formReady = (voList) => {
  _this.voList = voList;
};
const dataReady = (voList) => {
  _this.voList = voList;
};

// 发起重大事项流程
const startMajorEventFlow = (cb) => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length > 1) {
    _this.$Message.warn("只能选择一项数据");
    return;
  } else if (selected.length === 0) {
    _this.$Message.warn("请选择一条数据发起流程！");
    return;
  }
  _this.$openLoading('发起重大事项审批流程中。。。',2000, { maxHeight: 'unset' })
  // 拿到当前用户的数据
  _this.voList.invoke("startMajorEventProgress", {
    custId: selected[0].custId,
  }).then((res) => {
    _this.$closeLoading()
    _this.$flexTabs.open("重大事项审批流程", "After/Major/Detail/Processor/MajorEventApproveFlowProcessor", {
      record: res,
      preId: _this.$param().__id
    });
    cb && cb()
  }).catch(err => {
    _this.$closeLoading()

    _this.$Message.error(err.message);
  })
};



const getChooseData = () => {
  const selectRow = _this.voList.getSelectedRows();

}


const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    // cb(err, values);
    console.log(err, values)
  });
};
const render = () => {
  return (
    <DataTable
      dataFormId="major-MajorCustomerListPicker"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{ custId: props.custId, taskNo: props.taskNo }}
      context={env.context}
    />
  );
};
defineExpose({
  saveData,
  startMajorEventFlow
});
</script>
