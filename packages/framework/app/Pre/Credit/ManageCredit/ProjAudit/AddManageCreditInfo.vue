<!--
 * @Author: xhan4
 * @Date: 2022-05-23 09:29:56
 * @LastEditTime: 2023-12-08 11:25:57
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: BatchJobExecutionDetail
-->
<template>
  <component :is='_renderAddManagetCreditInfo'></component>
</template>

<script setup lang="jsx">

import { Select } from 'ant-design-vue';
import {cache} from "@amix/tools";
import { nextTick, reactive } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps(["param","reading","prodInfo"])
const state = reactive({
  options:[],
  open:false,
  manageIds:['default']
})

const formReady = (voInfo) => {
  const user = cache.getUser();
  _this.voInfo = voInfo;

  _this.voInfo.setItemSuffix('cloneProjNo', () => {
    return (
      <DataTablePicker
        dataFormId="credit-pickProj"
        params={{creator:user.id}}
        pageSize={10}
        title = '请选择要克隆的项目'
        onOk={(e, row) => {
          row && _this.voInfo.setData({
            cloneProjId: row.projManageId,
            cloneProjNo: row.projNo,
            bizType:row.bizType,
            cloneBizType:row.bizType,
          });
          _this.voInfo.setItemVisible('cloneContent',true);
          _this.voInfo.setItemRequired('cloneContent',true);
        }}
      />
    );
  });

  _this.voInfo.setItemSuffix('lesseeName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-credit_ent_customer_pick"
        params={{creator:user.id}}
        pageSize={10}
        openAdSearch={true}
        autoClose={false}
        contextPath="cust"
        title = '请选择客户'
        onOk={(e, row,close) => {
          if (row) {
            _this.$rest.get(`/pre/projCredit/cust/findBlackList/${row.id}`)
                .then((data) => {
                  let msg = '';
                  if(data&&data.length>0){
                    if(data.includes('BlackList')){
                      msg = msg + '黑名单客户，不可发起项目！';
                      _this.$Message.error(msg);
                      return ;
                    }
                    if(data.includes('GreyList')){
                      msg = msg + '灰名单客户，请关注！';
                      _this.voInfo.setItemBottomTip('lesseeName',msg)
                    }

                  }else{
                    _this.voInfo.setItemBottomTip('lesseeName','')
                  }
                  row && _this.voInfo.setData({
                    lesseeName: row.custName,
                    lesseeIdNo: row.custCertificateNo,
                    lesseeId:row.id,
                    evaluationSubject: row.custName + "|" +  row.custCertificateNo,
                    evaluationIdNo: row.custCertificateNo,
                    evaluationSubjectId:row.id,
                    lesseeIdType:row.custCertificateType,
                    projName:row.custName+'项目',
                    actualControllerId:row.actualId,
                    actualControllerName:row.actualName,
                    actualIdNo:row.actualIdNo,
                  });
                  close()
                });
          }
        }}
      />
    );
  });

  _this.voInfo.setItemOnChange('lesseeId',(value)=>{
    let haveSupRole = false;
    if(user.roles){
      let supRole = user.roles.filter(x=>{return x.code=='R0205'})
      if(supRole&&supRole.length>0){
        haveSupRole = true;
      }
    }

    if(!haveSupRole) return
    _this.voInfo.setData({
      projManagerName: null,
      projManagerId: null,
      departmentId:null,
      departmentName:null
    });
    _this.voInfo.invoke('getManagerIdByUserId',{lesseeId:value}).then((res) => {
      if (res && res.size() > 0) {
        _this.voInfo.setItemSuffix('projManagerName', () => {
          return (
              <DataTablePicker
                  dataFormId="system-credit_pickUser"
                  pageSize={10}
                  contextPath="config"
                  params={{manageIds:res.join(',')}}
                  title = '请选择项目经理'
                  onOk={(e, row) => {
                    row && _this.voInfo.setData({
                      projManagerName: row.name,
                      projManagerId: row.id,
                      departmentId:row.orgId,
                      departmentName:row.orgNameFull.substring(find(row.orgNameFull,'/',2)).replace('/','')
                    });
                  }}
              />
          );
        });
      }
    })
  })

    _this.voInfo.setItemOnChange('projType',(value)=>{
    let crdtidShow = true;
    //项目授信
    if(value =='1'){
      crdtidShow = false;
    }
    _this.voInfo.setItemVisible('crdtid',crdtidShow);
  });

  //目前只有项目授信
  _this.voInfo.setValue('projType','1');
  _this.voInfo.setValueReadonly('projType',true);

  //1）若当前用户角色不含业务支持岗，自动反显当前用户，格式姓名+工号，不可改；
