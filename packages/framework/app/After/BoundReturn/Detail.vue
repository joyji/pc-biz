<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

import Update from "./Update.vue";
import { nextTick } from "vue";

const _this = getCurrentInstance().proxy;

const props = defineProps(['param', 'readOnly']);

const state = reactive(
  {
    "bizContractNo": props.param.bizContractNo,
    "payId": props.param.payId,
    "contractId": props.param.contractId,
    "lessorId": props.param.lessorId ? props.param.lessorId : props.param.record.lessorId,
    "selectFinish": false,
    "unSelectFinish": false,
  });

let hidenRows = reactive([]);

onMounted(() => {
  nextTick(() => {
  });
});

watch(state, function (newValues, oldValues) {
  if (state.selectFinish && state.unSelectFinish) {
    const datas = _this.selectedList.getData();
    const datasNew = datas.map((item) => {
      return { "capitalScheduleId": item.relationId }
    });
    hidenFromUnselect(datasNew)
  }
}, {
  deep: true
})

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => openContractInfoDetail()}>{text}</a>;
  });
}

const openContractInfoDetail = (record, readOnly) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: _this.voInfo.getData().contractApplyId,
    contractStage: 1,
    contractId: _this.voInfo.getData().contractId,
    supplierId: _this.voInfo.getData().supplierId,
    projNo: _this.voInfo.getData().projNo,
    custName: _this.voInfo.getData().custName,
    readOnly: true
  });
};

const unselectFormReady = async (volist) => {
  _this.unselectList = volist;
  _this.unselectList.addButton([
    {
      name: '添加',
      onClick: add,
      selectBind: true,
      disabled: props.readOnly
    }
  ]);
};

const unselectDataReady = (volist) => {
  _this.unselectList = volist;
  state.unSelectFinish = true;
};

const add = () => {
  const selectedRows = _this.unselectList.getSelectedRows();
  const paramObjs = [];
  selectedRows.forEach((item) => {
    const paramObj = {
      "payId": state.payId,
      "lessorId": state.lessorId,
      ...item
    };
    paramObjs.push(paramObj);
  });
  _this.$rest.post('/boundreturn/add', paramObjs, null, 'after').then((res) => {
    res.data.forEach((item) => {
      item.fundsUse = item.payer + "," + props.param.bizContractNo + "," + item.payAmt;
    });
    _this.selectedList.addRows(res.data)
    hidenFromUnselect(selectedRows)
  }).catch(e => {
    _this.$Message.error(e.message);
  });
  _this.unselectList.clearSelectRows();
};

const selectedFormReady = async (volist) => {
  _this.selectedList = volist;
  _this.selectedList.addButton([
    {
      name: '修改',
      onClick: update,
      disabled: props.readOnly
    },
    {
      name: '删除',
      onClick: del,
      disabled: props.readOnly
    }
  ]);
};

const selectedDataReady = (volist) => {
  _this.selectedList = volist;
  state.selectFinish = true
};

const update = () => {
  const selectedRows = _this.selectedList.getSelectedRows();
  if (selectedRows.length > 0) {
    if (selectedRows.length > 1) {
      _this.$Message.info("仅可选择一条数据");
      return;
    }
    const payDetailId = selectedRows[0].payDetailId
    const payerId = selectedRows[0].payerId
    const __key = selectedRows[0].__key
    const row = selectedRows[0]
    const pmId = _this.voInfo.getValue('pmId');
    _this.$openModal(<Update payDetailId={payDetailId} payerId={payerId} lessorId={state.lessorId} row={row} pmId={pmId} />, {
      defaultButton: true,
      title: '修改本次付款',
      width: '50%',
      onOk: (modal, component, btn) => {
        const detail = component.getData();
        component.validate((a) => {
          if (a === false) {
            // 查询剩余租金数据
            _this.$rest.get(`/boundreturn/getAmt/${detail.capitalScheduleId}`, {}, null, 'after').then((r) => {
              if (detail.payAmt > r.data || detail.payAmt < 0) {
                _this.$Message.error("修改金额不能大于保证金未付金额")
              } else {
                detail.companyAccountAlias = detail.companyAccountAlias.split('(')[0]
                detail.counterAccountBank = detail.counterAccountBank.split('(')[0]
                _this.selectedList.setDataRow(detail, __key)
                _this.selectedList.clearSelectRows()
                modal.close()  // 请求成功处理"
              }
            })
          } else {
            _this.$Message.info("请完善信息")
          }
        })
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.info("请选择要修改的数据")
  }
}

const del = () => {
  const selectedRows = _this.selectedList.getSelectedRows()
  if (selectedRows.length > 0) {
    _this.selectedList.removeRows(selectedRows)
    selectedRows.forEach((obj, i) => {
      // 把隐藏的未选择数据重新显示出来
      const reSetRows = hidenRows.filter((item) => item.capitalScheduleId === obj.relationId)
      const index = hidenRows.findIndex(o => o.capitalScheduleId === obj.relationId)
      if (index !== -1) {
        hidenRows.splice(index, 1); // 删除索引为 index 的元素
      }
      _this.unselectList.addRows(reSetRows);
    })
    _this.selectedList.clearSelectRows();
  } else {
    _this.$Message.info("请选择要操作的数据");
  }
}

const getPayDetails = () => {
  return _this.selectedList.getData()
}

/**
 * 将指定行从付款计划未选择中移除
 * @param row
 */
const hidenFromUnselect = (rows) => {
  rows.forEach((item, index) => {
    const capitalScheduleId = item.capitalScheduleId
    const datas = _this.unselectList.getData();
    const willHidenRows = datas.filter(
      (it) => it.capitalScheduleId === capitalScheduleId
    );

    hidenRows = hidenRows.concat(willHidenRows)
    _this.unselectList.removeRows(hidenRows)
  });
}

const _render = () => {
  return <div>
    <Fieldset legend="合同基本信息">
      <DetailInfo
        dataFormId="boundreturn-contractInfo"
        dataReady={dataReady}
        params={{  payId: state.payId  }}
        reading={true}
        contextPath={'after'}
      />
    </Fieldset>
    <Fieldset legend="付款计划选择">
      <Fieldset legend="未选数据">
        <DataTable
          dataFormId="boundreturn-payPlanUnselect"
          formReady={unselectFormReady}
          dataReady={unselectDataReady}
          selectionType="multiple"
          params={{ contractId: state.contractId }}
          reading={props.readOnly}
          contextPath={'after'}
        />
      </Fieldset>
      <Fieldset legend="已选数据">
        <DataTable
          dataFormId="boundreturn-payPlanSelected"
          formReady={selectedFormReady}
          dataReady={selectedDataReady}
          selectionType="multiple"
          params={{ payId: state.payId }}
          reading={props.readOnly}
          contextPath={'after'}
        />
      </Fieldset>
    </Fieldset>
  </div>
}
defineExpose({
  // 暴露方法供父组件调用
  getPayDetails

})
</script>
