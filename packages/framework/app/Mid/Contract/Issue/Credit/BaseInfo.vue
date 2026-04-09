<template>
  <component :is="_renderBaseInfo"></component>
  <!-- <Button onClick={addSave}>提交</Button> -->
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis ={}
const props = defineProps([
  "param",
  "reading",
  "baseInfoFormReady",
  "projManageId",
  "bizTypeOnChange",
  "baseInfoDataReady",
  'compareL','compareR','compareId','showDiff','compare','ready'
]);

insThis.projManageId = props.param.projManageId || props.projManageId;
insThis.contractApplyId = props.param.contractApplyId

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  props.ready&&props.ready()
  props.baseInfoDataReady&&props.baseInfoDataReady(voInfo);

  if(!props.compare){
    const enterpriseDetailLink = (custId) => {
      _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
        id: custId,
        authCheck:true,
        readOnly: true
      })
    }
    const enterpriseDetailTemplate = (code) => {
      return (text, record, index)=>{
        const codeValue = insThis.voInfo.getValue(code)
        return codeValue?<a onClick={() => enterpriseDetailLink(codeValue)}>{text}</a>:<p>{text}</p>
      }
    }

    const IndividualDetail = (code) => {
      return (text, record, index)=>{
        const codeValue = insThis.voInfo.getValue(code)
        return codeValue?<a onClick={() => toIndividualDetail(codeValue,true)}>{text}</a>:<p>{text}</p>
      }
    }
    const toIndividualDetail = (record,readOnly)=> {
      _this.$flexTabs.open('客户详情','Cust/CustomerMana/Individual/IndividualInfo',{
        id:record,
        readOnly: true
      })
    }

    //承租人
    insThis.voInfo.setItemTemplate('lesseeName', enterpriseDetailTemplate('lesseeId'));
    //评估主体
    insThis.voInfo.setItemTemplate('evaluationSubject', enterpriseDetailTemplate('evaluationSubjectId'));
    //实际控制人
    insThis.voInfo.setItemTemplate('actualControllerName', IndividualDetail('actualControllerId'));
  }


  showSourceType();

};
const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
  props.baseInfoFormReady&&props.baseInfoFormReady(voInfo);
  let bigDict = insThis.voInfo.getDictItems('bizDirectionBig');
  insThis.voInfo.setItemDict('bizDirectionBig',()=>{
    return bigDict.filter(item => ['01', '02'].contains(item.code));
  })
  insThis.voInfo.setItemOnChange("bizType", (value) => bizTypeOnchange(value));
  /*insThis.voInfo.setItemSuffix("productName", () => {
    return (
      <DataTablePicker
        dataFormId="contractissue-PickProduct"
        params={{}}
        selectionType={"single"}
        pageSize={10}
        title="请选择金融产品"
        onOk={(e, row) => {
          if (row) {
            insThis.voInfo.setData({
              productId: row.productId,
              productName: row.productName,
            });
          }
        }}
      />
    );
  });*/
};


const bizTypeOnchange = (value) => {
  props.bizTypeOnChange && props.bizTypeOnChange(value);
};

const showSourceType =() =>{
  //项目来源=线上推荐时，展示该字段；
  let projSource = insThis.voInfo.getValue('projSource');
  if('1'==projSource){
    insThis.voInfo.setItemVisible('channelType',true);
    insThis.voInfo.setItemVisible('channelName',true);
    insThis.voInfo.setItemRequired('channelType',true);
    insThis.voInfo.setItemRequired('channelName',true);
  }else{
    insThis.voInfo.setItemVisible('channelType',false);
    insThis.voInfo.setItemVisible('channelName',false);
    insThis.voInfo.setItemRequired('channelType',false);
    insThis.voInfo.setItemRequired('channelName',false);
  }
}

const saveBaseInfo = () => {
  return new Promise((resovle, reject) => {
    Promise.all([insThis.voInfo.saveData()])
      .then((r) => {
        resovle();
      })
      .catch((e) => {
        reject(e);
      });
  });
};
const validateBaseInfo = () => {
  return new Promise((resovle, reject) => {
    Promise.all([insThis.voInfo.validate()])
      .then((r) => {
        resovle();
      })
      .catch((e) => {
        reject(e);
      });
  });
};
const getBizType = () => {
  return insThis.voInfo.getValue("bizType");
};

const getLesseeId = () => {
  return insThis.voInfo.getValue("lesseeId");
};

const getLesseeName = () => {
  return insThis.voInfo.getValue("lesseeName");
};

const _renderBaseInfo = () => {
  return (
    <DetailInfo
      dataFormId="contractissue-BaseInfo"
      dataReady={dataReady}
      contextPath="mid"
      formReady={formReady}
      params={{ contractApplyId: insThis.contractApplyId }}
      reading={props.reading}
      saveMessageEnable={false}
      compareL={props.compareL}
      compareR={props.compareR}
      compareId={props.compareId}
      showDiff={props.showDiff}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  saveBaseInfo,
  validateBaseInfo,
  getBizType,
  getLesseeId,
  getLesseeName
});
</script>
<style lang="less"></style>
