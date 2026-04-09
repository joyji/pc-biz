<template>
  <component :is='_renderAddBlackList'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import {cache} from '@amix/tools';


let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', _this.roId)
  _this.voInfo.setValue('nameListType', 'BlackList')
  _this.voInfo.setValue('listStatus', 'ACTIVE')
  _this.voInfo.setValue('dapartment',cache.getUser().orgId)

  _this.voInfo.setItemSuffix('custName', () => {
    return (
        <DataTablePicker
            dataFormId="cust-black_cust_pick"
            pageSize={10}
            title = '请选择客户'
            contextPath={'cust'}
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                custId: row.id,
                custName: row.custName,
                certType: row.custCertificateType,
                certNo:row.custCertificateNo
              });
            _this.voInfo.setValueReadonly('custName',true)
            _this.voInfo.setValueReadonly('certType',true)
            _this.voInfo.setValueReadonly('certNo',true)

                        }}
        />
    );
  });
    _this.voInfo.setItemText('custName',()=>{
      return (<div style={{display:'flex'}}><Button onClick={clear} type={'thirdly'}>{'清除'}</Button> </div>)
    })

  _this.voInfo.addValidate("checkCertNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (_this.voInfo.getValue("certType") === 'document_type1') {
        if (value && value.length === 18 && /^[0-9]*$/.test(value.substr(0,17))
            && (/^[0-9]*$/.test(value.substr(17,1)) || value.substr(17,1) === 'X' || value.substr(17,1) === 'x' )
            && value.substr(6,8) > 19010101 && value.substr(6,8) < 20991231) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "请输入18位公民身份证",
          });
        }
      } else if (_this.voInfo.getValue("certType") === 'document_type.6') {
        if (value.length > 12 || !/^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位,前三位为国际代码",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("certType") === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
            && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (_this.voInfo.getValue("certType") === 'document_type8') {
        if (value.length !== 8 || !/^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "台湾居民往来大陆通行证错误",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (_this.voInfo.getValue("certType") === 'document_type16') {
        if (value.length === 18) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "请输入18位统一社会信用代码",
          });
        }
      } else if (_this.voInfo.getValue("certType") === 'document_type15') {
        if (value &&  value.length >= 50) {
          resolve({
            passed: false,
            message: "其他证件编号不得超过50位",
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
const clear =() =>{
   _this.voInfo.setData({
                custId: null,
                custName:null,
                certType:null,
                certNo:null
              });
  _this.voInfo.setValueReadonly('custName',false)
  _this.voInfo.setValueReadonly('certType',false)
  _this.voInfo.setValueReadonly('certNo',false)

}
const saveAddBlackList = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderAddBlackList = () => {
  return (
      <DetailInfo
          dataFormId="cust-AddBlackList"
          dataReady={dataReady}
          params={{id: _this.roId}}
          contextPath={'cust'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveAddBlackList
})
</script>
<style lang='less'>

</style>
