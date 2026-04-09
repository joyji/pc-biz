<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { Spin } from 'ant-design-vue';


const props = defineProps(['param', 'readOnly']);

const _this = getCurrentInstance().proxy;

const state = reactive({ isRentVerification: false, isScheduleVerification: false ,ready:false});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;

  _this.$rest.post(`/fund/redrush/isVerification/${props.param.contractId}`, null, null, 'after').then((value) => {
    if (value.code === '00000000') {
      state.ready = true
      state.isRentVerification = value.data.isRentVerification === 'Y';
      state.isScheduleVerification = value.data.isScheduleVerification === 'Y';
    }
  }).catch((error) => {
    _this.$Message.error(error.message);
  });
}

const rentOptionalFormReady = (voList) => {
  _this.rentOptionalVoList = voList;

  if (!props.readOnly) {
    _this.rentOptionalVoList.addButton([
      {
        name: '红冲',
        type: 'primary',
        selectBind: true,
        onClick: rentRedRush
      },
    ]);
  }
}

const rentRedRush = () => {
  const rows = _this.rentOptionalVoList.getSelectedRows();
  console.log(rows.length);
  rows.sort((a,b)=> a.seqNo -b.seqNo) ;
  let passFlag = false;
  for(let i=0;i<rows.length;i++){
    const r=rows[i];
    if (r.redRushFlag === 'Y') {
      _this.$Message.error('第' + r.seqNo + '期已经被红冲不能再红冲！');
      passFlag = true;
      return
    }
  }
  // rows.forEach(item => {
  //   if (item.redRushFlag === 'Y') {
  //     _this.$Message.error('第' + item.seqNo + '期已经被红冲不能再红冲！');
  //     passFlag = true;
  //   }
  // });
  if(passFlag){
    return;
  }

  _this.$rest.post(`/fund/redrush/rentRedRush/${props.param.redRushId}`, rows, null, 'after').then((data) => {
    if (data.code === '00000000') {
      _this.$Message.success('红冲成功！');
      _this.rentOptionalVoList.refresh();
      _this.rentChooseVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '红冲失败');
  });
}

const rentChooseFormReady = (voList) => {
  _this.rentChooseVoList = voList;
  if (!props.readOnly) {
    _this.rentChooseVoList.addButton([
      {
        name: '删除',
        type: 'primary',
        selectBind: true,
        onClick: delRentRedRush
      },
    ]);
  }
}

const delRentRedRush = () => {
  const row = _this.rentChooseVoList.getSelectedRow();

  _this.$rest.post(`/fund/redrush/delRedRush/${row.redRushDetailId}`, {}, null, 'after').then((data) => {
    if (data.code === '00000000') {
      _this.$Message.success('删除成功！');
      _this.rentOptionalVoList.refresh();
      _this.rentChooseVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '删除失败');
  });
}

const scheduleOptionalFormReady = (voList) => {
  _this.scheduleOptionalVoList = voList;
  if (!props.readOnly) {
    _this.scheduleOptionalVoList.addButton([
      {
        name: '红冲',
        type: 'primary',
        selectBind: true,
        onClick: scheduleRedRush
      },
    ]);
  }
}

const scheduleRedRush = () => {
  const rows = _this.scheduleOptionalVoList.getSelectedRows();
  rows.sort((a,b)=> a.seqNo -b.seqNo) ;
  let passFlag = false;
  for(let i=0;i<rows.length;i++){
    const r=rows[i];
    if (r.redRushFlag === 'Y') {
      _this.$Message.error("【" + r.scheduleName + '+' + r.amount + '】已经被红冲不能再红冲！');
      passFlag = true;
      return
    }
  }
  if(passFlag){
    return;
  }

  _this.$rest.post(`/fund/redrush/scheduleRedRush/${props.param.redRushId}`, rows, null, 'after').then((data) => {
    if (data.code === '00000000') {
      _this.$Message.success('红冲成功！');
      _this.scheduleOptionalVoList.refresh();
      _this.scheduleChooseVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '红冲失败');
  });
}

