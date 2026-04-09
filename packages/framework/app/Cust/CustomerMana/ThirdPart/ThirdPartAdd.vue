<template>
  <component :is='_renderThirdPartAdd'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,InputSearch} from "@amix/components"


let _this  = getCurrentInstance().proxy
// const props = defineProps({
//   id: String,
//   refresh: Function
// })
const props = defineProps(["param","readOnly"])


_this.roId = props.id
const selectedUserName=ref('')
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('custType','CUST_INFO_COMPANY')
  _this.voInfo.setItemOnChange('custCertificateType', (value) => initByCustCertificateType(value));
}
const formReady = (voInfo)=>{
  _this.voInfo = voInfo
   _this.voInfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (_this.voInfo.getValue("custCertificateType") === 'document_type16') {
          if (value &&  value.length == 18 && /^[A-Z0-9]/.test(value)) {
            resolve({ passed: true });
          } else {
            resolve({
              passed: false,
              message: "请输入正确18位统一社会信用代码(大写英文加数字)",
            });
          }
      } else if (_this.voInfo.getValue("custCertificateType") === 'document_type15') {
        if (value &&  value.length >= 50 || !/^[A-Za-z0-9]+$/.test(value)) {
            resolve({
              passed: false,
              message: "其他证件编号不得超过50位且不能包含特殊字符",
            });
          } else {
            resolve({ passed: true });
          }
      }
    });
  });
  /*
  _this.voInfo.setItemTemplate('custName',(text)=>{
    return <InputSelect 
    isExcuteChangeEvent={false}
    value={text} 
    onChange={(value)=>{
      _this.voInfo.setValue('custName',value)
    }}
    getRemoteData={getRemoteData}
    onSelect={(record)=>{
    _this.voInfo.setValue('custName',record.name)
    _this.voInfo.setValue('custCertificateNo',record.creditCode)

    }}
    />
  })
  */

  _this.voInfo.setItemTemplate('custName',(text)=>{
    selectedUserName.value=text;
    return <InputSearch
      v-model={[selectedUserName.value, 'modelValue']} // 双向绑定
      getRemote={getRemoteData} // 远程数据获取函数
      displayField={"name"} // 显示字段
      delay={200}   // 搜索延迟
      onBlur={(value)=>{
        _this.voInfo.setValue('custName',value);
      }}                                       
      onSelect={(record)=>{// 选中事件
        _this.voInfo.setValue('custName',record.name)
        _this.voInfo.setValue('custCertificateNo',record.creditCode)
      }}      
    />
  })
}

const initByCustCertificateType = (value) => {
  // if ('document_type15' === value) {
  //   _this.voInfo.setItemRequired('custCertificateNo', false);
  // } else {
  //   _this.voInfo.setItemRequired('custCertificateNo', true);
  // }
}

const getVoInfo = () => {
  return _this.voInfo
}
const getRemoteData = (value) =>{
  return new Promise((resolve,reject)=>{
     _this.$rest.post('/qcc/getQccInfoByApiCode886',{
      custName:value,
      dictCode:'050504'
    }).then(res=>{
      if(res.code==='00000000'){
        resolve(res.data)
      }
    })
  })
}

const saveAddInfo = (cb) => {
 _this.voInfo.validate(error=>{
  if(!error){
  _this.$rest.get(`/custInfo/checkBlackGrey/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}`).then(res =>{
    if(res.data){
       const type =res.data;
       let msg = '';
       if(type.includes('BlackList') && type.includes('GreyList')){
          msg = '该客户属于【黑名单】+【灰名单】，如需对该客户进行业务操作，可在黑名单管理、灰名单管理中申请移出。'
       }else if (type.includes('BlackList')){
          msg = '该客户属于公司【黑名单】，如需对该客户进行业务操作，可在黑名单管理中申请移出。'
       }else if(type.includes('GreyList')){
          msg = '该客户属于公司【灰名单】，如需对该客户进行业务操作，可在灰名单管理中申请移出。'
       }
      _this.$Modal.warning({
        title:msg,
        onOk: () => {
          _this.$rest.get(`/custInfo/thirdPartCheckOnly/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}/{''}`).then(res => {
            if (res && res.code == '00009999') {
              _this.$Message.error('该客户已存在无需重复录入')
              return;
            } else{
              _this.$rest.post('/thirdPart/addThirdPart',{
                custName:_this.voInfo.getValue("custName"),
                custType:_this.voInfo.getValue("custType"),
                custCertificateType:_this.voInfo.getValue("custCertificateType"),
                custCertificateNo:_this.voInfo.getValue("custCertificateNo")
              }).then((res) => {
                if (res) {
                  res = {
                    ...res,
                    custName: _this.voInfo.getValue("custName"),
                  }
                  cb && cb(res,false)
                }else{
                  _this.$Message.error(langData.base.appframe.common.saveFailed)
                }
              })
            }
          }).catch(error => {
            _this.$Message.error(error)
            console.log(error)
            return;
          })
        }
      })
    }else{
         _this.$rest.get(`/custInfo/thirdPartCheckOnly/${_this.voInfo.getValue('custName')}/${_this.voInfo.getValue('custCertificateNo')}/{''}`).then(res => {
            if (res && res.code == '00009999') {
              _this.$Message.error('该客户已存在无需重复录入')
              return;
            } else{

                  _this.$rest.post('/thirdPart/addThirdPart',{
                    custName:_this.voInfo.getValue("custName"),
                    custType:_this.voInfo.getValue("custType"),
                    custCertificateType:_this.voInfo.getValue("custCertificateType"),
                    custCertificateNo:_this.voInfo.getValue("custCertificateNo")
                  }).then((res) => {
                    if (res) {
                      res = {
                        ...res,
                        custName: _this.voInfo.getValue("custName"),
                      }
                      cb && cb(res,false)
                    }else{
                      _this.$Message.error(langData.base.appframe.common.saveFailed)
                    }
                  })


            }
        }).catch(error => {
          _this.$Message.error(error)
          console.log(error)
          return;
        })
    }
  })
  }
 
 })
 
 
}

const _renderThirdPartAdd = () => {
  return (
      <DetailInfo
          dataFormId="cust-ThirdPartAdd"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'cust'}
          params={{id: _this.roId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getVoInfo,
  saveAddInfo
})
</script>
<style lang='less'>

</style>
