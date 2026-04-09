<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps({
  param: Object,
  setStatus: Function
});

const _this = getCurrentInstance().proxy;

const role = ref('');
const formReady = (voinfo) => {
  _this.voinfo = voinfo;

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
const dataReady = (voinfo) => {
  _this.voinfo = voinfo;

  changeCaseFollowType(_this.voinfo.getValue('caseFollowType'))

  _this.voinfo.setItemOnChange('caseFollowType', (value) => {
    changeCaseFollowType(value)
  })
}


const changeCaseFollowType = (value) => {
  if (value === 'LeaveCase') {
    _this.voinfo.setItemVisible('startDate', true)
    _this.voinfo.setItemRequired('startDate', true)
    _this.voinfo.setItemVisible('createdTime', false)
    _this.voinfo.setItemRequired('createdTime', false)
    props.setStatus('N')
  } else {
    _this.voinfo.setItemVisible('startDate', false)
    _this.voinfo.setItemRequired('startDate', false)
    _this.voinfo.setItemVisible('createdTime', true)
    _this.voinfo.setItemRequired('createdTime', true)
    props.setStatus('Y')
  }
}

const save = () => {
  _this.voinfo.validate()
  return _this.voinfo.saveData()

}
const render = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="collection-LeaveQuashCaseInfo"
            contextPath="after"
            formReady={formReady}
            dataReady={dataReady}
            params={{id: props.param.ObjectId}}
            reading={props.param.readOnly}
        />

      </div>
  );
};
defineExpose({save});
</script>
