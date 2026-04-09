<template>
  <component :is="renderImplicationPayment"/>
</template>
<script lang="jsx" setup>
import {Button, DataTable, DetailInfo} from "@amix/components"
import {reactive} from 'vue';


let _this  = getCurrentInstance().proxy
const props = defineProps({
  data: Object,
  paymentSchedule: String,
  dataformId: String
})
const state = reactive({
  doingCalc: false,
  data: props.data,
  paymentSchedule: props.paymentSchedule,
  dataformId: props.dataformId
})
const formReady = (formInfo) => {
  _this.formInfo = formInfo;
  _this.formInfo.setGroupTemplate('30', <DataTable
      dataFormId={state.dataformId}
      params={{code: 'BeanPersonList'}}
      formReady={formReadyList}
      showPagination={false}
      size={'small'}
      requestData={false}
      editMode={true}
  />);
  _this.formInfo.setGroupReadingMode('20', true);
  _this.formInfo.setReadingMode('rateAppearMode', true);
  _this.formInfo.setReadingMode('paymentMode', true);
  _this.formInfo.setData(state.data);
};
const dataReady = (dataInfo) => {
  _this.formInfo.setData(state.data);
};
const formReadyList = (formList) => {
  _this.formList = formList;

  _this.formList.addTemplate([
    <Button type="primary"
            loading={state.doingCalc}
            icon={'Icon-Card-Calculator'}
            onClick={exeCalc}

    >{langData.base.appframe.showCase.calculate}</Button>
  ]);
  _this.formList.setData(props.paymentSchedule);
};
const exeCalc = (e, btnEvent) => {

  const loanData = _this.formInfo.getData();
  /* let segmentList = [];
  let segment = {segmentLoanAmt:loanData.totalAmt,startDate: loanData.startDate,rateAppearMode:this.state.data.rateAppearMode,segmentTerms:loanData.terms,paymentMode:this.state.data.paymentMode,interestCalcMode:loanData.interestCalcMode};

  segment.scheduleList = scheduleList;
  segmentList[0]=segment;*/
  loanData.scheduleList = state.paymentSchedule;
  btnEvent.setLoading(true);
  state.doingCalc = true
  _this.formInfo.invoke('exeCalc', loanData)
      .then((ret) => {
        btnEvent.setLoading(false);
        const segmentList = ret.segmentList;
        const paymentScheduleList = [];
        segmentList.forEach((value, index, array) => {
          const scheduleList = value.scheduleList;
          scheduleList.forEach((schedule) => {
            paymentScheduleList.push(schedule);
          })
        });
        const segment = ret.segmentList && ret.segmentList[0];
        if (!segment) return;
        const segmentData = {
          baseRateGrade: segment.baseRateGrade,
          baseRate: segment.baseRate,
          interestRate: segment.interestRate,
          perTermPrincipal: segment.perTermPrincipal,  //每期还本金
          perTermPaymentAmt: segment.perTermPaymentAmt //每期还利息
        };
        const loanData = {
          loanAmt: ret.loanAmt,                        //总共债权金额
          totalPaymentAmt: ret.totalPaymentAmt,        //还款总额
          totalInterestAmt: ret.totalInterestAmt,      //还息总额
          actualXirr: ret.actualXirr,
          expiryDate: ret.expiryDate,
          segments: ret.segmentList.length,

        };
        _this.formInfo.setData(segmentData);
        _this.formInfo.setData(loanData);

        _this.dataList.setData(paymentScheduleList);
      });
}
const renderImplicationPayment = () => {
  return (
      <div>
        <DetailInfo
            params={{k: 'v'}}
            labelWidth={"120px"}
            dataFormId="demo-LacLoanInfo"
            formReady={formReady}
            dataReady={dataReady}
            buttonFixed={true}
            requestData={false}
        />
      </div>
  );
}
</script>
