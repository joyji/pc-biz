<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { DataTablePicker, DetailInfo, NumberInput, openModal } from "@amix/components";

const _this = getCurrentInstance().proxy;
const props = defineProps({ recordId: String });

const state = reactive({ ...props });

const getVoInfo = () => {
  return _this.voinfo;
};
// const state = reactive({
//     voinfo:null
// });

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  // state.voinfo.setItemVisible('managerName', true);
  // state.voinfo.setItemRequired('managerName', true);

  _this.voinfo.setItemSuffix("managerName", (value, item) => {
    return appendManageInput();
  });
};

const appendManageInput = () => {
  return (
    <DataTablePicker
      dataFormId="customer-ManagerList"
      pageSize={10}
      title="请选择项目经理"
      onOk={(e, row) => {
        row &&
          _this.voinfo.setData({
            managerId: row.id,
            managerName: row.name,
            departmentName: row.fullName,
            departmentId: row.orgCode,
          });
      }}
      contextPath={"config"}
    />
  );
};

const onSubmit = () => {
  return new Promise((resolve, reject) => {
    insThis.voinfo.validate((err, values) => {
 alert('managerId'+values)
      alert('managerId'+err)
      debugger
      var managerId = insThis.voinfo.managerId;
      alert('managerId'+managerId)
      if (!err) {
        resolve(insThis.voinfo.getData());
      } else {
        _this.$Message.warn("存在必输项未输入！");
        reject();
      }
    });
  });
};
const render = () => {
  return (
    <DetailInfo
      dataFormId={"miniprogram-HighUser"}
      contextPath={"cust"}
      formReady={formReady}
      params={{ recordId: state.recordId }}
    />
  );
};
defineExpose({
  onSubmit: onSubmit,
  getVoInfo,
});
</script>

<style lang="less"></style>
