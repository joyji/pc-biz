<template>
  <component :is="renderPaymentCalcDBInfo"/>
</template>
<script lang="jsx" setup>
import {Button, DataTable, DetailInfo} from "@amix/components";
import {reactive} from 'vue';


let _this  = getCurrentInstance().proxy
const state = reactive({
  doingCalc: false
})
const formReadyList = (formList) => {
  _this.formList = formList;
  _this.formList.addTemplate([
    <Button type="primary"
            loading={state.doingCalc}
            icon={'Icon-Card-Calculator'}
            onClick={exeCalc}
            style={{marginRight: '5px'}}

    >{langData.base.appframe.showCase.calculate}</Button>
  ]);
  _this.formList.addTemplate([
    <Button type="primary"
            icon={'save'}
            onClick={saveLoanAccount}
            style={{marginRight: '5px'}}

    >{langData.base.appframe.showCase.save}</Button>
  ]);
  _this.formList.addTemplate([
    <Button type="primary"
            icon={'Icon-Btn-Delete1'}
            onClick={clearPaymentSchedule}
            style={{marginRight: '5px'}}

    >{langData.base.appframe.showCase.clear}</Button>
  ]);
};
const formReady = (formInfo) => {
  _this.formInfo = formInfo;

  _this.formInfo.setGroupTemplate('30', <DataTable
      dataFormId="demo-LacPaymentScheduleDBList"
      params={{loanId: '0006', loanSegmentId: '0002'}}
      formReady={formReadyList}
      showPagination={false}
      pageSize={999}
      size={'small'}
      requestData={true}
  />);
  _this.formInfo.setGroupReadingMode('20', true);
  _this.formInfo.setReadingMode('rateAppearMode', true);
  _this.formInfo.setReadingMode('paymentMode', true);
};
const clearPaymentSchedule = () => {

  const param = {};
  param.loanId = '0006';

  _this.formList.invoke('clearPaymentSchedule', param)
      .then((ret) => {

        _this.$Notify.success({message: langData.base.appframe.showCase.clearSuccess});
        _this.formList.refresh();
      }).catch(() => {
    _this.$Notify.info({

      message: langData.base.appframe.showCase.removalFailure
    });
  });
};

const exeCalc = (e, btnEvent) => {
  const loanData = _this.formInfo.getData();
  btnEvent.setLoading(true);
  state.doingCalc = true;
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
        // console.log('line:',paymentScheduleList);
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

        _this.formList.setData(paymentScheduleList);
      });
};

const saveLoanAccount = () => {
  _this.formInfo.invoke('saveLoadInfo', _this.formInfo.getData())
      .then((ret) => {
        const listDatas = _this.dataList.getData();
        listDatas.forEach(element => {
          element.loanId = ret.loanId;
          element.loanSegmentId = ret.loanSegmentId;
        });
        _this.dataList.setData(listDatas);
        _this.dataList.saveData().then(() => {

          _this.$Notify.success({message: langData.base.appframe.showCase.saveSuccess});
        });
      }).catch(() => {
    _this.$Notify.info({
      message: langData.base.appframe.showCase.saveFailed
    });
  });
};
const renderPaymentCalcDBInfo = () => {
  return (
      <div>
        <DetailInfo
            params={{k: 'v', loanId: "0006"}}
            labelWidth={"120px"}
            dataFormId="demo-LacLoanDBInfo"
            formReady={formReady}
            buttonFixed={true}
        />
      </div>
  );
}
</script>
