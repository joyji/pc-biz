<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message, Button } from "@amix/components/src/index";

const _this = getCurrentInstance().proxy;
const props = defineProps(["param", "closeCancelModal"]);

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
};

// 取消
const handleCnacel = () => {
  if (props.closeCancelModal) {
    props.closeCancelModal(false);
  }
};

// 保存
const handleSave = () => {
  _this.voInfo.validate((error) => {
    if (!error) {
      _this.$rest.post('/letters/taskCancel', {
        basicId: props.param.id,
        reason: _this.voInfo.getValue('cancelReason')
      }, null, 'after').then(res => {
        if (res) {
          Message.success('操作成功');
          if (props.closeCancelModal) {
            props.closeCancelModal(true);
          }
        }
      }).catch(error => {
        console.log(error);
      })
    }
  });
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValue("contractNo", props.param.contractNo);
  _this.voInfo.setValue("repaymentCustName", props.param.repaymentCustName);
  _this.voInfo.setValue("basicInfoId", props.param.id);
};

const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="letters-TaskCancelInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        buttonOffsetTop={'170px'}
        buttonFixed={true}
      >
        {{
          buttons: () => <div style={{ textAlign: 'center' }}><Button type='primary' onClick={handleSave}>确定</Button><Button onClick={handleCnacel}>取消</Button></div>
        }}
      </DetailInfo>
      <Fieldset legend={"取消历史记录"} showArrow={true} style={{ marginTop: '50px' }}>
        <DataTable dataFormId="letters-TaskCancelList" params={{ basicInfoId: props.param.id }} pageSize={10} contextPath="after" />
      </Fieldset>
    </div>
  )
};
</script>
