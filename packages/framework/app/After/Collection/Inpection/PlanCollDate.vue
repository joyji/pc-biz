<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id", "saveType", "refresh", "siteId"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("saveType", props.saveType);
  _this.voinfo.setValue("siteId", props.siteId);
  if (props.saveType === 'CollApplyProcess') {
      _this.voinfo.setItemVisible("planCollDate", true);
      _this.voinfo.setItemVisible("actualCollDate", false);
    _this.voinfo.setItemRequired("planCollDate", true);
    _this.voinfo.setItemRequired("actualCollDate", false);

    _this.voinfo.addValidate('planDateChange', (value, object) => {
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
  } else {
      _this.voinfo.setItemVisible("planCollDate", false);
      _this.voinfo.setItemVisible("actualCollDate", true);
      _this.voinfo.setItemRequired("planCollDate", false);
      _this.voinfo.setItemRequired("actualCollDate", true);
    _this.voinfo.addValidate('actualDateChange', (value, object) => {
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
        if (value && new Date(value) > new Date(year + "-" + month + "-" + day)) {
          resolve({
            passed: false,
            message: '日期选择不可晚于当天日期！'
          })
        } else {
          resolve({ passed: true })
        }
      })
    });
  }



};
const save = (modal) => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then(() => {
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
      <DetailInfo dataFormId="inpection-PlanCollDate"
        formReady={formReady}
        contextPath="after"
        params={{ id: props.id}}
      />
    </div>
  );
};
defineExpose({ save });
</script>
