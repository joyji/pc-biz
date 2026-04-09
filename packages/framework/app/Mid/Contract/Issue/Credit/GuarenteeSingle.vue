<template>
  <component :is="_renderGuarenteeSingle"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps(["param", "reading"]);

insThis.projManageId = props.param.projManageId || props.projManageId;
insThis.guarId = props.param.guarId || props.guarId;
insThis.roId = props.id;
insThis.custType = props.param.custType

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  if (insThis.voInfo.getData().id == null) {
    insThis.voInfo.setValue("projManageId", insThis.projManageId);
    insThis.voInfo.setItemSuffix("guarantorName", () => {
      return (
        <DataTablePicker
          dataFormId="contractissue-pickCust"
          contextPath="mid"
          pageSize={10}
          title="请选择客户"
          onOk={(e, row) => {
            row &&
            insThis.voInfo.setData({
                guarantorName: row.custName,
                guarantorId: row.id,
                idNo: row.idNo,
                idType: row.idType,
                custType: row.custType,
              });
            // 新增、修改担保人弹窗，个人担保时候，不可以选决议类文件、总公司
            switchGuarenteeCustType(row, insThis.voInfo, "add");
          }}
        />
      );
    });
  } else {
    // 新增、修改担保人弹窗，个人担保时候，不可以选决议类文件、总公司
    switchGuarenteeCustType({custType: insThis.custType}, insThis.voInfo, "modify");
  };

  // 【合同出具、合同变更】担保信息页面，配偶知晓函需要支持修改 https://devops.rosino.com/sphfl/issues/table?issue=IQ0K
  insThis.voInfo.setValueReadonly('spouseNoticeLetter',false);
  // 枚举值：连带担保、共同债务人。当担保类型为共同债务人、或连带担保时，支持手工维护。
  changeGuaranteeType();
}

const changeGuaranteeType=()=>{
  let guaranteeType = insThis.voInfo.getValue('guaranteeType');
  if (guaranteeType === '09' || guaranteeType === '02'){
    insThis.voInfo.setItemDict('guaranteeType',()=>{
      return insThis.voInfo.getDictItems("guaranteeType").filter(it=>it.code === '02' || it.code==='09')
    });
  } else {
    insThis.voInfo.setValueReadonly('guaranteeType',true);
  }
}

// 切换担保人客户类型
const switchGuarenteeCustType = (row, info, operType) => {
  if (operType === 'add') {
    // 新增、修改担保人弹窗，个人担保时候，不可以选决议类文件、总公司
    if (row.custType === 'CUST_INFO_PERSON') {
      info.setValueReadonly('resolutionDocument',true);
      info.setItemText('parentCompanyName',() => { return ( null ) });
      info.setItemSuffix('parentCompanyName',() => { return ( null ) });
      info.setValueReadonly('parentCompanyName',true)
    } else {
      info.setItemSuffix('parentCompanyName', () => {
        return (
          <DataTablePicker
            dataFormId="cust-custAll_Picker_Select_Company"
            pageSize={10}
            title = '请选择总公司'
            contextPath="cust"
            onOk={(e, row) => {
              if(row){
                insThis.voInfo.setData({
                  parentCompanyName: row.custName,
                  parentCompanyId: row.id,
                });
                valiBlackList(row.id,'parentCompanyName');
              }
            }}
          />
        );
      });
      insThis.voInfo.setItemText('parentCompanyName',()=>{
        return (<><Button onClick={clearSign}>{'清除'}</Button> </>)
      });
      insThis.voInfo.setValueReadonly('resolutionDocument',false);
    }
  } else if (operType === 'modify') {
    // 新增、修改担保人弹窗，个人担保时候，不可以选决议类文件、总公司
    if (insThis.custType === 'CUST_INFO_PERSON') {           
      insThis.voInfo.setValueReadonly('resolutionDocument',true);
      insThis.voInfo.setItemText('parentCompanyName',() => { return ( null ) });
      insThis.voInfo.setItemSuffix('parentCompanyName',() => { return ( null ) });
      insThis.voInfo.setValueReadonly('parentCompanyName',true)
      insThis.voInfo.setValueReadonly('spouseName',false)
      let spouseNoticeLetter = insThis.voInfo.getValue("spouseNoticeLetter")
      if (spouseNoticeLetter === 'Y') {
        insThis.voInfo.setItemVisible("spouseName", true);
      } else {
        insThis.voInfo.setItemVisible("spouseName", false);
      }
    } else {
      insThis.voInfo.setItemVisible("spouseNoticeLetter", false);
      insThis.voInfo.setItemVisible("spouseName", false);
    }
  }
  
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;

  insThis.voInfo.setItemOnChange("custType", (value) => {
    let isPerson = "CUST_INFO_PERSON" == value;
    insThis.voInfo.setItemVisible("spouseNoticeLetter", isPerson);
  });
  insThis.voInfo.setItemOnChange("spouseNoticeLetter", (value) => {
    let needNotice = "Y" == value;
    insThis.voInfo.setItemVisible("spouseName", needNotice);
    if (insThis.custType === 'CUST_INFO_PERSON') {
      insThis.voInfo.setValueReadonly('spouseName',false)
    }
  });

  insThis.voInfo.setItemSuffix('parentCompanyName', () => {
    return (
        <DataTablePicker
            dataFormId="cust-custAll_Picker_Select_Company"
            pageSize={10}
            title = '请选择总公司'
            contextPath="cust"
            onOk={(e, row) => {
              if(row){
                insThis.voInfo.setData({
                  parentCompanyName: row.custName,
                  parentCompanyId: row.id,
                });
              }
            }}
        />
    );
  });
  insThis.voInfo.setItemSuffix('spouseName', () => {
    return (
        <DataTablePicker
            dataFormId="cust-custAll_Picker_ActualController"
            pageSize={10}
            openAdSearch={true}
            contextPath="cust"
            title = '请选择配偶'
            onOk={(e, row) => {
              if(row){
                let guarantorId =  insThis.voInfo.getValue('guarantorId');
                if(guarantorId==row.id){
                  _this.$Message.error('配偶与担保人不能为同一人')
                  return false ;
                }
                insThis.voInfo.setData({
                  spouseName: row.custName,
                  spouseId: row.id,
                });
                insThis.guarantorId = row.id;
                insThis.spouseName = row.spouseName;
                //valiBlackList(row.id,'spouseName');
              }
            }}
        />
    );
  });

};

const saveGuarenteeSingle = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed);
    }
    cb(err, values);
  });
};

const _renderGuarenteeSingle = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-GuarenteeSingle"
      dataReady={dataReady}
      contextPath="mid"
      formReady={formReady}
      params={{ guarId: props.param.guarId }}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveGuarenteeSingle,
});
</script>
<style lang="less"></style>
