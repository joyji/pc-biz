<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id", "followHandId", "corpId", "refresh", "payer"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("status", "Y");
  _this.voinfo.setValue("collBasicInfoId", props.id);
  _this.voinfo.setValue("followHandId", props.followHandId);
  _this.voinfo.setValue("corpId", props.corpId);
  _this.voinfo.setValue("payer", props.payer);
  // 20240924 隐藏生效天数字段，默认给值30天
  _this.voinfo.setValue("effectDays", 30);

  _this.voinfo.addValidate('dateChange', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value && new Date(value) < Date.now() - 8.64e7) {
        resolve({
          passed: false,
          message: '日期选择不可早于当天日期！'
        })
      } else {
        resolve({ passed: true })
      }
    })
  });
};

const save = (modal) => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        _this.$Notify.success('留案成功！')
        props.refresh()
        modal.close()
      })
      .catch((e) => {
        _this.$Message.error(e.message);
        reject && reject(e);
      });
  });
};

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-LeaveCaseInfo"
        formReady={formReady}
        disabledContainer={true}
        saveMessageEnable={false}
        contextPath="after"
        params={{ id: props.id, type: "leaveCase" }
        } />
    </div>
  );
};
defineExpose({ save });
</script>