// （2）若当前用户角色含业务支持岗：
// ①项目类型为客户授信，选定客户授信额度后，自动反显该客户授信额度的项目经理，不可改；
// ②项目类型为项目授信，选定客户后，下拉展示具备该客户申办权及管户权的项目经理，用户可选其一； 

  let haveSupRole = false;
  if(user.roles){
    let supRole = user.roles.filter(x=>{return x.code=='R0205'})
    if(supRole&&supRole.length>0){
      haveSupRole = true;
    }
  }
  if(haveSupRole){
    _this.voInfo.setValueReadonly('projManagerName',true);
    _this.voInfo.setValueReadonly('departmentName',true);
  }else{
    _this.voInfo.setValue('projManagerName', user.name);
    _this.voInfo.setValue('projManagerId',user.id);
    _this.voInfo.setValueReadonly('projManagerName',true);
    if (user?.org?.fullName){
      const index = find(user?.org?.fullName,'/',2);
      _this.voInfo.setValue('departmentName',user?.org?.fullName.substring(index).replace('/',''));
    }
    _this.voInfo.setValue('departmentId',user.orgId);
    _this.voInfo.setValueReadonly('departmentName',true);
  }
  _this.voInfo.setItemSuffix('productName', () => {
      return (
        <DataTablePicker
          dataFormId="product-prodQueryToolsList"
          params={{}}
          contextPath="prod"
          selectionType={"single"}
          pageSize={10}
          autoClose={false}
          title = '请选择金融产品'
          onOk={(e, row,close) => {
            if (row) {
              const param = {
                productId: row.productCode,
                bizType: _this.voInfo.getValue('bizType'),
                projManagerId: _this.voInfo.getValue('projManagerId'),
                lesseeId: _this.voInfo.getValue('lesseeId')
              }
              _this.$rest.post(`/pre/projCredit/product/checkProdForAddProject`,param).then(res => {
                if (res && res.code === '00000000') {
                  _this.voInfo.setData({
                    productId: row.productCode,
                    productName :row.productName
                  });
                  close()
                } else {
                  _this.$Message.error(res.msg);
                }
              }).catch(error => {
                console.log('选择金融产品信息发生错误:' + error);
              })
            }
          }}
        />
      );
    }); 
  
  _this.voInfo.setItemOnChange('bizType', (value) => {
    bizFormWatch();}
  );
  
  if(props.prodInfo){
    _this.voInfo.setValue('productId',props.prodInfo.productCode);
    _this.voInfo.setValue('productName',props.prodInfo.productName);
  }

}

const find = (str,cha,num) => {
  var x = str.indexOf(cha);
  for (let i=0;i<num;i++) {
     x = str.indexOf(cha,x+1);
  }
  return x;
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemText('cloneProjNo',()=>{
    return (<><Button onClick={clearSign}>{'清除'}</Button> </>)
  })
}

const clearSign = ()=>{
  _this.voInfo.setData({
    cloneProjId: null,
    cloneProjNo: null,
    bizType: null,
    cloneBizType: null,
    cloneContent: null,
  });
  _this.voInfo.setItemVisible('cloneContent',false);
  _this.voInfo.setItemRequired('cloneContent',false);
}

const search = (value)=>{
    _this.$rest.get(`/pre/projCredit/searchListByCreator?creatorId=${_this.$cache.getUser().id}&searchStr=${value}`)
        .then(res => {
         if(res.length>0){
            state.options = res.map(item=>{
            return {
              value:item.projNo,label:item.projNo+(item.projName?'('+item.projName+')':''),data:item
            }
          })
            // state.open = true;


         }
        })
        .catch(error => {
            // 处理异常
            _this.$Message.error(error.message||'查询失败')
        })
  
}
const select = (value, option) => {

  state.cloneProjNo = value
  _this.voInfo.setData({
    cloneProjId: option.data.projManageId,
    cloneProjNo: value
  });

}
const clear = () => {
  state.cloneProjNo = null;
  _this.voInfo.setData({
    cloneProjId: null,
    cloneProjNo: null
  });
}

const getData = () => {
  return _this.voInfo.getData();
}

const validate = (cb) => {
  return _this.voInfo.validate(cb);
}


const addSave = (cb) => {
  let bizType = _this.voInfo.getValue("bizType");
  let cloneBizType = _this.voInfo.getValue("cloneBizType");
  if(cloneBizType){
    if(cloneBizType!=bizType){
      let haveSup = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'];
      let noSup = ['BACK_LEASE_MOV','BACK_LEASE_IMMOV','BACK_OF_NEW_LEASE_MOV'];
      if((haveSup.includes(bizType)&&noSup.includes(cloneBizType))
        ||(noSup.includes(bizType)&&haveSup.includes(cloneBizType))){
          _this.$Message.error('同交易结构之间可以克隆，不同交易结构不支持克隆，请知悉！ 注：【直租、形回】为同一交易结构、【回租、新品回】为同一交易结构。',5);
          _this.$closeLoading()
          return false;
      }
    }
  }
  _this.voInfo.saveData((err, values) => {
    if (err) {
      // _this.$Message.info(langData.base.appframe.BatchJobConsole.saveFailed + '!')
    } else {
      cb(err, values)
      // _this.$refresh()
    }
  });
}
const bizFormWatch = ()=>{
  let bizType= _this.voInfo.getValue('bizType');
  if(!bizType){
    _this.voInfo.setValue('bizForm',null);
  }else{
    let isDirect = (bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(bizType)
    _this.voInfo.setValue('bizForm',isDirect?'1':'2');
  }
}

const _renderAddManagetCreditInfo = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="credit-AddManageCreditInfo"
            formReady={formReady}
            dataReady={dataReady}
            contextPath={'pre'}
            
        />
      </div>
  )
}
 
defineExpose({
  // 暴露方法供父组件调用
  addSave,
  getData,
  validate
})
</script>
<style lang='less'>

</style>
