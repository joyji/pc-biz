<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>

const _this = getCurrentInstance().proxy;
const state = reactive({
  accountPeriod: '',
});
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '导出Excel',
    permissionCode: 'B493',
    type: 'primary',
    onClick: exportExcel,
  }]);
  _this.volist.setColFixed(['accountPeriod', 'custName'], "left");

}

// 导出Excel
const exportExcel = () => {
  if (!state.accountPeriod) {
    return _this.$message.error('请查询需要导出的数据！');
  }
  _this.$rest.get('/monthlySettlement/exportCheck', {accountPeriod: state.accountPeriod}, null, 'after').then(res => {
    if (res) {
      if (res.data.canExport) {

        _this.volist.exportExcel(true, "结账期租金计划表.xlsx", undefined, 'ASYNC', undefined, undefined, 50000);



        // _this.$openLoading('正在导出中...')
        // _this.$rest.download(`/monthlySettlement/exportData`, 'get', {
        //     accountPeriod: state.accountPeriod
        // }, undefined, 'default', 'after').then(res => {
        //     _this.$closeLoading()
        // })
      } else {
        _this.$message.error('当前账期未生成！');
      }
    }
  }).catch(err1 => {
    console.log(err1)
  });
}
const doAdSerach = (values, callBack) => {
  const dateRegex = /^\d{4}-\d{2}$/;
  if (values.accountPeriod) {
    if (!dateRegex.test(values.accountPeriod.value)) {
      return _this.$message.error('请输入正确的账期（年-月）！');
    }
    state.accountPeriod = values.accountPeriod.value
    callBack()
  } else {
    return _this.$message.error('账期不能为空！');
  }
}
const render = () => {
  return (
      <div>
        <DataTable dataFormId="monthlysettlement-SettlementDetailList"
                   formReady={formReady}
                   contextPath="after"
                   doSearch={doAdSerach}
                   requestData={false}
                   pageSize={20}
                   autoScroll={true}
                   closeSelection={true}
        />
      </div>
  );
}
</script>
