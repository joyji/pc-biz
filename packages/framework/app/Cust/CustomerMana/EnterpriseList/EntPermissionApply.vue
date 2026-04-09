<template>
  <component :is='_renderEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Upload,InputSearch} from "@amix/components"
import {Input, Checkbox, CheckboxGroup} from "ant-design-vue"

import {reactive, ref} from 'vue'
import AddEnterpriseInfo from './AddEnterpriseInfo.vue'
import SimpleDocList from "../../../../appframe/Common/DocList/Operate/SimpleDocList.vue";
 import AddIndividualInfo from '../Individual/AddIndividualInfo.vue'
import {desensitizationNo} from '@/utils/functions'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object,
  readOnly: Boolean,
})
const state = reactive({
  optionReadOnly:props.readOnly,
  model:null,
  model1:null
})
const applyId = props.param.applyId;

//#region 权限申请
const closeModel= ()=>{
  state.model.close()
}
let isAddingCust=false;
const addEnterpriseInfoRef = ref({});//定义组件引用对象
// let addModal = null;//新增法人客户弹层对象
//新增法人客户
const addCust = (custName) => {
  state.model = _this.$openModal(<AddEnterpriseInfo param={{custName: custName,closeModel:closeModel}} ref={addEnterpriseInfoRef}/>, {
    title: '新增法人客户',
    defaultButton: true,
    width:'480px',
    onOk: async (modal, component) => {
      if(isAddingCust) return;
      isAddingCust=true;
      //调用AddEnterpriseInfo 组件的保存方法，保存成功之后，调用toDetail方法
      await addEnterpriseInfoRef.value.saveaddEnterpriseInfo(toDetail);
      isAddingCust=false
    },
    onCancel: () => {
      clearCustInfo();
    },
    refresh: () => {/* 保存后刷新处理 */
    }
  })
}

//跳转到法人客户详情页面
const toDetail = (record, readOnly) => {
  state.model && state.model.close();
  _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
    id: record.id,
    readOnly
  })
}
const addIndividualInfoRef=ref({});//定义组件引用对象

const closeModel1= ()=>{
  state.addModal1.close()
}
let isAddingPerson=false;
  ////新增自然人客户
const addIndividual = (custName) => {
    state.addModal1=_this.$openModal(<AddIndividualInfo param={{custName: custName,closeModel:closeModel1}} ref={addIndividualInfoRef}/>, {
        title: '新增自然人客户',
        defaultButton: true,
        width:'480px',
      onOk: async (modal, component) => {
          if(isAddingPerson) return;
          isAddingPerson=true;
          //调用AddEnterpriseInfo 组件的保存方法，保存成功之后，调用toDetail方法
          await addIndividualInfoRef.value.saveAddInfo(toDetailInvoke);
          isAddingPerson=false;
        },
        onCancel:()=>{
          clearCustInfo();
        },
        refresh:() => {/* 保存后刷新处理 */}
      })
}
  //跳转到自然人客户详情页面
const toDetailInvoke = (record,readOnly)=> {
  addModal1 && addModal1.close();
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/Individual/IndividualInfo',{
    id :record.id,
    readOnly
  })
}

//设置证件号、证件类型，权限申请
const setCustInfo = (custCertificateNo, custCertificateType, authType, custId) => {
  _this.voinfo.setValue("custCertificateNo", custCertificateNo);
  _this.voinfo.setValue("custCertificateType", custCertificateType);
  _this.voinfo.setValue("applyType", authType);//注意，此处authType 如果有值，需要转换为数组类型
  _this.voinfo.setValue("custId", custId);
  state.optionReadOnly=true
}

//清空证件号、证件类型，权限申请
const clearCustInfo = () => {
  _this.voinfo.setValue("custName", null);
  _this.voinfo.setValue("custCertificateNo", '');
  _this.voinfo.setValue("custCertificateType", '');
  _this.voinfo.setValue("applyType", null); //权限申请
  _this.voinfo.setValue("custId", '');
}

//客户名称改变时回调
/**
 * ① 精准输入客户名称，系统自动查询【存量归属人非空且归属人非本人的法人客户】，带出相关客户名称、证件类型、证件号码，其他规则如下：
 * ② 若该客户存在且归属人为非医疗科技员工，系统提示“该客户已经被【一级部门>末级部门>客户归属人】业务人员认领，请联系IT运营。”，关闭弹窗时清空客户名称、证件类型、证件号码字段输入内容。（一期过渡方案，二期去掉该校验）
 * ③ 若该客户不存在且流程发起人为省区经理/产品渠道经理/区域负责人角色时，则系统进行二次确认提示“该客户非我司客户，是否为该客户建档？”点击取消，取消本次操作；点击确定，则进入法人客户新增页面。点击取消/确定后清空客户名称、证件类型、证件号码字段输入内容。
 * @param {*} custName :客户名称 或 身份证号
 */
