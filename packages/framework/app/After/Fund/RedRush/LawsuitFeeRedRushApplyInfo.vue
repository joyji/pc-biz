<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">

const props = defineProps(['param', 'readOnly']);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const caseInfoFormReady = (voInfo) => {
  _this.voInfo = voInfo;
}


const optionalFormReady = (voList) => {
  _this.optionalVoList = voList;
  if (!props.readOnly) {
    _this.optionalVoList.addButton([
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
  const row = _this.optionalVoList.getSelectedRow();
  if (row.redRushFlag === 'Y') {
    _this.$Message.error('【费用编号：' + row.feeNo + '】已经被红冲不能再红冲！');
    return;
  }

  _this.$rest.post(`/fund/redrush/lawsuitFeeRedRush/${props.param.redRushId}`, row, null, 'after').then((data) => {
    if (data.code === '00000000') {
      _this.$Message.success('红冲成功！');
      _this.optionalVoList.refresh();
      _this.chooseVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '红冲失败');
  });
}

const chooseFormReady = (voList) => {
  _this.chooseVoList = voList;
  if (!props.readOnly) {
    _this.chooseVoList.addButton([
      {
        name: '删除',
        type: 'primary',
        selectBind: true,
        onClick: delRentRedRush
      },
    ]);
  }
}

const chooseDataReady = (voList) => {
  _this.chooseVoList = voList;

  const dataList = _this.chooseVoList.getData();
  const amount = dataList.reduce((a, b) => {
    return a + b.amount;
  }, 0);

  _this.voInfo.setValue('redRushAmt', amount);
}

const delRentRedRush = () => {
  const row = _this.chooseVoList.getSelectedRow();

  _this.$rest.post(`/fund/redrush/delRedRush/${row.redRushDetailId}`, {}, null, 'after').then((data) => {
    if (data.code === '00000000') {
      _this.$Message.success('删除成功！');
      _this.optionalVoList.refresh();
      _this.chooseVoList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '删除失败');
  });
}

/** 判断是否选择数据 */
const isChooseData = () => {
  const chooseLength = _this.chooseVoList.getData()?.length || 0;
  if (chooseLength > 0) {
    return true;
  } else {
    _this.$Message.error('已选择数据列表暂无数据！');
    return false;
  }
}

const render = () => {
  return (
    <div>
      <Fieldset legend={"诉讼基本信息"} showArrow={true}>
        <DetailInfo
          dataFormId="fund-RedRushLawsuitCaseInfo"
          params={{
            caseId: props.param.caseId
          }}
          contextPath="after"
          formReady={caseInfoFormReady}
        />
      </Fieldset>
      <Fieldset legend={"红冲诉讼费选择"} showArrow={true}>
        <Fieldset legend={"未选数据"} showArrow={true}>
          <DataTable
            dataFormId="fund-RedRushLawsuitFeeOptionalList"
            params={{
              redRushId: props.param.redRushId,
              caseId: props.param.caseId
            }}
            formReady={optionalFormReady}
            contextPath="after"
          />
        </Fieldset>
        <Fieldset legend={"已选数据"} showArrow={true}>
          <DataTable
            dataFormId="fund-RedRushLawsuitFeeChooseList"
            params={{
              redRushId: props.param.redRushId
            }}
            formReady={chooseFormReady}
            dataReady={chooseDataReady}
            contextPath="after"
          />
        </Fieldset>
      </Fieldset>
    </div>
  )
}
defineExpose({
  isChooseData,
});
</script>
