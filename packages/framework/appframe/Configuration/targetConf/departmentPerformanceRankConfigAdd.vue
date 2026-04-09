<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { DataTablePicker, DetailInfo, NumberInput, openModal } from "@amix/components";
import { onUnmounted } from "vue";
const _this = getCurrentInstance().proxy;
const props = defineProps(["param", "reading"]);
let insThis = {};
_this.id = props.param.id;
const getVoInfo = () => {
  return insThis.voinfo;
};

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
  if (_this.id !== null && _this.id !== "") {
    insThis.voinfo.setValueReadonly("targetYear", true);
    insThis.voinfo.setValueReadonly("departmentName", true);
    insThis.voinfo.setValueReadonly("userStatus", true);
    insThis.voinfo.setValueReadonly("departmentId", true);
    
  }
};

const dataReady = (voinfo) => {};

const saveCollateralSingle = (cb) => {
  const data = insThis.voinfo.getData()
  console.log(data)
  insThis.voinfo
    .invoke("check", data)
    .then((res) => {
      if (res) {
        _this.$Modal.confirm({
          title: "年份确认",
          content: "此年份并非当前年份和次年年份是否确认新增?",
          onOk: () => {
            insThis.voinfo.saveData((err, values) => {
              if (err) {
                _this.$Message.error(langData.base.appframe.system.saveFailed);
              }
              cb(err, values);
            });
          },
        });
      } else {
        insThis.voinfo.saveData((err, values) => {
          if (err) {
            _this.$Message.error(langData.base.appframe.system.saveFailed);
          }
          cb(err, values);
        });
      }
    })
    .catch((e) => {
      _this.$Message.error(e.message);
    });
};

const render = () => {
  return (
    <DetailInfo
      dataFormId={"targetconf-departmentPerformanceRankConfigAdd"}
      contextPath={"config"}
      formReady={formReady}
      dataReady={dataReady}
      params={{ id: _this.id }}
    />
  );
};
defineExpose({
  getVoInfo,
  saveCollateralSingle,
});

//清理
onUnmounted(() => {
  Object.keys(insThis).map((key) => {
    insThis[key] = null;
  });
});
</script>

<style lang="less"></style>
