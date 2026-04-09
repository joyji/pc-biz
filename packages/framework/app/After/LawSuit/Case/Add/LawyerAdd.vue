<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

onMounted(() => {
  console.log("LawyerAdd页·······")
  console.log(props.param)
})

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("caseId", props.param.caseId);
  _this.voInfo.setValue("stageId", props.param.stageId);
  _this.voInfo.setValue("stageCode", props.param.stageCode);
  let custId = _this.voInfo.getValue('custId');
  let custName = _this.voInfo.getValue('name');
  if (custId && custId.length > 0) {
    _this.voInfo.setValueReadonly('phone', true)
    _this.voInfo.setValueReadonly('lawFirm', true)
  } else {
    _this.voInfo.setValueReadonly('phone', false)
    _this.voInfo.setValueReadonly('lawFirm', false)
  }

  _this.voInfo.setItemOnChange('name', (value) => {
    if (custId && custId.length > 0 || custName !== value) {
      _this.voInfo.setValue('custId', null)
      _this.voInfo.setValueReadonly('phone', false)
      _this.voInfo.setValueReadonly('lawFirm', false)
      custName = value;
    }
  })
  //name
  //_this.voInfo.setValueReadonly('name',true);
  _this.voInfo.setItemSuffix('name', () => {
    return (
        <>
        <DataTablePicker
            dataFormId="cust-lawfirm_lawsuit"
            pageSize={10}
            // dataReady={custDataReady}
            contextPath={'cust'}
            showClearBtn={true}
            title = '代理律师选择'
            clear={()=>{
              _this.voInfo.setValue('name', null)
                _this.voInfo.setValue('phone',null)
                _this.voInfo.setValue('custId',null)
                _this.voInfo.setValue('lawFirm',null)
                _this.voInfo.setValueReadonly('phone',false)
                _this.voInfo.setValueReadonly('lawFirm',false)
            }}
            onOk={(e, row) => {
              console.log(JSON.stringify(row) +"====================")
              // row && _this.voInfo.setData({
              //
              // });
              const cust = row;
              if(cust===undefined||cust === null){
                _this.$Message.warn("请选择一行数据进行操作");
              }else{
                _this.voInfo.setValue('name', cust.name)
                _this.voInfo.setValue('phone', cust.mobilePhone)
                _this.voInfo.setValue('lawFirm', cust.custName)
                _this.voInfo.setValue('custId', cust.contactsId)
                _this.voInfo.setValueReadonly('phone',true)
                _this.voInfo.setValueReadonly('lawFirm',true)
              }
            }}
        />
        </>
    );
  });

}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}

const getData = () => {
  return _this.voInfo.getData()
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="lawsuitcase-lawyerAdd"
      dataReady={dataReady}
      contextPath="after"
      saveMessageEnable={false}
      params={{ lawyerId: props.param.lawyerId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save
})
</script>
