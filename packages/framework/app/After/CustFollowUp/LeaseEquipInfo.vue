<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", "readOnly"]);
const _this = getCurrentInstance().proxy;

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  if (props.readOnly) {
    _this.voinfo.setValueReadonly('isChangeAddress', true);
    _this.voinfo.setReadingMode('isChangeAddress', true);
    _this.voinfo.setValueReadonly('isNormalUse', true);
    _this.voinfo.setReadingMode('isNormalUse', true);
    _this.voinfo.setValueReadonly('ortherRemark', true);
    _this.voinfo.setReadingMode('ortherRemark', true);
  }

};

const handleSave = (isNoValidate) => {
  return new Promise((resolve, reject) => {
    if (isNoValidate) {
      _this.voinfo.saveData(null, null, isNoValidate).then((res) => {
        resolve && resolve(res);
      }).catch((e) => {
        reject && reject(e);
      });
    } else {
      _this.voinfo.validate((error) => {
        if (!error) {
          _this.voinfo.saveData().then((res) => {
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
  // console.log('custfollowup-LeaseEquipInfo save');
  // return new Promise((resolve, reject) => {
  //   _this.voinfo.saveData().then((res) => {
  //       resolve && resolve(res);
  //     }).catch((e) => {
  //       reject && reject(e);
  //     });
  // });
};


const handleValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo.validate((error) => {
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
      <div style="color:red;font-weight: bold; margin-right: 20px;">{'要求对新品回项目整机及铭牌进行定位拍照，打包项目拍照比例不低于50%。'}</div>
      <div>
        <DetailInfo dataFormId="custfollowup-LeaseEquipInfo"
          params={{ id: props.param.id }}
          contextPath="after"
          saveMessageEnable={false}
          formReady={formReady}
        />
      </div>
    </div>
  );
};
defineExpose({ handleSave, handleValidate });
</script>
