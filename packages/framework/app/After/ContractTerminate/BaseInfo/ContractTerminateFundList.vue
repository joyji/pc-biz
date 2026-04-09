<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractTerminateFundListEdit from './ContractTerminateFundListEdit';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'newContractApplyId', 'readOnly', 'baseThis', 'getSubRegionComponent']);

const state = reactive({
  afterDataList: []
});

const styleObj = {display: 'inline-block', width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'};

const formReady = (voList) => {
  _this.voList = voList;
  !props.readOnly && _this.voList.addButton([{
    name: '修改',
    selectBind: true,
    onClick: edit
  }]);
  // 付款前提 paymentTerms
  _this.voList.setColumnTemplate('paymentTerms', (text, record, i) => {
    return (
        <AutoTooltip title={text}>
          <div style={styleObj} >
            {text}
          </div>
        </AutoTooltip>
    );
  });
}

const dataReady = () => {
  _this.voList.setColumnWidth(['seqNo'], '50px');
  _this.voList.setColumnWidth(['capitalScheduleType', 'capitalDirection', 'scheduleAmt', 'paymentTerms', 'isDeduct', 'isBehalf'], '100px');
}

const onBeforeRenderData = (d) => {
  state.afterDataList = d;
  showHighlight();
}

const setHighlight = () => {
  showHighlight();
}

const showHighlight = () => {
  // 相较于变更前，有差异的资金收付计划期次，系统高亮显示
  // 资金收付计划:  期项 seqNo 款项名称 capitalScheduleType  收付方向 capitalDirection  计划日期 scheduleDate 计划收付金额 scheduleAmt 付款前提 paymentTerms 
  //               是否抵扣 isDeduct 收付对象 oppositeName 是否代收付 isBehalf 对方银行 oppositeBank 对方行号 oppositeBankNo  对方账户 oppositeBankAccount 
  //               对方账号 oppositeBankAccountNo 备注 remark
  // 资金收付计划（变更前）:  期项 seqNo 款项名称 capitalScheduleType  收付方向 capitalDirection  计划日期 scheduledate 计划收付金额 scheduleAmt *已收付金额 actualPayamt *未收付金额 leftMoney *执行状态 verificationStatusName 付款前提 paymentTerms 
  //                        是否抵扣 isDeduct 是否代收付 isBehalf *结算方式 settleMode 收付对象 oppositeName 对方银行 oppositeBank 对方行号 oppositeBankNo  对方账户 oppositeBankAccount 
  //                        对方账号 oppositeBankAccountNo
  const d = state.afterDataList;
  const colorObj = { background:'#ffece8 !important' };
  d.length && d.forEach((item, i) => {
    const planList = props.getSubRegionComponent&&props.getSubRegionComponent('ContractTerminatePlanList');
    const fundBeforeData = planList?.fundBeforeListRef?.state.dataList;
    const itemArr = [];
    const styleArr = [];
    if (fundBeforeData && fundBeforeData?.length) {
      const hasItem = fundBeforeData.filter(k => k.id === item.id);
      if (hasItem.length > 0) {
        // 不同的数据高亮
        // 计划收付金额
        (item.scheduleAmt !== hasItem[0].scheduleAmt) && itemArr.push(item);
        (item.scheduleAmt !== hasItem[0].scheduleAmt) && styleArr.push('scheduleAmt');
        // 计划日期
        (new Date(item.scheduleDate).getTime() !== new Date(hasItem[0].scheduledate).getTime()) && itemArr.push(item);
        (new Date(item.scheduleDate).getTime() !== new Date(hasItem[0].scheduledate).getTime()) && styleArr.push('scheduleDate');
        // 收付对象
        (item.oppositeName !== hasItem[0].oppositeName) && itemArr.push(item);
        (item.oppositeName !== hasItem[0].oppositeName) && styleArr.push('oppositeName');
        // 对方银行
        (item.oppositeBank !== hasItem[0].oppositeBank) && itemArr.push(item);
        (item.oppositeBank !== hasItem[0].oppositeBank) && styleArr.push('oppositeBank');
        // 对方行号
        (item.oppositeBankNo !== hasItem[0].oppositeBankNo) && itemArr.push(item);
        (item.oppositeBankNo !== hasItem[0].oppositeBankNo) && styleArr.push('oppositeBankNo');
        // 对方账户
        (item.oppositeBankAccount !== hasItem[0].oppositeBankAccount) && itemArr.push(item);
        (item.oppositeBankAccount !== hasItem[0].oppositeBankAccount) && styleArr.push('oppositeBankAccount');
        // 对方账号
        (item.oppositeBankAccountNo !== hasItem[0].oppositeBankAccountNo) && itemArr.push(item);
        (item.oppositeBankAccountNo !== hasItem[0].oppositeBankAccountNo) && styleArr.push('oppositeBankAccountNo');
        // 有差异的行数据
        const arr = [...new Set([...itemArr])];
        // 有差异的列名
        const newStyleArr = [...new Set(styleArr)];
        if (arr && arr.length) _this.voList && _this.voList.setCellsStyle(arr, newStyleArr, colorObj);
      } else {
        // 变更前中没有 租金计划有 说明是新增的数据 高亮整行
        _this.voList && _this.voList.setRowStyle(item.__key, colorObj);
      }
    }
  });
}

// 修改
const edit = () => {
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<ContractTerminateFundListEdit getSubRegionComponent={props.getSubRegionComponent} baseThis={props.baseThis} row={row} id={row.id} newContractApplyId={props.newContractApplyId} />, {
    defaultButton: true,
    title: '修改资金收付计划',
    width: '800px',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component.save().then(data => {
        tableRefresh();
        modal.close();
      }).catch(e => {
      });
    },
    onCancel: (a, b) => {
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <DataTable
      dataFormId="terminate-ContractTerminateFundList"
      params={{ newContractApplyId: props.newContractApplyId }}
      formReady={formReady}
      dataReady={dataReady}
      onBeforeRenderData={onBeforeRenderData}
      enableTotal
      contextPath="after"
      style={{ maxHeight: '290px', overflowY: 'auto' }}
      pageSize={0}
      scroll={{y:240}}
    />
  )
}

defineExpose({
  tableRefresh,
  setHighlight
})
</script>
