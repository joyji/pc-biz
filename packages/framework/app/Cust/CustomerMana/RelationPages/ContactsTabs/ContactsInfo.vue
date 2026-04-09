<template>
  <component :is='_renderContactsInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object,
  contextPath:String
})
_this.id = null;

const formReady = (voInfo) => {
  _this.voInfo = voInfo
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(props.param.isAdd === 'Y'){
    _this.voInfo.setValue("custId", props.param.custId)
  }

  if (props.param.customerType === 'ind') {
    _this.voInfo.setItemVisible("signatoryFlag",false);
    _this.voInfo.setItemVisible("isMiniprogramAllowed",false);
    _this.voInfo.setItemVisible("ownid",false);
  }

  if (props.param.customerType === 'ent') {
    _this.voInfo.setItemVisible("tenure",false);
    _this.voInfo.setItemVisible("ispressed",false);
    _this.voInfo.setItemVisible("householdAddress",false);
    _this.voInfo.setItemVisible("permAddressDetail",false);
  }
  if (props.param.customerType === 'third') {
    _this.voInfo.setItemVisible("signatoryFlag",false);
    _this.voInfo.setItemVisible("isRepayContacts",false);
    _this.voInfo.setItemVisible("isMiniprogramAllowed",false);
    _this.voInfo.setItemVisible("resultTwo",false);
    _this.voInfo.setItemVisible("resultThree",false);
    _this.voInfo.setItemVisible("householdAddress",false);
    _this.voInfo.setItemVisible("permAddressDetail",false);
  }

  _this.voInfo.setItemVisible('positionOther', false);

  _this.voInfo.setItemOnChange('idNo', (value) => idNoOnchange(value));
  _this.voInfo.setItemOnChange('position', (value) => positionOnchange(value));
  _this.voInfo.setItemOnChange('isRepayContacts', (value) => isRepayContactsOnchange(value));
  _this.voInfo.setItemOnChange('signatoryFlag', (value) => signatoryFlagOnchange(value));
  _this.voInfo.setItemOnChange('isRecipient', (value) => isRecipientOnchange(value));

  _this.voInfo.setItemSuffix('name', () => {
    return (
        <DataTablePicker
            dataFormId="cust-custInd_Picker_1"
            pageSize={10}
            title = '请选择联系人'
            contextPath="cust"
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                individualRelationId: row.id,
                name: row.custName,
                idType: row.custCertificateType,
                idNo:row.custCertificateNo,
                mobilePhone:row.telephoneNo,
                householdAddress:row.householdAddress,
                permAddressDetail:row.permAddressDetail
              });
            }}
        />
    );
  });

  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205') flag = true
    })
  }
  if (props.param.isAdd === 'Y') {
    if (flag) {
      _this.voInfo.setValue('ownid', props.param.ownId);
    } else {
      _this.voInfo.setValue("ownid",_this.$cache.getUser().id);
    }
  }
}

const isRecipientOnchange = (value) => {
  if (value === 'Y') {
    _this.voInfo.setItemRequired("mobilePhone",true);
    _this.voInfo.setItemRequired("email",true);
    _this.voInfo.setItemRequired("deliveryAddress",true);
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
    _this.voInfo.setItemRequired("email",false);
    _this.voInfo.setItemRequired("deliveryAddress",false);
  }
}

const positionOnchange = (value) => {
  if (value === '3') {
    _this.voInfo.setItemRequired("mobilePhone",true);
    if (!props.param.readOnly) _this.voInfo.setValue("isMiniprogramAllowed",'Y');
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
  }
  if (value === '1' || value === '4') {
    _this.voInfo.setItemRequired("idType",true);
    _this.voInfo.setItemRequired("idNo",true);
  } else {
    _this.voInfo.setItemRequired("idType",false);
    _this.voInfo.setItemRequired("idNo",false);
  }
  if (value === '7') {
    _this.voInfo.setItemVisible('positionOther', true);
    _this.voInfo.setItemRequired("positionOther",true);
  } else {
    _this.voInfo.setItemVisible('positionOther', false);
    _this.voInfo.setItemRequired("positionOther",false);
  }
}
const isRepayContactsOnchange = (value) => {
  if (value === 'Y') {
    _this.voInfo.setItemRequired("mobilePhone",true);
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
  }
}
const signatoryFlagOnchange = (value) => {
  if (value === 'Default' || value === 'Other') {
    _this.voInfo.setItemRequired("mobilePhone",true);
   if (!props.param.readOnly) _this.voInfo.setValue("isMiniprogramAllowed",'Y');
  } else {
    _this.voInfo.setItemRequired("mobilePhone",false);
  }
}

const idNoOnchange = (value) => {
  if (!props.param.readOnly && value && value.length === 18) {
    if (value.substr(16,1)%2 === 0) {
      _this.voInfo.setValue('gender', '2')
    } else {
      _this.voInfo.setValue('gender', '1')
    }
    _this.voInfo.setValue('birthday', value.substr(6,8))
  }
}

const addSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.info(err.message)
    }
    cb(err, values)
  })
}

const getData = () => {
  return _this.voInfo
}

const update = (cb) => {
  _this.voInfo.update((err, values) => {
    if (err) {
      _this.$Message.info(err.message)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderContactsInfo = () => {
  return (
      <DetailInfo 
          dataFormId="cust-ContactsInfo"
          dataReady={dataReady}
          formReady={formReady}
          disabledContainer={true}
          reading={props.param.readOnly}
          contextPath={props.contextPath}
          params={{id:props.param.id, custId:_this.id,isAdd:props.param.isAdd}}
      />
  )
}
defineExpose({
  getData,
  // 暴露方法供父组件调用
  addSave
})
</script>
<style lang='less'>

</style>
