<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", "readOnly"]);
const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  if (props.readOnly) {
    _this.voInfo.setReadingMode('actualFollowUpDate', true);
    _this.voInfo.setReadingMode('visitor', true);
    _this.voInfo.setValueReadonly('actualFollowUpDate', true);
    _this.voInfo.setValueReadonly('visitor', true);
  }
};

const handleSave = (isNoValidate) => {
  return new Promise((resolve, reject) => {
    if (isNoValidate) {
      _this.voInfo.saveData(null, null, isNoValidate).then((res) => {
        resolve && resolve(res);
      }).catch((e) => {
        reject && reject(e);
      });
    } else {
      _this.voInfo.validate((error) => {
        if (!error) {
          _this.voInfo.saveData().then((res) => {
            resolve && resolve(res);
          }).catch((e) => {
            reject && reject(e);
          });
        } else {
          reject && reject(error);
        }
      });
    }
  });
};


const handleValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate((error) => {
      if (error) {
        reject && reject(error);
      } else {
        resolve && resolve(true);
      }
    });
  });
};

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="custfollowup-FollowUpBasicInfo"
        params={{ id: props.param.id }}
        contextPath="after"
        saveMessageEnable={false}
        formReady={formReady}
      />
    </div>
  );
};
defineExpose({ handleSave, handleValidate });
</script>
