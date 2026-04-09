<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id", "payer", "followHandId", "refresh"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("status", "Y");
  _this.voinfo.setValue("payer", props.payer);
  _this.voinfo.setValue("followHandId", props.followHandId);

  _this.voinfo.addValidate('dateChange', (value, object) => {
    return new Promise((resolve, reject) => {
      const date = new Date();
      const year = date.getFullYear()
      let month = date.getMonth() + 1
      let day = date.getDate()
      if (month >= 1 && month <= 9) {
        month = '0' + month
      }
      if (day >= 1 && day <= 9) {
        day = '0' + day
      }
      if (value && new Date(value) < new Date(year + "-" + month + "-" + day)) {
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
      .then(() => {
        _this.$Notify.success('停催成功！')
        props.refresh()
        modal.close()
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};
const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-StopCollInfo"
        formReady={formReady}
        saveMessageEnable={false}
        disabledContainer={true}
        contextPath="after"
        params={{ id: props.id, type: "stopColl" }} />
    </div>
  );
};
defineExpose({ save });
</script>
