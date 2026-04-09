<template>
  <component :is='_renderCollateralSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import useBase from '@/hooks/useBase'
import {onUnmounted} from "vue";//引入


let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps(["param", "reading"])
insThis.projManageId  = props.param.projManageId ||  props.projManageId
insThis.collId  = props.param.collId ||  props.collId

insThis.roId = props.id


//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  if(insThis.voInfo.getData().id==null  ){
    insThis.voInfo.setValue('projManageId',insThis.projManageId)
  }else{
    insThis.voInfo.setValueReadonly('collateralType',true);
  }

  handleCollateralType(insThis.voInfo.getValue('collateralType'));
  handleCollateralSpecies(insThis.voInfo.getValue('collateralSpecies'),insThis.voInfo.getValue('mortgagorType'));
  
}
const formReady = (voInfo)=>{
  insThis.voInfo = voInfo
  
  insThis.voInfo.addValidate('amtPositive', (value, object) => {
    // console.log(object);
    return new Promise((resolve, reject) => {
      if (value==null||parseFloat(value) > 0) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须为正数'
        })
        
      }
    })
  });

  insThis.voInfo.addValidate('beforeToday', (value, object) => {
    
    return new Promise((resolve, reject) => {
      let today = new Date();
      today.setHours(24,0,0,0);
      if (value==null||(Date.parse(value) ) < today.getTime()) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须小于等于当前日期'
        })
        
      }
    })
  });

  insThis.voInfo.setItemSuffix('mortgagor', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_mortgagor"
        pageSize={10}
        title = '请选择客户'
        formReady={(voList)=>{
          voList.addTemplate([
            <div style="font-weight: bold; color:red;margin-right: 20px;">请录入搜索条件，搜索后展示所查询的客户信息！</div>
          ]);
        }}
        contextPath={'cust'}
        openAdSearch={true}
        onOk={(e, row) => {
          row && insThis.voInfo.setData({
            mortgagor: row.custName,
            mortgagorId: row.id,
            mortgagorType: row.custType
          });
        }}
      />
    );
  }); 

  insThis.voInfo.setItemOnChange('collateralType', (value)=>{
    insThis.voInfo.setValue('collateralSpecies',null);
    handleCollateralType(value);
  });

  insThis.voInfo.setItemOnChange('collateralSpecies', (value)=>{
    insThis.voInfo.setValue('receivablesPledgeType',null);
    handleCollateralSpecies(value,insThis.voInfo.getValue('mortgagorType'));
  });

  insThis.voInfo.setItemOnChange('mortgagorId', (value)=>{
    insThis.voInfo.setValue('receivablesPledgeType',null);
    handleCollateralSpecies(insThis.voInfo.getValue('collateralSpecies'),insThis.voInfo.getValue('mortgagorType'));
  });

}

const handleCollateralType =(value) => {
  insThis.voInfo.setValueReadonly('collateralSpecies',false);

  if(value==null||value==''){
    insThis.voInfo.setValueReadonly('collateralSpecies',true);
  }else if('01'==value){
    let dictItems = insThis.voInfo.getDictItems('CollateralSpeciesAll');
    insThis.voInfo.setItemDict('collateralSpecies',()=>{
      return dictItems.filter(item => ['01', '02', '03', '04', '05'].contains(item.code));
    })
  }else if('02'==value){
    let dictItems = insThis.voInfo.getDictItems('CollateralSpeciesAll');
    insThis.voInfo.setItemDict('collateralSpecies',()=>{
      return dictItems.filter(item => ['06', '07', '08', '09', '10','11','12','13','14','15','16','17'].contains(item.code));
    })
  }
}

const handleCollateralSpecies =(value,mortgagorType) => {
  if('11'==value && 'CUST_INFO_PERSON'!=mortgagorType){
    insThis.voInfo.setItemVisible('receivablesPledgeType',true)
    insThis.voInfo.setItemRequired('receivablesPledgeType',true)
    insThis.voInfo.setValueReadonly('receivablesPledgeType',false)
  }else{
    insThis.voInfo.setItemVisible('receivablesPledgeType',false)
    insThis.voInfo.setItemRequired('receivablesPledgeType',false)
  }
}

const saveCollateralSingle = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } 
    cb(err, values)
  })
}



const _renderCollateralSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-CopyCollateralInfoSingle"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'pre'}
          params={{collId:props.param.collId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveCollateralSingle
})
</script>
<style lang='less'>

</style>
