<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

import SelectCustomer from "../../Apply/SelectCustomer.vue"
import MaintainAddContractList from "../List/MaintainAddContractList.vue"

const _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);
onMounted(() => {
})
const state = reactive({
  closeDate:null,
  terminateDate:null,
  contractNo:null
});

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  const editType = props.param.editType;
  if (editType === 'editType') {
    _this.voInfo.setValueReadonly('certNo', false);
  }
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  state.closeDate = _this.voInfo.getValue('closeDate');
  state.contractNo = _this.voInfo.getValue('contractNo');

  state.terminateDate = _this.voInfo.getValue('terminateDate');

  _this.voInfo.setValue("caseId", props.param.caseId);
  const assetAttr =_this.voInfo.getValue('assetAttr');
  // 查封账户  closeAccounts
  if (assetAttr && assetAttr === 'Account') {
    _this.voInfo.setItemVisible('closeAccounts', true);
    _this.voInfo.setItemRequired('closeAccounts', true);
  }
  _this.voInfo.setItemOnChange('assetAttr', (val) => {
    if (val === 'Account') {
      _this.$rest.post('/lawsuitcase/getContractAccount', { "caseId": props.param.caseId,"contractNo":state.contractNo }).then((res) => {
        if (res.code === '00000000') {
          if (res.data != null && res.data !== undefined) {
            _this.voInfo.setValue('closeAccounts', res.data)
          }
        }
      })
      _this.voInfo.setItemVisible('closeAccounts', true);
      _this.voInfo.setItemRequired('closeAccounts', true);
    } else {
      _this.voInfo.setItemVisible('closeAccounts', false);
      _this.voInfo.setItemRequired('closeAccounts', false);
      _this.voInfo.setValue('closeAccounts', '');
    }
  })
  setContractNoSuffix();
  setCustomerNameSuffix();

  // 查封日  bookDate
  _this.voInfo.setItemOnChange('closeDate', (v) => {
    state.closeDate = v;
    // 诉讼时效是否大于立案日期
    if (state.terminateDate && state.terminateDate < v) {
      _this.voInfo.setValue('terminateDate', null)
    }
  });

  _this.voInfo.setItemOnChange('contractNo', (v) => {
    state.contractNo = v;
    const assetAttr =_this.voInfo.getValue('assetAttr');
    if (assetAttr && assetAttr === 'Account') {
      _this.$rest.post('/lawsuitcase/getContractAccount', { "caseId": props.param.caseId,"contractNo":state.contractNo }).then((res) => {
        if (res.code === '00000000') {
          if (res.data != null && res.data !== undefined) {
            _this.voInfo.setValue('closeAccounts', res.data)
          }
        }
      })
    }
  });

  _this.voInfo.setItemOnChange('terminateDate', (v) => {
    state.terminateDate = v;
    
  });
  _this.voInfo.setItemTemplate('terminateDate', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDate}
        value={text}
      />
    )
  });
}

// 设置不可选的日期
const disabledDate = (current) => {
  const datastamp = current.toDate(); // 查封日 closeDate
  const bookDate = state.closeDate;// 查封/续封到期日 terminateDate
  const start = dayjs(bookDate).valueOf();
  if (datastamp >= start ) return false // 可选
  return true // 不可选
}

