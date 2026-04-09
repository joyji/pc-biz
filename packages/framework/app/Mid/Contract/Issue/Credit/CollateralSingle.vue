<template>
  <component :is="_renderCollateralSingle"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(["param", "reading"]);
insThis.contractApplyId = props.param.contractApplyId || props.contractApplyId;
insThis.collId = props.param.collId || props.collId;
insThis.roId = props.id;

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})


const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  if (insThis.voInfo.getData().id == null) {
    insThis.voInfo.setValue("projManageId", insThis.projManageId);
  } else {
    insThis.voInfo.setValueReadonly("collateralType", true);
  }

  handleCollateralType(insThis.voInfo.getValue("collateralType"));
};
const formReady = (voInfo) => {
  insThis.voInfo = voInfo;

  insThis.voInfo.addValidate("amtPositive", (value, object) => {
    // console.log(object);
    return new Promise((resolve, reject) => {
      if (value == null || parseFloat(value) > 0) {
        resolve({ passed: true });
      } else {
        resolve({
          passed: false,
          message: "必须为正数",
        });
      }
    });
  });

  insThis.voInfo.addValidate("beforeToday", (value, object) => {
    return new Promise((resolve, reject) => {
      if (value == null || Date.parse(value) <= new Date().getTime()) {
        resolve({ passed: true });
      } else {
        resolve({
          passed: false,
          message: "必须小于等于当前日期",
        });
      }
    });
  });

  insThis.voInfo.setItemSuffix("mortgagor", () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_mortgagor"
        pageSize={10}
        contextPath={'cust'}
        title="请选择客户"
        onOk={(e, row) => {
          row &&
            insThis.voInfo.setData({
              mortgagor: row.custName,
              mortgagorId: row.id,
            });
        }}
      />
    );
  });

  insThis.voInfo.setItemOnChange("collateralType", (value) => {
    insThis.voInfo.setValue("collateralSpecies", null);
    handleCollateralType(value);
  });
};

const handleCollateralType = (value) => {
  insThis.voInfo.setValueReadonly("collateralSpecies", false);

  if (value == null || value == "") {
    insThis.voInfo.setValueReadonly("collateralSpecies", true);
  } else if ("01" == value) {
    let dictItems = insThis.voInfo.getDictItems("CollateralSpeciesAll");
    insThis.voInfo.setItemDict("collateralSpecies", () => {
      return dictItems.filter((item) =>
        ["01", "02", "03", "04", "05"].contains(item.code)
      );
    });
  } else if ("02" == value) {
    let dictItems = insThis.voInfo.getDictItems("CollateralSpeciesAll");
    insThis.voInfo.setItemDict("collateralSpecies", () => {
      return dictItems.filter(item => ['06', '07', '08', '09', '10','11','12','13','14','15','16','17'].contains(item.code));
    });
  }
};

const saveCollateralSingle = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed);
    }
    cb(err, values);
  },{contractApplyId: insThis.contractApplyId});
};

const _renderCollateralSingle = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-CollateralInfoSingle"
      dataReady={dataReady}
      contextPath="mid"
      formReady={formReady}
      params={{ collateralId: props.param.collId || "-1"}}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveCollateralSingle,
});
</script>
<style lang="less"></style>
