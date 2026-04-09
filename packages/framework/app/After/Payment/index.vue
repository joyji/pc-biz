<template>
  <component :is='_renderPayment'></component>
</template>

<script lang="jsx" setup>
import PaymentInfo from './PaymentInfo'

import { cache } from '@amix/tools'


let _this = getCurrentInstance().proxy;
const props = defineProps({
})

const state = reactive({
  adSearchTerm: { 'payStatus': { value: "Unpaid,PaymentException", __opt: "Equal" } },
  payRelationTypeItems: []
})

onMounted(() => {
  // 支付类型
  _this.$rest.get('/payment/payRelationType/tree').then(data => {
    state.payRelationTypeItems = data;
  })
})



const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('paymentBatchNo', (text, record, i) => { return (<a onClick={() => viewRelaFlow(record)}>{text}</a>) });

  let userId = cache.getUser().id;

  if (userId === 'admin' || userId === 'SYSTEM') {
    _this.voList.addButton([
      {
        name: '发起支付',
        selectBind: true,
        type: 'primary',
        onClick: startWorkFlow,
      },
      {
        name: '生成起租通知书',
        selectBind: true,
        type: 'primary',
        onClick: createLease,
      }, {
        name: '发送CBS',
        selectBind: true,
        type: 'primary',
        onClick: sendCbsPayment,
      }, {
        name: '查询是否已发送CBS',
        selectBind: true,
        type: 'primary',
        onClick: querySendResult,
      }, {
        name: '查询CBS支付结果',
        selectBind: true,
        type: 'primary',
        onClick: queryPaymentState,
      }
    ])
  }


}

const startWorkFlow = () => {
  const record = _this.voList.getSelectedRow();
  _this.voList.invoke('startWorkFLow', { ...record }).then((data) => {
    if (data && data.taskId) {
      _this.$flexTabs.open(`${record.actionId}支付流程`, 'After/Payment/PaymentApplyProcessor', {
        record: {
          taskId: data.taskId
        }
      });
    }
  });
}

const createLease = () => {
  const rows = _this.voList.getSelectedRow();
  _this.voList.invoke('createLease', { ...rows }).then((data) => {
    _this.$Message.success('生成结束');
  }).catch(error => {
    _this.$Message.error(error.message || '生成报错');
  });
}

const sendCbsPayment = () => {
  const rows = _this.voList.getSelectedRow();
  _this.voList.invoke('sendCbsPayment', { ...rows }).then((data) => {
    _this.$Message.success('成功');
  }).catch(error => {
    _this.$Message.error(error.message || '报错');
  });
}

const querySendResult = () => {
  const rows = _this.voList.getSelectedRow();
  _this.voList.invoke('querySendResult', { ...rows }).then((data) => {
    _this.$Message.success('成功');
  }).catch(error => {
    _this.$Message.error(error.message || '报错');
  });
}

const queryPaymentState = () => {
  const rows = _this.voList.getSelectedRow();
  _this.voList.invoke('queryPaymentState', { ...rows }).then((data) => {
    _this.$Message.success('成功');
  }).catch(error => {
    _this.$Message.error(error.message || '报错');
  });
}



const viewRelaFlow = (record) => {
  const url = 'After/Payment/PaymentRelaFlowList';
  _this.$flexTabs.open('查看流程', url, { payId: record.payId, applyId: record.applyId, relationType: record.relationType });
}

const dataReady = (voList) => {
};

const openPaymentModal = (id, title) => {
  _this.$openModal(<PaymentInfo />, {
    title,
    defaultButton: true,
    ...props,
    id,
    onOk: (modal, component) => {
      component.savePayment((errors, values) => {
        if (!errors) {
          modal.close()
        }
      })
    },
    refresh: tableRefresh
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderPayment = () => {
  return (
    <DataTable
      dataFormId="payment-paymentList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      adSearchTerm={state.adSearchTerm}
      openAdSearch={true}
      pageSize={20}
      params={{}}
      autoScroll={true}
    />
  )
}
</script>
<style lang='less'></style>