const setContractNoSuffix = () => {
  
  const maintainAddContractParam = { "caseId": props.param.caseId }
  /**
   * 案件关联合同设置后缀
   */
  _this.voInfo.setItemSuffix('contractNo', () => {
    return (<><Icon type="Icon-Form-SelectPopup-Nomal" onClick={() => {
      _this.$openModal(<MaintainAddContractList param={maintainAddContractParam} />, {
        defaultButton: true,
        title: '选择合同信息',
        maintainAddContractParam,
        width: '50%',
        onOk: (modal, component, btn) => {
          const contractInfo = component.getSelected();
          if (contractInfo === undefined || contractInfo.length === 0) {
            _this.$Message.warn("请选择一行数据进行操作");
          } else {
            if (contractInfo.length > 1) {
              _this.$Message.warn("请选中一条记录");
              return;
            }
            _this.voInfo.setValue('contractNo', contractInfo[0].contractNo)
            _this.voInfo.setValue('contractId', contractInfo[0].contractId)
            _this.voInfo.setValue('contractAmt', contractInfo[0].contractAmt)
            _this.voInfo.setValue('maintainAmt', contractInfo[0].lateAmt)
            _this.voInfo.setValue('customerId', contractInfo[0].custId)
            _this.voInfo.setValue('customerName', contractInfo[0].custName)
            _this.voInfo.setValue('certNo', contractInfo[0].certNo)
            modal.close()  // 请求成功处理"
          }
        },
        onCancel: (a, b) => {
        }
      });

    }} style={{
      height: 20,
      width:20,
      lineHeight: '23px',
      cursor: 'pointer'
    }} />  <Button class="btnTableClear" type={''}style={{height: 20, lineHeight: '23px', ...props.btnStyle, cursor: 'pointer',marginLeft:'5px',
                height: '100%',border:'none', borderTop:'none',borderBottom:'none',borderRight:'none',background: 'none'}} size={'small'}
                onClick={()=>{
                  _this.voInfo.setValue('contractNo', null)
                  _this.voInfo.setValue('contractId', null)
                  _this.voInfo.setValue('contractAmt', null)
                  _this.voInfo.setValue('maintainAmt', null)

                }}>清空</Button>   </>);
  })
}

const setCustomerNameSuffix = () => {
  
  let customerId = _this.voInfo.getValue('customerId');

  if (customerId && customerId.length > 0) {
    _this.voInfo.setValueReadonly('customerName', true)
    _this.voInfo.setValueReadonly('certNo', true)
  } else {
    _this.voInfo.setValueReadonly('customerName', false)
    _this.voInfo.setValueReadonly('certNo', false)
  }

  let customerName = _this.voInfo.getValue('customerName');
  _this.voInfo.setItemOnChange('customerName', (value) => {
    debugger;
    if ( customerName && customerName !== value) {
      _this.voInfo.setValue('customerId', null);
      _this.voInfo.setValueReadonly('customerName', false);
      _this.voInfo.setValueReadonly('certNo', false);
    }
    customerName = value;
  })

  _this.voInfo.setItemOnChange('customerId', (value) => {
    if (value && value) {
      _this.voInfo.setValueReadonly('customerName', true)
      _this.voInfo.setValueReadonly('certNo', true)
    }
    customerName = value;
  })

  /**
   * 客户信息设置后缀
   */
  _this.voInfo.setItemSuffix('customerName', () => {
    return (<><Icon type="Icon-Form-SelectPopup-Nomal" onClick={() => {
      _this.$openModal(<SelectCustomer />, {
        defaultButton: true,
        title: '选择客户',
        width: '50%',
        onOk: (modal, component, btn) => {
          const cust = component.getSelected();
          if (cust === undefined || cust.length === 0) {
            _this.$Message.warn("请选择一行数据进行操作");
          } else {
            if (cust.length > 1) {
              _this.$Message.warn("请选中一条记录");
              return;
            }
            _this.voInfo.setValue('customerName', cust[0].custName)
            _this.voInfo.setValue('certNo', cust[0].custCertificateNo)
            _this.voInfo.setValue('customerId', cust[0].id)
            _this.voInfo.setValueReadonly('certNo', true)
            /* state.customerId=cust[0].id; */
            modal.close()  // 请求成功处理"
          }
        },
        onCancel: (a, b) => {
        }
      });

    }} style={{
      height: 20,
      width:20,
      lineHeight: '23px',
      cursor: 'pointer'
    }} /><Button class="btnTableClear" type={''}style={{height: 20, lineHeight: '23px', ...props.btnStyle, cursor: 'pointer',marginLeft:'10px',
                height: '100%',border:'none', borderTop:'none',borderBottom:'none',borderRight:'none',background: 'none'}} size={'small'}
                onClick={()=>{
                  _this.voInfo.setValue('customerName', null)
                _this.voInfo.setValue('certNo', null)
                _this.voInfo.setValue('customerId', null)
                }}>清空</Button></>);
  })
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      })
  });
}

const getData = () => {
  return _this.voInfo.getData()
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="lawsuitcase-maintainAdd"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{ maintainId: props.param.maintainId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save
})
</script>
