<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import dayjs from 'dayjs';

const props = defineProps(['businessId', 'readOnly', 'changeContentDetailInfo']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  // 变更后起租日 actualStartDate
  // 起租日 startDate
  _this.voInfo.addValidate('actualStartDateValid', (value, object) => {
    return new Promise((resolve, reject) => {
      const startDateV = _this.voInfo.getValue('startDate');
      if (new Date(startDateV).getTime() !== new Date(value).getTime()) {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '【变更后起租日】不可等于【变更前起租日】！'
        })
      }
    })
  });
  _this.voInfo.setItemTemplate('actualStartDate', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDateMin}
        value={text}
      />
    )
  });
}

const dataReady = () => {
  setDisableActualStartDate();
}

// 限制 变更后起租日必须大等于变更起始日
const disabledDateMin  = (current) => {
  const changeStartDateTextV = props.changeContentDetailInfo.getValue('changeStartDateText'); //  变更起始日 changeStartDateText
  const datastamp = current.toDate(); // 当前日期
  const start = dayjs(changeStartDateTextV).valueOf();
  if (datastamp >= start ) return false // 可选
  return true // 不可选
}

const setDisableActualStartDate = () => {
  const changeStartDateTextV = props.changeContentDetailInfo && props.changeContentDetailInfo.getValue('changeStartDateText'); //  变更起始日 changeStartDateText
  _this.voInfo.setValueReadonly('actualStartDate', !changeStartDateTextV);
  !changeStartDateTextV && _this.voInfo.setItemTips('actualStartDate', '请先选择【变更起始日】！');
  !changeStartDateTextV && props.changeContentDetailInfo && props.changeContentDetailInfo.validateItem('changeStartDateText');
  !changeStartDateTextV && _this.voInfo.setValue('actualStartDate', null);
  changeStartDateTextV && _this.voInfo.setItemTips('actualStartDate', null);
}

const voInfoValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate(error => {
      if (!error) {
        resolve && resolve('success');
      }
    });
  });
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeStartDateChangeInfo"
      formReady={formReady}
      dataReady={dataReady}
      reading={props.readOnly}
      saveMessageEnable={false}
      contextPath="after"
      params={{businessId: props.businessId}}
    />
  )
}

defineExpose({
  _this,
  voInfoValidate,
  setDisableActualStartDate
})

</script>
