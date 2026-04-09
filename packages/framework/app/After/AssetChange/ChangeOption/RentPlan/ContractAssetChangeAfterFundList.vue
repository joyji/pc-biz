<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['newContractApplyId', 'afterConditionInfoRef', 'beforeFundListRef']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  afterDataList: [],
  beforeDataList: [],
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const dataReady = () => {
  // 初始化 承租人保证金是否抵扣 第三方保证金是否抵扣
  props?.afterConditionInfoRef?.value?.afterFundDataReady();
  _this.voInfo.setColumnWidth(['capitalDirection', 'settleMode', 'isBehalf'], '80px');
  _this.voInfo.setColumnWidth(['seqNo'], '40px');
  _this.voInfo.setColumnWidth(['oppositeBankNo', 'oppositeProvince', 'oppositeCity','oppositeBankType'], '90px');
}

const onBeforeRenderData = (d) => {
  state.afterDataList = d;
  showHighlight();
}

const setHighlight = (d) => {
  state.beforeDataList = d;
  showHighlight();
}

const showHighlight = () => {
  // 相较于变更前，有差异的资金收付计划，系统高亮显示
  // 变更前资金收付计划: 收付方向: capitalDirection  款项名称: scheduleType  金额: scheduleAmt 计划收付日期: scheduleDate
  //   结算方式: settleMode  是否代收付: isBehalf  已收付金额: actualPayamt  未收付金额: remainAmt  收付款人: oppositeName
  //   对方账户: oppositeBankAccount  对方账号: oppositeBankAccountNo  对方开户行: oppositeBank  开户行行号: oppositeBankNo 
  //   对方省份: oppositeProvince 对方城市: oppositeCity 对方银行类型: oppositeBankType
  // 变更后资金收付计划: 收付方向: capitalDirection  款项名称: capitalScheduleType  金额: scheduleAmt  款项名称: scheduleName 计划收付日期: scheduleDate
  //   结算方式: settleMode  是否代收付: isBehalf  已收付金额: actualPayamt  未收付金额: remainAmt  收付款人: oppositeName
  //   对方账户: oppositeBankAccount  对方账号: oppositeBankAccountNo  对方开户行: oppositeBank  开户行行号: oppositeBankNo 
  //   对方省份: oppositeProvince 对方城市: oppositeCity 对方银行类型: oppositeBankType
  const d = state.afterDataList;
  const colorObj = { background:'#ffece8 !important' };
  d.length && d.forEach((item, i) => {
    const beforeFundListData = state.beforeDataList;
    const itemArr = [];
    const styleArr = [];
    if (beforeFundListData && beforeFundListData.length) {
      // 前后主键：capitalScheduleId
      const row = beforeFundListData.filter(m => m.capitalScheduleId === item.capitalScheduleId);
      if (row && row.length) {
        // 收付方向
        (item.capitalDirection !== row[0].capitalDirection) && itemArr.push(item);
        (item.capitalDirection !== row[0].capitalDirection) && styleArr.push('capitalDirection');
        // 款项名称
        (item.capitalScheduleType !== row[0].scheduleType) && itemArr.push(item);
        (item.capitalScheduleType !== row[0].scheduleType) && styleArr.push('capitalScheduleType');
        // 金额
        (item.scheduleAmt !== row[0].scheduleAmt) && itemArr.push(item);
        (item.scheduleAmt !== row[0].scheduleAmt) && styleArr.push('scheduleAmt');
        // 计划收付日期
        (new Date(item.scheduleDate).getTime() !== new Date(row[0].scheduleDate).getTime()) && itemArr.push(item);
        (new Date(item.scheduleDate).getTime() !== new Date(row[0].scheduleDate).getTime()) && styleArr.push('scheduleDate');
        // 结算方式
        (item.settleMode !== row[0].settleMode) && itemArr.push(item);
        (item.settleMode !== row[0].settleMode) && styleArr.push('settleMode');
        // 是否代收付
        (item.isBehalf !== row[0].isBehalf) && itemArr.push(item);
        (item.isBehalf !== row[0].isBehalf) && styleArr.push('isBehalf');
        // 已收付金额
        (item.actualPayamt !== row[0].actualPayamt) && itemArr.push(item);
        (item.actualPayamt !== row[0].actualPayamt) && styleArr.push('actualPayamt');
        // 未收付金额
        (item.remainAmt !== row[0].remainAmt) && itemArr.push(item);
        (item.remainAmt !== row[0].remainAmt) && styleArr.push('remainAmt');
        // 收付款人
        (item.oppositeName !== row[0].oppositeName) && itemArr.push(item);
        (item.oppositeName !== row[0].oppositeName) && styleArr.push('oppositeName');
        // 对方账户
        (item.oppositeBankAccount !== row[0].oppositeBankAccount) && itemArr.push(item);
        (item.oppositeBankAccount !== row[0].oppositeBankAccount) && styleArr.push('oppositeBankAccount');
        // 对方账号
        (item.oppositeBankAccountNo !== row[0].oppositeBankAccountNo) && itemArr.push(item);
        (item.oppositeBankAccountNo !== row[0].oppositeBankAccountNo) && styleArr.push('oppositeBankAccountNo');
        // 对方开户行
        (item.oppositeBank !== row[0].oppositeBank) && itemArr.push(item);
        (item.oppositeBank !== row[0].oppositeBank) && styleArr.push('oppositeBank');
        // 开户行行号
        (item.oppositeBankNo !== row[0].oppositeBankNo) && itemArr.push(item);
        (item.oppositeBankNo !== row[0].oppositeBankNo) && styleArr.push('oppositeBankNo');
        // 对方省份
        (item.oppositeProvince !== row[0].oppositeProvince) && itemArr.push(item);
        (item.oppositeProvince !== row[0].oppositeProvince) && styleArr.push('oppositeProvince');
        // 对方城市
        (item.oppositeCity !== row[0].oppositeCity) && itemArr.push(item);
        (item.oppositeCity !== row[0].oppositeCity) && styleArr.push('oppositeCity');
        // 对方银行类型
        (item.oppositeBankType !== row[0].oppositeBankType) && itemArr.push(item);
        (item.oppositeBankType !== row[0].oppositeBankType) && styleArr.push('oppositeBankType');
        // 有差异的行数据
        const arr = [...new Set([...itemArr])];
        // 有差异的列名
        const newStyleArr = [...new Set(styleArr)];
        if (arr && arr.length) _this.voInfo && _this.voInfo.setCellsStyle(arr, newStyleArr, colorObj);
      } else {
        // 如果 变更后资金收付计划 有 变更前资金收付计划没有的 款项类型 则整行添加高亮
        _this.voInfo && _this.voInfo.setRowStyle(item.__key, colorObj);
      }
    }
  });
}

const render = () => {
  return (
    <div style="overflow-y:auto; max-height: 290px;">
      <DataTable
        dataFormId="assetchange-ContractAssetChangeAfterFundList"
        formReady={formReady}
        dataReady={dataReady}
        onBeforeRenderData={onBeforeRenderData}
        contextPath="after"
        pageSize={0}
        scroll={{y:240}}
        hiddenSerial={true}
        canSelect={true}
        params={{newContractApplyId: props.newContractApplyId}}
      />
    </div>
  )
}

defineExpose({
  _this,
  setHighlight
})

</script>
