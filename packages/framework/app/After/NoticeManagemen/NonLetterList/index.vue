<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>

import OperateRecords from './OperateRecords';

let _this  = getCurrentInstance().proxy;
const props = defineProps({});

const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "重新发送",
      type: "primary",
      permissionCode: 'B228',
      onClick: resend,
      selectBind: rows => isResendBtnDisabled(rows),
    },
    {
      name: '导出',
      permissionCode: 'B226',
      icon: 'Icon-Btn-Download-4',
      onClick: exportExcel,
    },
    {
      name: '查看历史发送记录',
      permissionCode: 'B227',
      selectBind: rows => isBtnDisabled(rows),
      onClick: queryRecords,
    }
  ]);
  _this.voList.setColFixed(['sendChannelType','msgType','repaymentCustName','contractNo'],'left')

};

const isBtnDisabled = (rows) => {
  if (rows.length !== 1) {
    _this.$Message.warn('请选择一条数据！');
    return true;
  }
}
const isResendBtnDisabled = (rows) => {
  if (rows.length === 0) {
    _this.$Message.warn('请至少选择一条！');
    return true;
  }
}
// 获取选中的id
const getIds = () => {
  const selectList = _this.voList.getSelectedRows();
  const ids = selectList.map(item => item.id);
  return ids;
}
const resend = (e, setArg) => {
  setArg && setArg.setLoading(true);
  const ids = getIds() || [];
  _this.$rest.post('/nonletters/retrySendMsg', ids, null, 'after').then(() => {
    _this.$Message.info('已重新发送!');
    tableRefresh();
    setArg && setArg.setLoading(false);
  }).catch(error => {
    _this.$Message.info(error.message);
    setArg && setArg.setLoading(false);
  });
}

// 查询操作记录
const queryRecords = () => {
  const param = _this.voList.getSelectedRow();
  _this.$openModal(<OperateRecords param={param} />, {
    param,
    defaultButton: false,
    title: '历史发送记录',
    width: '50%',
  });
}
const exportExcel = () => {
  //_this.voList.exportExcel(true, "电子发送非函件" + '.xlsx');
  
  _this.voList.exportExcel(true, "电子发送非函件.xlsx", undefined, 'ASYNC', undefined, undefined, 50000);
}
const tableRefresh = () => {
  _this.voList.refresh();
};

const _renderPayAnother = () => {
  return (
    <div>
      <DataTable
        dataFormId="imnonletters-ImNonLettersBasicInfoList"
        formReady={formReady}
        contextPath="after"
        pageSize={20}
        autoScroll={true}
        selectionType={'multiple'}
        refresh={tableRefresh}
      />
    </div>
  );
};


</script>
<style lang="less"></style>
