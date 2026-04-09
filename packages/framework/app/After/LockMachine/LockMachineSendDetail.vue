<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>

import { useAppStore } from '@/stores/app'
import LockMachineBasicInfo from "./LockMachineBasicInfo";
import PayerContactSelectList from "./PayerContactSelectList";
import LockMachineCodeSelectList from "./LockMachineCodeSelectList";

const _this = getCurrentInstance().proxy;

const store = useAppStore()
const activeTabId = store.activeTabId

const props = defineProps(["record", "param", "tableRefresh"]);

const saveData = () => {
  const codes = _this.lockMachineCodeList.getCodes();
  if (codes.length === 0) {
    _this.$Message.error("请先选中需要发送的锁机码！");
    return;
  }
  const contacts = _this.payerContactList.getContacts();
  if (contacts.length === 0) {
    _this.$Message.error("请先选择接收人！");
    return;
  }
  const ids = codes.map(c => c.id);
  _this.$openLoading('发送中...', 2000);
  _this.lockMachineBasicInfo.saveData().then((res) => {
    _this.$rest.post(`/lockMachine/manualSendLockCode`, {
      basicInfoId: props.record.id,
      contactsList: contacts,
      lockCodeIdList: ids,
      contractNo: props.record.contractNo
    }, undefined, 'after').then((res) => {
      _this.$closeLoading();
      if (res !== null) {
        _this.$Message.success("已发送！");
        _this.$flexTabs.close(activeTabId);
        _this.$flexTabs.refresh();
        props.tableRefresh();
      }
    }).catch((res) => {
      _this.$closeLoading();
      _this.$Message.error(res.message)
    })
  }).catch((e) => {
    _this.$closeLoading();
    if (e.message) {
      _this.$Message.error(e.message);
    }
  });
};

const cancelData = () => {
  _this.$flexTabs.close(props.param.__id);
};

const render = () => {
  const param = {
    id: props.record.id,
    payer: props.record.payer
  };
  return (
    <div>
      <TopFixed
        button={<>
          <div
            style={{
              background: '#fff',
              width: '100%',
              padding: '10px',
              display: 'flex',
              justifyContent: 'flex-end'
            }}
          >
            &emsp;<Button type="primary" onClick={saveData}>确认发送</Button>
            &emsp;<Button onClick={cancelData}>取消</Button>
          </div></>}
      >
        <div>
          <Fieldset legend="基本信息">
            <LockMachineBasicInfo ref={instance => _this.lockMachineBasicInfo = instance}
              id={props.record.id}
              readOnly={false}
            />
          </Fieldset>
        </div>
        <div>
          <div style="color:red;font-size:12px;margin-left:12px">
            注：请选择需要发送的锁机码与接收人，确认发送后，系统将已选择的锁机码发送至已选择的接收人(短信、邮件同时发送)。
          </div>
          <Fieldset legend="锁机码">
            <LockMachineCodeSelectList ref={instance => _this.lockMachineCodeList = instance}
              param={param}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend={'接收人' + '【' + props.record.payerName + '】'}>
            <PayerContactSelectList ref={instance => _this.payerContactList = instance}
              param={param}
            />
          </Fieldset>
        </div>
      </TopFixed>
    </div>
  );
};
defineExpose({
});
</script>
<style lang='less'>
.select-box {
  display: flex;
  justify-content: space-between;

  .select-item {
    width: 50%;
  }

  .select-leftItem {
    padding-right: 4px;
    margin-right: 4px;
  }
}
</style>