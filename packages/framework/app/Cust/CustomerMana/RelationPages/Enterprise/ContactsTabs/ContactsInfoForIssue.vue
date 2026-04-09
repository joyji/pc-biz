<template>
  <component :is='_renderContactsInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import dayjs from 'dayjs'
import {validateIDCard} from '@/utils/functions'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object,
  contextPath:String
})
_this.id = null;

const formReady = (voInfo) => {
  _this.voInfo = voInfo
   _this.voInfo.addValidate("checkCustName", (value, object) => {
    return new Promise((resolve, reject) => {
      if (/^\d{1,}$/.test(value) || !/^[\u4E00-\u9FA5A-Za-z0-9·]+$/.test(value)) {
        resolve({
          passed: false,
          message: "姓名格式错误",
        });
      } else {
        resolve({ passed: true });
      }
    })
  })

   _this.voInfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if(!value){
        resolve({ passed: true });
      } else if (_this.voInfo.getValue("idType") === 'document_type1') {
        if (validateIDCard(value)) {
                    resolve({ passed: true });
              } else {
                  resolve({
                      passed: false,
                      message: "请输入18位正确的公民身份证号码",
                    });
              }
      } else if (_this.voInfo.getValue("idType") === 'document_type.6') {
        if (value &&  value.length > 12) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
            && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (_this.voInfo.getValue("idType") === 'document_type8') {
        if (value.length !== 8 || !/^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "台湾居民往来大陆通行证错误",
          });
        } else {
          resolve({ passed: true });
        }
      } else {
        resolve({ passed: true });
      }
    });
  });
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(props.param.isAdd === 'Y'){
    _this.voInfo.setValue("custId", props.param.custId)
  }
   let addressDict = _this.voInfo.getDictItems('position')
    let addressDict1 =  addressDict.filter(i=>i.code !=='8' && i.code !=='9' && i.code !=='10');
  _this.voInfo.setItemDict('position',addressDict1)



  _this.voInfo.setItemOnChange('idNo', (value) => idNoOnchange(value));
  _this.voInfo.setItemOnChange('position', (value) => positionOnchange(value));
  _this.voInfo.setItemOnChange('isRepayContacts', (value) => isRepayContactsOnchange(value));
  _this.voInfo.setItemOnChange('signatoryFlag', (value) => signatoryFlagOnchange(value));
  _this.voInfo.setItemOnChange('isRecipient', (value) => isRecipientOnchange(value));

  positionOnchange(_this.voInfo.getValue("position"))
  if(!props.param.readOnly){
    _this.voInfo.setItemSuffix('name', () => {
    return (
        <DataTablePicker
            dataFormId="cust-custInd_Picker_1"
            pageSize={10}
            contextPath="cust"
            title = '请选择联系人'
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
  }
  

  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205') flag = true
    })
  }
  if (props.param.isAdd === 'Y') {
    if (flag) {
      _this.voInfo.invoke('getUser', {userId:props.param.ownId}).then((data) => {
      if (data) {
        let ownIdDict = []
        ownIdDict.push({
          code:props.param.ownId,
          name:data.data.name
        })
        _this.voInfo.setItemDict('ownid', ownIdDict)
        _this.voInfo.setValue("ownid",props.param.ownId);

      }
    })
  } else {
      _this.voInfo.invoke('getUser', {userId:_this.$cache.getUser().id}).then((data) => {
      if (data) {
        let ownIdDict = []
        ownIdDict.push({
          code:_this.$cache.getUser().id,
          name:data.data.name
        })
        _this.voInfo.setItemDict('ownid', ownIdDict)
        _this.voInfo.setValue("ownid",_this.$cache.getUser().id);

      }
    })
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
    const isRepayContacts = _this.voInfo.getValue("isRepayContacts");
    if (isRepayContacts === 'Y') {
      _this.voInfo.setItemRequired("mobilePhone",true);
    } else {
      _this.voInfo.setItemRequired("mobilePhone",false);
    }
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
    const isRecipient = _this.voInfo.getValue("isRecipient");
    if (isRecipient === 'Y') {
      _this.voInfo.setItemRequired("mobilePhone",true);
    } else {
      _this.voInfo.setItemRequired("mobilePhone",false);
    }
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
    if(_this.voInfo.getValue('idNo')){
         _this.voInfo.setValue('birthday', value.substr(6,4)+ "-"+value.substr(10,2)+"-"+value.substr(12,2))

    }
      
  }
}

const addSave = (cb) => {
  nextTick(()=>{
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.warn(err.message)
    }
    cb(err, values)
  })
  })

}
const beforevalidate = (cb) => {
    _this.voInfo.validate(cb)

  // return _this.voInfo.validate(error => {
  //   if(!error){
  //     return true
  //   }else{
  //     return false
  //   }
  // });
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
          dataFormId="cust-ContactsInfo_Enterprise"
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
  addSave,  
  beforevalidate
})
</script>
<style lang='less'>

</style>
