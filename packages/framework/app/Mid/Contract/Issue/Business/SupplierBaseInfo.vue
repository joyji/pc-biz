<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import {onUnmounted} from "vue";

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Object,
  ready:Function,
})
const _this = getCurrentInstance().proxy;
let insThis = {}

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
  //注册地址tooltip
  let contactRegisterAddressStr= insThis.voinfo.getValue('contactRegisterAddress')?JSON.parse(insThis.voinfo.getValue('contactRegisterAddress')):null;
  if(contactRegisterAddressStr){
    let resultContractRegAddress=contactRegisterAddressStr.nameAddress+","+contactRegisterAddressStr.detailAddress;
    insThis.voinfo.setItemTips('contactRegisterAddress', resultContractRegAddress);
  }

  //邮寄地址
  let contactPostAddressStr= insThis.voinfo.getValue('contactPostAddress')?JSON.parse(insThis.voinfo.getValue('contactPostAddress')):null;
  if(contactPostAddressStr){
    let resutlContactPostAddress=contactPostAddressStr.nameAddress+","+contactPostAddressStr.detailAddress;
    insThis.voinfo.setItemTips('contactPostAddress', resutlContactPostAddress);
  }

  //通讯地址 
  let contactMailAddressStr= insThis.voinfo.getValue('contactMailAddress')?JSON.parse(insThis.voinfo.getValue('contactMailAddress')):null;
  if(contactMailAddressStr){
    let resutlcontactMailAddress=contactMailAddressStr.nameAddress+","+contactMailAddressStr.detailAddress;
    insThis.voinfo.setItemTips('contactMailAddress', resutlcontactMailAddress);
  }

}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  props.ready&&props.ready()
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-SupplierBaseInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="mid"
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
        columnNumber={props.compareId?1:0}

    />
  </div>;
}
</script>
<style lang='less'>

</style>
