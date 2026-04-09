<template>
  <component :is="renderPaymentCalcInfo"/>
</template>
<script lang="jsx" setup>
import {Button, DataTable, DetailInfo} from "@amix/components";
import {reactive} from 'vue';


let _this  = getCurrentInstance().proxy
const props = defineProps({
  data: Object,

})
const state = reactive({
  doingCalc: false
})
const formReady = (formInfo) => {
  _this.formInfo = formInfo;

  _this.formInfo.setGroupTemplate('30', <DataTable
      dataFormId="demo-LacPaymentScheduleList"
      params={{code: 'BeanPersonList'}}
      dataReady={dataReadyList}
      formReady={formReadyList}
      showPagination={false}
      size={'small'}
      requestData={false}
  />);
  _this.formInfo.setGroupReadingMode('20', true);
  _this.formInfo.setReadingMode('rateAppearMode', true);
  _this.formInfo.setReadingMode('paymentMode', true);
  _this.formInfo.setData(props.data);

  _this.formInfo.setItemOnChange("payPoint", payPointOnChange);
};

const payPointOnChange = (value) => {
  if (value === 'FIXED_DAY') {
    _this.formInfo.setItemVisible("payFixedDay", true);
    _this.formInfo.setItemRequired("payFixedDay", true);
  } else {
    _this.formInfo.setItemVisible("payFixedDay", false);
    _this.formInfo.setItemRequired("payFixedDay", false);
  }
};

const dataReadyList = (dataList) => {
  _this.dataList = dataList;
  // this.dataList.addButton([{
  //     name: '计算',
  //     type: 'primary',
  //     icon: 'Icon-Card-Calculator',
  //     onClick: ()=>{
  //         this.exeCalc();
  //     }
  // }]);
};

const formReadyList = (formList) => {
  _this.formList = formList;
  _this.formList.addTemplate([
    <Button type="primary"
            loading={state.doingCalc}
            icon={'Icon-Card-Calculator'}
            onClick={exeCalc}

    >{langData.base.appframe.showCase.calculate}</Button>
  ])
};

const exeCalc = (e, btnEvent) => {
  const loanData = _this.formInfo.getData();
  btnEvent.setLoading(true);
  state.doingCalc = true;
  _this.formInfo.invoke('exeCalc', loanData)
      .then((ret) => {
        btnEvent.setLoading(false);
        // console.log('ret',ret);
        const segmentList = ret.segmentList;
        const paymentScheduleList = [];
        segmentList.forEach((value, index, array) => {
          const scheduleList = value.scheduleList;
          scheduleList.forEach((schedule) => {
            paymentScheduleList.push(schedule);
          })
        });
        // console.log('line:',paymentScheduleList);
        const segment = ret.segmentList && ret.segmentList[0];
        if (!segment) return;
        // this.voInfo.setData(ret);
        // this.voInfo.setValue('loanAmt',ret.loanAmt);
        // this.voInfo.setValue('expiryDate',ret.loanAmt);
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

        _this.formList.setData(paymentScheduleList);
      });
};
const renderPaymentCalcInfo = () => {
  return (
      <div>
        <DetailInfo
            params={{k: 'v'}}
            labelWidth={"120px"}
            dataFormId="demo-LacLoanInfo"
            formReady={formReady}
            buttonFixed={true}
        />
      </div>
  );
}

</script>
