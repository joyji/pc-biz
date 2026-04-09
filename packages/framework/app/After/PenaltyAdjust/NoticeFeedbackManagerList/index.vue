<template>
  <component :is="_renderPayAnother"></component>
</template>

<script lang="jsx" setup>


const _this  = getCurrentInstance().proxy;

const props = defineProps({});

const formReady = async (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "重新发送",
      type: "primary",
      onClick: resend,
      permissionCode: 'B146',
      selectBind: true,
    },
    {
      name: '导出',
      icon: 'Icon-Btn-Download-4',
      permissionCode: 'B147',
      onClick: exportExcel,
    },
  ]);
};

// 获取选中的id
const getIds = () => {
  const selectList = _this.voList.getSelectedRow();
  const ids = selectList.id;
  return ids ? [ids] : [];
}
const resend = (e, setArg) => {
  setArg && setArg.setLoading(true);
  const ids = getIds() || [];
  _this.$rest.post('/feedback/retrySendMsg', ids, null, 'after').then(() => {
    _this.$Message.info('已重新发送!');
    setArg && setArg.setLoading(false);
    tableRefresh();
  }).catch(error => {
    setArg && setArg.setLoading(false);
    _this.$Message.info(error.message);
  });
}

const exportExcel = () => {
  _this.voList.exportExcel(true, "提醒反馈管理" + '.xlsx');
}

const tableRefresh = () => {
  _this.voList.refresh();
}

const _renderPayAnother = () => {
  return (
    <div>
      <DataTable
        dataFormId="rentremind-FeedbackManageNoticeRecordListHandler"
        formReady={formReady}
        contextPath="after"
        pageSize={20}
        autoScroll={true}
        showToolTip={false}
        selectionType={'single'}
        refresh={tableRefresh}
      />
    </div>
  );
};
</script>
<style lang="less">
.msg-tooltips {
  position: absolute;
  z-index: 1060;
  display: block;
  visibility: visible;
  font-size: 12px;
  line-height: 1.5;
  max-width: none;
  .ant-tooltip-arrow{
    &::before {
      display: none;
    }
    &::after {
      background-color: rgba(64, 64, 64, 0.85);
    }
  }
  .ant-tooltip-inner {
    max-width: 400px;
    padding: 8px 10px;
    color: #fff;
    text-align: left;
    text-decoration: none;
    background-color: rgba(64, 64, 64, 0.85);
    border-radius: 4px;
    box-shadow: 0 1px 6px rgba(0, 0, 0, 0.2);
    min-height: 34px;
    word-wrap: break-word;
    white-space: pre-wrap;
  }
}
</style>
