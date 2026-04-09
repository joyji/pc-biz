<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
  
  import {onUnmounted} from "vue";
 
  let _this  = getCurrentInstance().proxy;
  let insThis = {};
  const attrs = useAttrs()

  const props = defineProps([
    "type",
    "id",
    "customerId",
    "customerType",
    "customerName",
    "certNo",
    "phone",
    "projectRole",
    "isSigned",
    "detailType", 
    "isAdd"
  ]);

  onUnmounted(()=>{
    Object.keys(insThis).map(key => {
      insThis[key] = null
    })
    insThis = null
  })
  
  const formReady = (voInfo) => {
    insThis.voInfo = voInfo;
    const type=props.type
    insThis.dictItems = JSON.parse(JSON.stringify(insThis.voInfo.getDictItems('projectRole')))
    insThis.dictCustomerTypeItems = JSON.parse(JSON.stringify(insThis.voInfo.getDictItems('customerType')))

    insThis.voInfo.addValidate('customerNameFuc', (value, row, rowList) => {
      return new Promise((resolve, reject) => {
        if (value && value.includes(' ')) {
          resolve({passed: false,message:'存在空格'})
        }else{
          resolve({passed: true, message: ''})
        }
      })
    });
    insThis.voInfo.setItemDict('projectRole',()=>{
        return insThis.dictItems.filter(item => !['CreditEntity'].contains(item.code));
      })
    if(type==='mod'){
      //如果是初始化来的只读
      // if(!props.isAdd){
        insThis.voInfo.setValueReadonly("customerType", true);
        insThis.voInfo.setValueReadonly("customerName", true);
        insThis.voInfo.setValueReadonly("certNo", true);
      // }
      
      insThis.voInfo.setValue('type',props.type)
      insThis.voInfo.setValue('id',props.id)
      insThis.voInfo.setValue('customerId',props.customerId)
      insThis.voInfo.setValue('customerType',props.customerType)
      insThis.voInfo.setValue('customerName',props.customerName)

      insThis.voInfo.setValue('certNo',props.certNo)
      insThis.voInfo.setValue('phone',props.phone)
      insThis.voInfo.setValue('projectRole',props.projectRole)
      if ('tax'===props.detailType) {
        insThis.voInfo.setItemVisible('phone', false);
        insThis.voInfo.setItemRequired('phone', false);

      }
    
      
    }
    if ('tax'===props.detailType) {
      insThis.voInfo.setItemVisible('phone', false);
      insThis.voInfo.setItemVisible("projectRole", false);
      insThis.voInfo.setItemRequired('phone', false);
      insThis.voInfo.setItemRequired("projectRole", false);
    }

    if ('hf'===props.detailType) {
      insThis.voInfo.setItemVisible('phone', false);
      insThis.voInfo.setItemRequired('phone', false);
    }

    if ('three'===props.detailType) {
      phoneVisible();
      insThis.voInfo.setValue('phone',props.phone)
      insThis.voInfo.setValue('projectRole',props.projectRole)

    }
    

    phoneVisible();
   insThis.voInfo.setItemOnChange('customerType',value => {
    phoneVisible()
  });
  if ('credit'===props.detailType) {
      insThis.voInfo.setItemVisible('phone', false);
      insThis.voInfo.setItemRequired('phone', false);
      insThis.voInfo.setItemVisible('isSigned', true);
      insThis.voInfo.setItemRequired('isSigned', true);
      insThis.voInfo.setValue('isSigned',props.isSigned)

    }
    
  };

  const phoneVisible=()=>{
    if('CUST_INFO_COMPANY'===insThis.voInfo.getValue('customerType')){
      insThis.voInfo.setItemVisible('phone', false);
      insThis.voInfo.setItemRequired('phone', false);

    }else{
      insThis.voInfo.setItemVisible('phone', true);
      insThis.voInfo.setItemRequired('phone', true);

       if ('tax'===props.detailType||'hf'===props.detailType) {
        insThis.voInfo.setItemVisible('phone', false);
        insThis.voInfo.setItemRequired('phone', false);

      }

    }
    if ('credit'===props.detailType) {
      insThis.voInfo.setItemVisible('phone', false);
      insThis.voInfo.setItemRequired('phone', false);
      insThis.voInfo.setValue('isSigned',props.isSigned)

    }
  }
  const getDataInfo=()=>{
   return insThis.voInfo.getData();
  }
   
  

  

  const dataReady = (voInfo) => {
    insThis.voInfo = voInfo;
      //如果是系统默认数据 不能有选择客户名称弹窗
    if (props.type==='add' 
    // || (props.type==='mod' && props.isAdd && props.isAdd===1)
    ) {
        insThis.voInfo.setItemSuffix('customerName', () => {
        return (
          <DataTablePicker
            dataFormId="cust-custAll_Picker_risk"
            pageSize={10}
            title = '请选择客户'
            contextPath="cust"
            openAdSearch={true}
            params={{
              detailType: props.detailType 
            }}
            onOk={(e, row) => {
              row && insThis.voInfo.setData({
                customerName: row.custName,
                customerId: row.id,
                certNo:row.custCertificateNo,
                customerType:row.custType,
                phone:row.cellPhoneNo 
              });
            
            }}
          />
        );
      }); 
    }

  };

  const validate = (cb) => {
  insThis.voInfo.validate(cb)
}

   

  const _render = () => {
    return (
      <div>
        <DetailInfo
          dataFormId="riskinfo-commonAddRiskDetail"
          formReady={formReady}
          dataReady={dataReady}
          params={{
            objectId: props.objectId,
            objectType: props.objectType,
            procId: props.procId
          }}
          selectionType={'multiple'}
          editMode={true}
          pageSize={20}
          disabledContainer={true}
          contextPath={'pre'}
        />
       
         
      </div>
    );
  };
  defineExpose({
    getDataInfo,
    validate
    })
</script>
<style lang="less"></style>