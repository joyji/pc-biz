<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

import { openContractDetailPage } from '@/hooks/useAfterApiHook';

const _this = getCurrentInstance().proxy;

const props = defineProps(['id', 'readOnly']);

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  pointChange(_this.voInfo.getValue("sendTimePoint"), false);
  _this.voInfo.setItemOnChange('sendTimePoint', (value) => pointChange(value, true));
};

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: '保存',
      type: 'primary',
      onClick: saveData,
    },
  ]);
  const linkContractLedgerFunction = {
    code: "contractNo",
    cb: (text, record, i) => {
      return (
        <a onClick={() => linkContractLedger(_this.voList.getValue("contractId"))}>{text}</a>
      )
    }
  }
  _this.voList.setItemTemplate(linkContractLedgerFunction.code, linkContractLedgerFunction.cb);
};

// 跳转到合同详情
const linkContractLedger = (contractId) => {
  openContractDetailPage(_this, contractId, '1');
}

const saveData = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate(error => {
      if (!error) {
        _this.voInfo.saveData().then((res) => {
          resolve && resolve(res);
        }).catch((e) => {
          reject && reject(e);
        });
      } else {
        reject && reject(error);
      }
    });
  });
};

const pointChange = (value, isChange) => {
  if (value && value === '3') {
    if (isChange) {
      _this.voInfo.setValue("sendDay", '');
    } else {
      _this.voInfo.setValue("sendDay", _this.voInfo.getValue("sendDay"));
    }
    _this.voInfo.setItemVisible("sendDay", true);
    _this.voInfo.setItemRequired('sendDay', true);
  } else {
    _this.voInfo.setItemVisible("sendDay", false);
    _this.voInfo.setItemRequired('sendDay', false);
  }
};

const render = () => {
  return (
    <DetailInfo
      dataFormId="lockmachine-LockMachineBasicInfo"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
      params={{ id: props.id }}
      reading={props.readOnly}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveData,
});
</script>
