<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { Modal } from '@amix/components/src/index';

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const state = reactive({});
const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '删除查账',
    icon: 'gy-delete',
    type: 'primary',
    onClick: deleteButton,
    selectBind: true,
  }, {
    name: '退还流水',
    selectBind: true,
    onClick: refuseButton,
    type: 'primary',
  }]);
}
// 获取选中的id
const getIds = () => {
  const selectList = _this.volist.getSelectedRows();
  const ids = selectList.map(item => item.id);
  return ids;
}
// 删除人工查账
const onConfirmDelete = (setArg) => {
  const ids = getIds() || [];
  _this.$rest.post('/manualaccount/deleteManualCheckAccountTrRecords', ids, null, 'after').then(() => {
    _this.$Message.info('删除成功!');
    setArg && setArg.setLoading(false);
    tableRefresh();
  }).catch(error => {
    _this.$Message.info(error.message);
    setArg && setArg.setLoading(false);
  });
}
// 退还流水
const onConfirmRefuse = (setArg) => {
  const ids = getIds() || [];
  _this.$rest.post('/manualaccount/returnEBankTransactionRecords', ids, null, 'after').then(() => {
    _this.$Message.info('退还成功!');
    setArg && setArg.setLoading(false);
    tableRefresh();
  }).catch(error => {
    _this.$Message.info(error.message);
    setArg && setArg.setLoading(false);
  });
}
// 校验按钮是否可操作
const checkCanOperate = (value) => {
  let canEdit = true
  console.log(value)
  const selectList = _this.volist.getSelectedRows();
  selectList.forEach((item) => {
    if (item.arrivalType !== value) {
      canEdit = false
    }
  })
  return canEdit
}
// 删除人工查账
const deleteButton = (e, setArg) => {
  if (checkCanOperate('1')) {
    Modal.confirm({
      title: '提示',
      content: '确定删除查账吗?',
      onOk: () => {
        setArg && setArg.setLoading(true);
        onConfirmDelete(setArg)
      },
      onCancel: () => {

      }
    })
  } else {
    _this.$Message.info('请选择人工查账数据！');
    setArg && setArg.setLoading(false);
  }
}


// 退还人工查账
const refuseButton = (e, setArg) => {
  if (checkCanOperate('2')) {
    Modal.confirm({
      title: '提示',
      content: '确定退还流水吗?',
      onOk: () => {
        setArg && setArg.setLoading(true);
        onConfirmRefuse(setArg)
      },
      onCancel: () => {

      }
    })
  } else {
    _this.$Message.info('请选择网银流水数据！');
    setArg && setArg.setLoading(false);
  }
}


const dataReady = (volist) => {
  _this.volist = volist;
}
const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return <DataTable dataFormId='manualcheckaccounts-ManualCheckAccountsDetailsListHandler' selectionType={'multiple'} params={{
    planId: props.param.capitalScheduleId
  }} formReady={formReady} dataReady={dataReady} contextPath="after" />;
}
</script>


