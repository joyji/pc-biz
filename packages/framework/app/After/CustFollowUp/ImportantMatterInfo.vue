<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", "readOnly"]);
const _this = getCurrentInstance().proxy;

const text1 = '示例：\n担保人XXX已离职\n实控人已变更';

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  if (props.readOnly) {
    _this.voinfo.setValueReadonly('significantDifference', true);
    _this.voinfo.setReadingMode('significantDifference', true);
    _this.voinfo.setValueReadonly('litigationSituation', true);
    _this.voinfo.setReadingMode('litigationSituation', true);
    _this.voinfo.setValueReadonly('purposeFund', true);
    _this.voinfo.setReadingMode('purposeFund', true);
    _this.voinfo.setValueReadonly('importantPersonChange', true);
    _this.voinfo.setReadingMode('importantPersonChange', true);
    _this.voinfo.setValueReadonly('importantInvestPlan', true);
    _this.voinfo.setReadingMode('importantInvestPlan', true);
    _this.voinfo.setValueReadonly('ortherImportantMatter', true);
    _this.voinfo.setReadingMode('ortherImportantMatter', true);
    _this.voinfo.setValueReadonly('lateRiskFocus', true);
    _this.voinfo.setReadingMode('lateRiskFocus', true);
    _this.voinfo.setValueReadonly('triggerSignificantPending', true);
    _this.voinfo.setReadingMode('triggerSignificantPending', true);
  }

  // placeholder 自定义换行
  _this.voinfo.setItemTemplate("importantPersonChange", (text, record, index) => {
    return (
      <TextArea rows={4} placeholder={text1} value={text} style={{ width: '100%' }} />
    )
  })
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
  // console.log('custfollowup-ImportantMatterInfo save');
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
      <DetailInfo dataFormId="custfollowup-ImportantMatterInfo"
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
<style lang="less">
.inputBox {
  position: relative;
}

.custom-placeholder {
  position: absolute;
  top: 8px;
  left: 12px;
  color: #aaa;
  white-space: pre-wrap;
  pointer-events: none;
  z-index: 10;
}
</style>
