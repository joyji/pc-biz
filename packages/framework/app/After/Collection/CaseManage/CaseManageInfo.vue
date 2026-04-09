<template>
  <component :is="_renderCompany"></component>
</template>

<script lang="jsx" setup>
import CustContactList from "./CustContactList";
import CollRecordList from './CollRecordList';
import { TopFixed } from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(["payer", "payerName", "param"]);

const collRecordListRef = ref(null);
const custContactListRef = ref(null);
_this.roId = props.id;

let timer = null;
// 是否保存过
let isSave = false;
let isModalSave = '0';
const saveData = () => {
  if (isSave && !timer) {
    // 超过1分钟
    isModalSave = '1';
    // 弹窗
    _this.$Modal.confirm({
      title: '提示',
      content: '当前已发送过短信，是否再次发送?',
      onOk: () => {
        _this.$openLoading('', 2000)
        // 调接口
        _this.$rest.post(`/collection/case/saveCaseManagementTempRecord/${props.payer}/${isModalSave}`, {}, null, 'after')
          .then((res) => {
            if (res !== null) {
              _this.$closeLoading();
              _this.$Message.success("保存成功");
              refresh();// 局部刷2个列表
              isModalSave = '0';
              timer = setTimeout(() => {
                console.log('---催收案件弹窗定时器过时------');
                timer = null;
              }, 60 * 1000);
            }
          }).catch((res) => { _this.$closeLoading(); _this.$Message.error(res.message) });
      },
      oncancel: (a, b) => { }
    });
  } else {
    _this.$openLoading();
    _this.$rest.post(`/collection/case/saveCaseManagementTempRecord/${props.payer}/${isModalSave}`, {}, null, 'after')
      .then((res) => {
        // 判断存在未保存数据，才给保存过的标识
        if (res > 0) {
          isSave = true;
        }
        _this.$closeLoading();
        if (res !== null) {
          _this.$Message.success("保存成功");
          refresh();// 局部刷2个列表
          isModalSave = '0';
          timer = setTimeout(() => {
            console.log('---催收案件定时器过时------');
            timer = null;
          }, 60 * 1000);
        }
      }).catch((res) => {
        _this.$closeLoading();
        _this.$Message.error(res.message)
      })
  }
};

const refresh = () => {
  collRecordListRef.value.tableRefresh();
  custContactListRef.value.tableRefresh();
}

const cancelData = () => {
  _this.$rest.post(`/collection/case/cancelCaseManagementTempRecord/${props.payer}`, {}, null, 'after')
    .then((res) => {
      if (res !== null) {
        _this.$Message.success("取消成功");
        _this.$flexTabs.refresh();
      }
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
};

const _renderCompany = () => {
  return (
    <div>
      <TopFixed button={<>
        <Button type={'success'} onClick={saveData}>保存</Button>
        &emsp;<Button onClick={cancelData}>取消</Button>
      </>}>

        <div>
          <Fieldset legend="联系人信息">
            <CustContactList
              ref={custContactListRef}
              payer={props.payer}
              payerName={props.payerName}
              param={{ __id: props.param.__id }}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend="本次催收记录">
            <CollRecordList
              ref={collRecordListRef}
              payer={props.payer}
              payerName={props.payerName}
              viewflag={'info'}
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