const custNameOnChange = (custName,inputCustName) => {
  if(!custName.trim()){
    return;
  }
  props.param.applyCustType = props.param.applyCustType ? props.param.applyCustType : 'CUST_INFO_COMPANY';
  _this.$rest.get(`/cust/permission/queryApplyCustInfo/${custName.trim()}/${props.param.applyCustType}`, {})
      .then(res => {
        /**
         * 1.ifExits =false 表示不是存量客户，跳转新建客户页面
         * 2.ifHas = true 表示申请人已有该客户的归属权，提示errMsg
         * 3.ifExits = true && ifHas = false,表示该客户存在且归属人为非医疗科技员工，打印errMsg
         */
        if (res) {
          if (res.ifExits === true) {
            if (res.errMsg) {
              _this.$Message.error(res.errMsg);
              clearCustInfo();
            } else {
              const {custCertificateNo, custCertificateType, authType, custId} = res
              setCustInfo(custCertificateNo, custCertificateType, authType, custId);
              const actuallyName = res.custName;
              //自然人客户权限申请，证件号正确但是名字错误，重新处理名称
              if(props.param.applyCustType == "CUST_INFO_PERSON" && actuallyName){
                _this.voinfo.setValue("custName", actuallyName);
              }
              _this.voinfo.setValue("ownName", res.ownName);
            }
          } else {//res.ifExits=false,表示不是存量客户，跳转新建客户页面[//给出提示，根据用户操作，跳转新建客户页面]
            const roles = _this.$cache.getUser().roles;
            let flag = false
            if  (roles) {
              roles.forEach(function(item, index, array) {
                if (item.code === 'R0203' || item.code === 'R0302' || item.code === 'R0202') flag = true
              })
            }
            if(flag){
              _this.$Modal.confirm({
                title: '提示',
                content: '该客户非我司客户，是否为该客户建档？',
                onOk: () => {
                  if("CUST_INFO_COMPANY" === props.param.applyCustType){
                    addCust(custName);
                  }else if("CUST_INFO_PERSON" === props.param.applyCustType){
                    addIndividual(custName);
                  }
                },
                onCancel: () => {
                  clearCustInfo();
                },
              })
            }else{
              _this.$Message.error("不存在此客户")
              clearCustInfo();
            }
          }
        } else {
          _this.$Message.error(langData.base.appframe.common.saveFailed)
        }
      })
      .catch(error => {
        clearCustInfo();
        _this.$Message.error(error.message);
        // 处理异常
        console.log(`/cust/permission/queryApplyCustInfo/${custName},error:`, error);
      })
}

