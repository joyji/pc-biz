<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


import UpdateSingleDetail from "./UpdateSingleDetail.vue";

let _this  = getCurrentInstance().proxy;

const props = defineProps(["param", "readOnly"]);
const state = reactive({
rentInvoiceType:null
})

onMounted(() => {
  console.log("详情·······", props.param)
})

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;

  _this.invoiceCategoryDictItems = JSON.parse(
    JSON.stringify(_this.voInfo.getDictItems('rentInvoiceType'))
  );
  const bizForm = _this.voInfo.getData().bizForm;
  const rentInvoiceType = _this.voInfo.getValue('rentInvoiceType')

    state.rentInvoiceType=rentInvoiceType

  // 直租
  if (bizForm === 'DirectLease') {
    // _this.voInfo.setValue('rentInvoiceType', 'ScheduleInvoice');
    if (rentInvoiceType==='Disposable'){
      _this.voInfo.setValueReadonly('rentInvoiceType',true)
    }else {
      _this.voInfo.setItemDict('rentInvoiceType', () => {
        return _this.invoiceCategoryDictItems.filter((item) =>
            ['ScheduleInvoice', 'InterestInvoice'].contains(item.code)
        );
      })
    }

    // 回租
  } else if (bizForm === 'BackLease') {
    // _this.voInfo.setValue('rentInvoiceType', 'NotInvoice');
    _this.voInfo.setItemDict('rentInvoiceType', () => {
      return _this.invoiceCategoryDictItems.filter((item) =>
        ['NotInvoice'].contains(item.code)
      );
    })
    _this.voInfo.setValueReadonly('rentInvoiceType')
    _this.voInfo.setValueReadonly('rentInvoiceType',true)

  }
  // 业务方向（大类）
  const bigDirect = _this.voInfo.getData().bigDirectionBig;
  if (bigDirect === 'BusinessDirectionBig') {
    // _this.voInfo.setValue('rentInvoiceType', 'Disposable');
    _this.voInfo.setItemDict('rentInvoiceType', () => {
      return _this.invoiceCategoryDictItems.filter((item) =>
        ['Disposable'].contains(item.code)
      );
    })
  }
  if(bizForm === 'DirectLease'){
    debugger
    _this.voInfo.setItemOnChange('rentInvoiceType',(text)=>{
    state.rentInvoiceType = text
    })
  }
}

const dataReady = async (voInfo) => {
  _this.voInfo = voInfo;
}

const dataReady2 = async (voList) => {
  _this.voList = voList;
  const result=_this.voList.getData();
  if(result.rentInvoiceType==='ScheduleInvoice'&&result.bizForm==='DirectLease'){
    const dataList=_this.voList.getData();
    const data=dataList.filter(item=>{
    if(item.fundType!=='RentCapital'&&item.fundType!=='RentInterest'){
       return item;
     }
    })
    _this.voList.setData(data)
  }
};


const formReady2 = async (voList) => {
  _this.voList = voList;
  if (!props.readOnly) {
    _this.voList.addButton({
      name: '修改',
      type: "primary",
      selectBind: true,
      onclick: updateRow
    })
  }
};
const tableRefresh = () => {
  _this.voList.refresh();
}

const updateRow = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const contractId= _this.voInfo.getValue('contractId')
  const rentInvoiceType= _this.voInfo.getValue('rentInvoiceType')
  if (selectedRows.length > 1) {
    _this.$Message.info('请选择一条数据修改');
    return;
  }
  const fundType = selectedRows[0].fundType
  const taxQualification = selectedRows[0].taxQualification
  _this.$rest.post('/InvoiceChange/queryInvoiceList',{
    contractId:contractId,
    rentInvoiceType:rentInvoiceType,
    fundType:fundType,
    taxQualification:taxQualification
    // ...selectedRows[0],
    // contractNo:props.param.contractNo
  }).then((res)=>{
    const result=res.data
    if (result!==null){
      _this.$openModal(<UpdateSingleDetail contractNo={props.param.contractNo} pmId={_this.voInfo.getValue('pmId')} row={selectedRows[0]} getInfoData={getInfoData} result={result} />, {
        title: '修改开票信息',
        defaultButton: true,
        ...props.param.row,
        onOk: (modal, component, btn) => {
          component.saveInfo().then((res) => {
            _this.voList.refresh();
            modal.close();
          }).catch(err => {
            console.log(err)
            _this.$Message.error(e.message);
            btn.setLoading(false);
          })
        },
        onCancel: (a, b) => {
        }
      })
    }
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}
const changeInvoceInfo= (properties, values, allValues)=>{
  let {rentInvoiceCategory,rentInvoiceType,taxQualification} = allValues;
  //税务资质\租金发票类型\租金发票种类都有的时候
  if(rentInvoiceCategory&&rentInvoiceType&&taxQualification){
    _this.$openLoading()
    _this.$rest.post('/contractIssue/queryContractBillingSettingDetail',{
      rentInvoiceCategory,rentInvoiceType,taxQualification,contractApplyId:props.contractApplyId
    },undefined,"mid").then(res=>{
      if(res.code==='00000000'){
        props.setInvoiceList&&props.setInvoiceList(res.data)
      } else {
        _this.$Message.error(res.message);
      }
      _this.$closeLoading()
    }).catch(error => {
      _this.$Message.error(error.message);
      _this.$closeLoading()
    })
  }
}

const getInvoiceData = () => {
  return _this.voList.getData();
}

const getInfoData = () => {
  return _this.voInfo.getData();
}


const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="invoicechange-InvoiceInfoContractSingle"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        reading={props.readOnly}
        onValuesChange={changeInvoceInfo}
        params={{ recordId: props.param.applyId }}
      />
      {state.rentInvoiceType&&<DataTable
          dataFormId="invoicechange-InvoiceInfoInvoiceSingleProcess"
          formReady={formReady2}
          dataReady={dataReady2}
          contextPath="after"
          reading={props.readOnly}
          params={{recordId: props.param.applyId, rentInvoiceType: state.rentInvoiceType}}
      />}
    </div>
  )
}

defineExpose({
  // 暴露方法供父组件调用
  getInvoiceData,
  getInfoData
})
</script>
