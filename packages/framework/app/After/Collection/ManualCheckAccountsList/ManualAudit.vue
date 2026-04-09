<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { utils } from '@amix/tools';

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const { formatDate } = utils;

// 初始化输入框数据
const fillData = () => {
  const listInfo = props.param
  _this.voinfo.setDefaultData({
    repaymentCustId: listInfo.repaymentCustId,
    capitalScheduleId: listInfo.capitalScheduleId,
    repaymentCustName: listInfo.repaymentCustName,
    contractNumber: listInfo.contractNo,
    contractId: listInfo.contractId,
    batchNo: listInfo.seqNo,
    scheduleDate: listInfo.scheduleDate,
    scheduleAmt: listInfo.scheduleAmt,
    residueRent: listInfo.residueRent,
    residuePrincipal: listInfo.residuePrincipal,
    residueInterest: listInfo.residueInterest,
    // localMatchedInterest: props.param.localMatchedInterest || null,
    // localMatchedCorpus: props.param.localMatchedCorpus || null,
    // arrivalDate: props.param.arrivalDate || formatDate(new Date(), 'yyyy-MM-dd'),
    arrivalDate: formatDate(new Date(), 'yyyy-MM-dd'),
    remark: props.param.remark || '',
    specialRemark: props.param.specialRemark || ''
  })
}
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  // 添加本金、利息change事件
  voinfo.setItemOnChange('localMatchedCorpus', localMatchedCorpusChange);
  voinfo.setItemOnChange('localMatchedInterest', localMatchedInterestChange);
  fillData()

  _this.voinfo.addValidate('dateChange', (value, object) => {
    return new Promise((resolve, reject) => {

      if (value && new Date(value) >  new Date().getTime()) {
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

// 本次到账本金校验
const localMatchedCorpusChange = (value) => {
  if (!value || value <= 0) return
  if (value > props.param.residuePrincipal) {
    _this.$Modal.error({
      title: '保存失败',
      content: '本次到账本金不能大于本金余额'
    });
    nextTick(() => {
      _this.voinfo.setData({
        localMatchedCorpus: 0,
      })
    })
  }
}
// 本次到账利息校验
const localMatchedInterestChange = (value) => {
  if (!value || value <= 0) return
  if (value > props.param.residueInterest) {
    _this.$Modal.error({
      title: '保存失败',
      content: '本次到账利息不能大于利息余额'
    });
    nextTick(() => {
      _this.voinfo.setData({
        localMatchedInterest: 0,
      })
    })
  }
}
// 人工查账保存
const save = () => {
  return new Promise((resolve, reject) => {
    const d = _this.voinfo.getData()
    _this.voinfo.setData({
      ...d,
      remark: d.remark ? d.remark.trim() : '',
      specialRemark: d.specialRemark ? d.specialRemark.trim() : '',
    })
    _this.voinfo.saveData().then(res => {
      _this.$Message.success('保存成功！');
      resolve && resolve(res);
    }).catch(e => {
      if (!e.errorFields) {
        _this.$Modal.error({
          title: '保存失败',
          content: e.message
        });
        reject && reject(e);
      }
    });
  });
}

const render = () => {
  return <div>
    <DetailInfo dataFormId="manualcheckaccounts-ManualCheckAccountsInfo"
      saveMessageEnable={false}
      formReady={formReady}
      contextPath="after"
    />
  </div>;
}
defineExpose({ save })
</script>