//权限申请值改变时,AttributionAuth：归属权，createBusinessAuth：创建商机权，viewAuth查看权
const applyTypeOnChange = (selectedKeys) => {
  //用户勾选了”创建商机权“ 时，同时勾选查看权
  if (selectedKeys.includes('createBusinessAuth')) {
    _this.voinfo.setValue('applyType', ['createBusinessAuth', 'viewAuth'])
  } else {
    _this.voinfo.setValue('applyType', selectedKeys);
  }
}
// 选中的用户名
const selectedUserName = ref('');
const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  if(props.param && props.param.custName && props.param.custCertificateType && props.param.custCertificateNo){
      _this.voinfo.setValue('custName',props.param.custName)
      _this.voinfo.setValue('custCertificateType',props.param.custCertificateType)
      _this.voinfo.setValue('custCertificateNo',props.param.custCertificateNo)
      _this.voinfo.setValue('applyType','createBusinessAuth,viewAuth')
      if('person' === props.param.custType){
          custNameOnChange(props.param.custCertificateNo)
      }else{
          custNameOnChange(props.param.custName)
      }
  }
  if('CUST_INFO_PERSON' !== props.param.applyCustType){
    _this.voinfo.setItemEncryption('custCertificateNo',false);
  }

  //客户名称
  debugger
  if (!props.readOnly) {
    //自然人权限申请：
    if('CUST_INFO_PERSON' === props.param.applyCustType){
      /*
          _this.voinfo.setItemTemplate('custName',(text)=>{
        return <InputSelect 
        value={text?.trim()} 
        hiddenFromClick={true}
        showValue={'custName'}
        isExcuteChangeEvent={false}//在聚焦onFocus的时候，不允许组件内部自动执行onChange事件：用来解决自然人权限申请时，鼠标聚焦客户名称，就执行清空操作的bug
        onChange={(value)=>{
          clearCustInfo()
        }}
        onBlur={(text)=>{
          //失去焦点，且有值的时候
          if(text?.trim()){
            //文本框中输入了客户的名字，且存在身份证号，就按照身份账号查该客户的信息
            if(_this.voinfo.getValue('custCertificateNo')){
              //按身份证号查用户信息的时候，需要传入客户的名字（因为存在部分情况文本框有值但是 _this.voinfo.getValue('custName'）为空，导致触发必填校验
              custNameOnChange(_this.voinfo.getValue('custCertificateNo'),text?.trim())
            }else{
              custNameOnChange(text.trim(),text?.trim())
            }
          }
          else{
            //失去焦点，且未输入文本时
            clearCustInfo()    
          }
        }}
        getRemoteData={getRemoteData}
        onSelect={(record)=>{
        _this.voinfo.setValue('custName',record.custName)
        _this.voinfo.setValue('custCertificateType',record.custCertificateType)
        _this.voinfo.setValue('custCertificateNo',record.custCertificateNo)
        }}
        />
      })*/

      _this.voinfo.setItemTemplate('custName',(text)=>{
      selectedUserName.value=text;
      return <InputSearch
        v-model={[selectedUserName.value, 'modelValue']}     // 双向绑定
        getRemote={getRemoteData}                            // 远程数据获取函数
        displayField={"name"}                                // 显示字段
        delay={200}   // 搜索延迟
        onChange={()=>{
          clearCustInfo()
        }} 
        onBlur={(text)=>{
          //失去焦点，且有值的时候
          if(text?.trim()){
            //文本框中输入了客户的名字，且存在身份证号，就按照身份账号查该客户的信息
            if(_this.voinfo.getValue('custCertificateNo')){
              //按身份证号查用户信息的时候，需要传入客户的名字（因为存在部分情况文本框有值但是 _this.voinfo.getValue('custName'）为空，导致触发必填校验
              custNameOnChange(_this.voinfo.getValue('custCertificateNo'),text?.trim())
            }else{
              custNameOnChange(text.trim(),text?.trim())
            }
          }
          else{
            //失去焦点，且未输入文本时
            clearCustInfo()    
          }
        }}                                      
        onSelect={(record)=>{//选中事件
          _this.voinfo.setValue('custName',record.custName)
          _this.voinfo.setValue('custCertificateType',record.custCertificateType)
          _this.voinfo.setValue('custCertificateNo',record.custCertificateNo)
        }}  
      />
    })
    }else{
      _this.voinfo.setItemTemplate("custName", (text, record, index) => {
      return (
          <div style={{width: '100%'}}>
            <Input style={{height: '30px'}} autoComplete={'off'} value={text}
                   onBlur={(e)=>custNameOnChange(e.target.value)} onChange={(e) => {
              _this.voinfo.setValue('custName', e.target.value)
            }}/>
          </div>
      );
    });
    }
    
  }
  const getRemoteData = (value) =>{
  return new Promise((resolve,reject)=>{
    _this.$rest.get(`/custInfo/getIndividual/${value}`).then(res=>{
      if(res.code==='00000000' && res.data){
        resolve(res.data.map(i=>{return {...i,name:i.custName+'('+desensitizationNo(4,4,i.custCertificateNo)+')'}}))
      }else{
        resolve([])
      }
    })
  })
}
  //权限申请
  _this.voinfo.setItemTemplate('applyType', (text, record, index) => {
    //页面仅保留”创建商机权“ 和 ”查看权“
    const options = [{label: '创建商机权', value: 'createBusinessAuth'}, {
      label: '查看权（营销拜访权）',
      value: 'viewAuth'
    }];
    return (
        <div style={{width: '100%'}}>
          <CheckboxGroup value={text} disabled={true} onChange={applyTypeOnChange}
                         options={options}></CheckboxGroup>
        </div>
    );
  });

}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  if (voinfo.getValue('approeStatus') === undefined || voinfo.getValue('approeStatus') === null) {
    voinfo.setValue('approeStatus', "待提交");
  }
}

//#endregion


//#region 附件列表

//TODO：待自测，上传回调
const _uploadFile = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Message.info('上传成功')
    _this.voList.refresh()
  } else if (fileStatus === 'uploading') {
  } else {
    _this.$Message.info('上传失败')
    _this.volist.refresh()
  }
}


const listFormReady = (voList) => {
  _this.voList = voList;
  // _this.voList.addButton([{
  //   name: '上传',
  //   type: "primary",
  //   onClick: uploadAuthFile
  // }])
  if (!props.readOnly) {
    _this.voList.addTemplate([
          <Upload
              action={() => `/common/FileOperateController/uploadFile/${applyId}/prod/${Math.uuid()}`}
              onChange={_uploadFile}
              selectbind={true}
              name='上传'
          />
        ]
    );
  }

}
const uploadAuthFile = () => {


}

const listDataReady = (voList) => {
  _this.voList = voList;
}
//#endregion


//页面挂载前，初始化数据源
onBeforeMount(() => {
})


const tempSave = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveWithoutValidate()]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })

}

const save = () => {
  return new Promise((resolve, reject) => {
    Promise.all([_this.voinfo.saveData()]).then(res => {
      resolve()
    }).catch(e => {
      reject(e)
    })
  })
}

const _renderEnterpriseInfo = () => {
  return <div>
    <div>
      <Fieldset legend="权限申请">
        <DetailInfo
            dataFormId="cust-cust_enterprise_apply"
            params={{id: applyId}}
            formReady={formReady}
            dataReady={dataReady}
            contextPath={'cust'}
            reading={props.readOnly}
            saveMessageEnable={false}
        />
      </Fieldset>
    </div>
  </div>;
}


defineExpose({
  // 暴露方法供父组件调用
  // 暴露方法供父组件调用
  tempSave,
  save,
})
</script>
<style lang='less'>
</style>
  