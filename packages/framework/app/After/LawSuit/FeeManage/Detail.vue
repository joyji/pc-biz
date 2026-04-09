<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"
import SelectFee from "./SelectFee.vue";

const _this  = getCurrentInstance().proxy;

const props = defineProps({
  param: Object,
  readOnly: Boolean,
  getSubRegionComponent:Function
});

onMounted(() => {
  console.log("费用管理详情页·······")
  console.log(props.param)

})

const state = reactive({
  lessorAccounts: [],
  getSelectFeeModel:null
});


onUnmounted(() => {
  // 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
  console.log("详情页卸载")
  _this.$flexTabs.refresh(props.param.preId)
});

const dataReady = (voInfo) => {
  _this.voInfo = voInfo

  const bankAccountAlias = _this.voInfo.getData().bankAccountAlias;
  _this.voInfo.setValue('bankAccountAliasDict', bankAccountAlias);

  const payPass = _this.voInfo.getData().payPass;
  const feeApplyId = _this.voInfo.getData().feeApplyId;
  if (payPass !== null && payPass !== undefined && feeApplyId !== null && feeApplyId !== undefined) {
    getBankAccount(payPass)
  }

  _this.voInfo.setItemOnChange('payPass', (value) => {
    if (value !== null && value !== undefined) {
      getBankAccount(value)
    }
  })

  _this.voInfo.setItemOnChange('bankAccountAliasDict', value => {
    if (value !== null && value !== undefined) {
      const account = state.lessorAccounts.find(item => value === item.accountId)
      _this.voInfo.setData({
        bankAccountAlias: account.bankAccountAlias,
        mineAccount: account.bankAccountName,
        mineBank: account.bankName,
        mineAccountNo: account.accountNo,
        lessorId: account.lessorId,
        mineAccountId: account.accountId
      });
    }
  });

}

const getBankAccount = (value) => {
  _this.$rest.post('/lawsuitfeemanage/getLessorListByPayPass', {
    "payPass": value
  }, {}, 'after').then((res) => {
    if (res.code === '00000000' && res.data !== null && res.data !== undefined) {
      state.lessorAccounts = res.data
      const dict = res.data.map((item) => {
        return {
          code: item.accountId,
          name: item.bankAccountAlias
        };
      });
      _this.voInfo.setItemDict('bankAccountAliasDict', () => dict)

      const id = _this.voInfo.getData().feeApplyId;
      if (id !== null && id !== undefined) {
        const bankAccountAlias = _this.voInfo.getData().bankAccountAlias;
        const mineAccountId = _this.voInfo.getData().mineAccountId;
        const info = state.lessorAccounts.find(item => item.bankAccountAlias === bankAccountAlias && item.accountId === mineAccountId)
        if (info !== null && info !== undefined) {
          _this.voInfo.setValue('bankAccountAliasDict', info.accountId);
        }else {
          _this.voInfo.setValue('bankAccountAliasDict', null);
        }
      }
    }

  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {

    cb(err, values)
  })
}
// 费用信息
const listFormReady = (voList) => {
  _this.voList = voList
  if(!props.readOnly){
    _this.voList.addButton(
        [
          {
            name: '选择',
            onClick: selectData,
          },
          {
            name: '删除',
            onClick: del,
          }
        ]
    )
  }
  _this.voList.setColumnTemplate('caseNo', (text, record, i) => {
    return <a onClick={() => viewDetail(record)}>{record.caseNo}</a>;
  });

}

const viewDetail = (record) => {
  _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
    // preId: props.param.__id,
    caseId: record.caseId,
    readOnly:true,
  });
}


const selectData = () => {
  state.getSelectFeeModel = _this.$openModal(<SelectFee onCloseSelectFeeModel = {closeSelectFeeModel}/>, {
    defaultButton: true,
    title: '选择待支付费用',
    width: '50%',
    onOk: (modal, component, btn) => {
      const data = component.getData();
      if (data.length === 0) {
        _this.$Message.warn("请选中一条记录");
        return;
      }
      const d = data.map(item => {
        return { ...item, payId: props.param.payId }
      })
      let currentData = [];
      d.forEach(item => {
        if (_this.voList.getData().every(i => i.feeId !== item.feeId) === true) {
          //_this.voList.addRow(item)
          currentData.push(item);
        }
      })
      saveDetailData(currentData);
      modal.close();  // 请求成功处理
    },
    onCancel: (a, b) => {
    }
  });

}

const closeSelectFeeModel = () =>{
  state.getSelectFeeModel.close()
}

const del = () => {
  const selected = _this.voList.getSelectedRows();
  if (selected.length === 0) {
    _this.$Message.warn("请选中一条记录");
    return;
  }
  _this.$Modal.confirm({
    title: '删除提示',
    content: '请确认是否删除该记录',
    onOk: () => {
      _this.voList.deleteRows(selected).then(res => {
        _this.$rest.post(`/lawsuitfeemanage/updateLawsuitfee`, selected, null, 'after').then((res) => {
          saveDetailData([]);

        }).catch(e=>{
          Message.error(e.message);
         })
      })
    },
    onCancel() {
    }
  })
}
const listDataReady = (voList) => {
};

const getBaseInfo = () => {
  _this.voInfo.validate();
  return _this.voInfo.getData()
}
const getListData = () => {
  return _this.voList.getAllData()
}

// 保存数据
const saveDetailData = (currentData) => {
  _this.$openLoading('正在保存数据...', 2000);
  _this.voList.getAllData().then(res => {
    let newData = currentData;
    if (res.dataList.length > 0) {
      newData = newData.concat(res.dataList);
    }
    _this.$rest.post('/lawsuitfeemanage/save', {
      "data": {
        "lawsuitFeeApply": _this.voInfo.getData(),
        "fees": newData,
        "procId": props.param.record.procId
      }
    }, null, 'after').then((res) => {
      if(res.code==='00000000'){
        _this.voList.refresh();
        props.getSubRegionComponent&&props.getSubRegionComponent("TaskFile")&&props.getSubRegionComponent("TaskFile").refreshDoc&&props.getSubRegionComponent("TaskFile").refreshDoc();
        _this.voInfo.setValue('payAmt',res.data.feeAmt);
        _this.$closeLoading();
      } else {
        _this.$Message.error(res.message);
      }
    }).catch(e => {
      _this.$Message.error(e.message);
      _this.$closeLoading();
    });
  }).catch(e => {
      _this.$Message.error(e.message);
      _this.$closeLoading();
    });
}

const _render = () => {
  return <div>
    <Fieldset legend="基本信息">
      <DetailInfo
        dataFormId="lawsuitfeemanage-baseInfo"
        contextPath = {'after'}
        dataReady={dataReady}
        reading={props.readOnly}
        params={{ feeApplyId: props.param.feeApplyId }}
      />
    </Fieldset>
    <Fieldset legend="费用信息">
      <DataTable
        dataFormId="lawsuitfeemanage-feeList"
        contextPath = {'after'}
        formReady={listFormReady}
        dataReady={listDataReady}
        selectionType="multiple"
        params={{ payId: props.param.payId }}
      />
    </Fieldset>

  </div>
}
defineExpose({
  // 暴露方法供父组件调用
  getBaseInfo,
  getListData,
  saveDetailData
})
</script>
