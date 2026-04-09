<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import MailInfo from './MailInfo';


let _this  = getCurrentInstance().proxy

const state = reactive({
  loading: false,
  loadingMsg: null
})

const formReady = (voList) => {
  _this.voList = voList;

  _this.voList.addButton([
    {
      type: 'primary',
      selectBind: true,
      name: langData.base.appframe.common.detail,
      onClick: () => {
        const record = _this.voList.getSelectedRow();
        openMailInfo(record);
      }
    }
  ]);
};

const openMailInfo = (record) => {
  _this.$openModal(
      <MailInfo
          mailId={record.mailId}
          langData={langData}
          refresh={tableRefresh}
      />, {
        title: langData.base.appframe.common.detail,
        defaultButton: false,
      });
};

const dataReady = (voList) => {
  _this.voList.setColumnTemplate('mailId', (text, record, i) => {
    return (<Button type="link" onClick={() => openMailInfo(record)}>{text}</Button>);
  });
  _this.voList.setColumnTemplate('action', (text, record, i) => {
    return (
        <Button
            type="link"
            onClick={() => resend(record)}
            disabled={record.sendFlag === '1'}
        >
          {'重发'}
        </Button>
    );
  });
};

const resend = (record) => {
  const {mailId} = record;
  openLoading("重新发送中,请稍后!");
  _this.$rest.post(`/mailController/resend/${mailId}`).then((resp) => {
    if (resp) {
      tableRefresh();
      _this.$Notify.success('重新发送成功');
    } else {
      _this.$Notify.error('重新发送失败');
    }
  }).catch((error) => {
    _this.$Notify.error('重新发送失败');
  }).finally(() => {
    closeLoading();
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const openLoading = (loadingMsg) => {
  state.loading = true;
  state.loadingMsg = loadingMsg;
};

const closeLoading = () => {
  state.loading = false;
  state.loadingMsg = null;
};

const render = () => {
  const {loading, loadingMsg} = state;
  return (
      <Spin spinning={loading} tip={loadingMsg}>
        <DataTable
            dataFormId="monitor-MailList"
            formReady={formReady}
            dataReady={dataReady}
        />
      </Spin>
  );
};
</script>

<style lang="less">
</style>