const scheduleChooseFormReady = (voList) => {
  _this.scheduleChooseVoList = voList;
  if (!props.readOnly) {
    _this.scheduleChooseVoList.addButton([
      {
        name: '删除',
        type: 'primary',
        selectBind: true,
        onClick: delScheduleRedRush
      },
    ]);
  }
}

const delScheduleRedRush = () => {
  const row = _this.scheduleChooseVoList.getSelectedRow();

  _this.$rest.post(`/fund/redrush/delRedRush/${row.redRushDetailId}`, {}, null, 'after').then((data) => {
    if (data) {
      _this.$Message.success('删除成功！');
      _this.scheduleOptionalVoList.refresh();
      _this.scheduleChooseVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '删除失败');
  });
}
/** 判断是否选择数据 */
const isChooseData = () => {
  const rentLength = _this.rentChooseVoList.getData()?.length || 0;
  const scheduleLength = _this.scheduleChooseVoList.getData()?.length || 0;
  if (rentLength > 0 || scheduleLength > 0) {
    return true;
  } else {
    _this.$Message.error('已选择数据列表暂无数据！');
    return false;
  }
}

/**
 * 对于核销开票的合同，款项红冲流程发起提交时，系统校验“已选数据”下的租金期次对应的开票任务状态是否为“处理中”或“处理成功”。
 * 
 * 若开票任务含以上两种状态，系统提示“红冲租金存在“处理中”或“处理成功”状态的开票任务，请及时处理！”。该提示为软性提示，不影响流程提交。
 */
const existInvoiceTask = () => {
  return _this.$rest.post(`/fund/redrush/isExistProcessInvoice/${props.param.redRushId}`, {}, null, 'after');
}


const saveData = () => {
  return _this.voInfo.saveData();
}

const render = () => {
  return (
    <div>
      <Fieldset legend={"合同基本信息"} showArrow={true}>
        <DetailInfo
          dataFormId="fund-RedRushContractInfo"
          formReady={formReady}
          params={{
            redRushId: props.param.redRushId,
            contractId: props.param.contractId,
          }}
          saveMessageEnable={false}
          reading={props.readOnly}
          contextPath="after"
        />
      </Fieldset>
    { state.ready?<><Fieldset legend={"红冲租金选择"} expanded={state.isRentVerification}>
        <Fieldset legend={"未选数据"} showArrow={true}>
          <DataTable
            dataFormId="fund-RedRushRentOptionalList"
            params={{
              redRushId: props.param.redRushId,
              contractId: props.param.contractId,
            }}
            formReady={rentOptionalFormReady}
            contextPath="after"
            selectionType={'multiple'}
          />
        </Fieldset>
        <Fieldset legend={"已选数据"} showArrow={true}>
          <DataTable
            dataFormId="fund-RedRushRentChooseList"
            params={{
              redRushId: props.param.redRushId,
            }}
            formReady={rentChooseFormReady}
            contextPath="after"
          />
        </Fieldset>
      </Fieldset>
      <Fieldset legend={"红冲资金选择"} expanded={state.isScheduleVerification}>
        <Fieldset legend={"未选数据"} showArrow={true}>
          <DataTable
            dataFormId="fund-RedRushScheduleOptionalList"
            params={{
              redRushId: props.param.redRushId,
              contractId: props.param.contractId,
            }}
            formReady={scheduleOptionalFormReady}
            contextPath="after"
            selectionType={'multiple'}
          />
        </Fieldset>
        <Fieldset legend={"已选数据"} showArrow={true}>
          <DataTable
            dataFormId="fund-RedRushScheduleChooseList"
            params={{
              redRushId: props.param.redRushId,
            }}
            formReady={scheduleChooseFormReady}
            contextPath="after"
          />
        </Fieldset>
      </Fieldset></>:<Spin style={{width:'100%'}}></Spin>}
    </div>
  )
}
defineExpose({
  isChooseData,
  existInvoiceTask,
  saveData
});
</script>
