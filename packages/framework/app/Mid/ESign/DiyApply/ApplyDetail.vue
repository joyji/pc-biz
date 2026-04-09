<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import DiyApplyDocumentList from './DiyApplyDocumentList'
import DiySealApplyList from './DiySealApplyList'
import { reactive } from 'vue'
import { rest, Message } from '@amix/components/src/index'
import {onUnmounted} from "vue"
import { openCustDetailPage, openContractPage } from '@/hooks/useAfterApiHook'

let _this  = getCurrentInstance().proxy;
const props = defineProps(["data", 'param','readOnly', 'isHistTaskPage'])
const attrs = useAttrs()
let insThis = {};

const state = reactive({
  detailInfo: null//用来保存实时头部表单信息
})

const isEmptyList = ref(false);//合同文件列表是否为空
const diyApplyBaseInfo = ref({});//底部列表组件引用
const diyApplyDocumentListRef = ref({});//底部列表组件引用
const uploadRef = ref({});
const delBackgroundTips='请先删除合同文件后再切换应用场景';
const delContractTips='请先删除合同文件后再切换关键字';

//选择合同前做判断
const openChooseContract = () => {
  if(!isEmptyList.value){
    Message.error(delContractTips);
    return false;
  }
  return true;
}

//选择合同组件
const chooseContractComponent=<DataTablePicker
    dataFormId="esign-ContractChooseList"
    contextPath="mid"
    pageSize={10}
    title='选择合同'
    iconClick={openChooseContract}
    onOk={(e, row) => {
      if (!row) {
        Message.warn('请选择一条数据');
        return;
      }
      insThis.voInfo.setValue("keywordName", row.contractNo);
      insThis.voInfo.setValue("keywordCode", row.contractId);
      insThis.voInfo.setValue("projectManageName", row.pmName);
      insThis.voInfo.setValue("projectManageId", row.pmId);
      insThis.voInfo.setValue("contractStatus", row.contractStatus);

      state.detailInfo = insThis.voInfo.getData();
      diyApplyDocumentListRef.value.refreshDetailInfo(state.detailInfo);
    }}
  />;

//选择客户前做判断
const openChooseCust = () => {
  if(!isEmptyList.value){
    Message.error(delContractTips);
    return false;
  }
  return true;
}

//选择应用背景组件
const chooseCustComponent=<DataTablePicker
    dataFormId="cust-CustomerInfo"
    contextPath="cust"
    pageSize={10}
    title='选择客户'
    iconClick={openChooseCust}
    onOk={(e, row) => {
      if (!row) {
        Message.warn('请选择一条数据');
        return;
      }
      insThis.voInfo.setValue("keywordName", row.custName);
      insThis.voInfo.setValue("keywordCode", row.id);
      insThis.voInfo.setValue("projectManageName", row.ownIdVirName);
      insThis.voInfo.setValue("projectManageId", row.ownId);

      state.detailInfo = insThis.voInfo.getData();
      diyApplyDocumentListRef.value.refreshDetailInfo(state.detailInfo);
    }}
  />

//选择项目经理前做判断
const openChoosePM = () => {
   let bgValue=insThis.voInfo.getValue('background');
   if(bgValue==''){
    Message.error('请先选择应用背景');
    return false;
   }
   if(bgValue=='CONTRACT' || bgValue=='CUST'){
    return false;
   }
   return true;
}

//选择项目经理
const choosePMComponent=<DataTablePicker
          dataFormId="customer-CreditManagerList"
          contextPath="config"
          pageSize={10}
          title='请选择项目经理'
          iconClick={openChoosePM}
          onOk={(e, row) => {
            if (!row) {
              Message.warn('请选择一条数据');
              return;
            }
            insThis.voInfo.setValue("projectManageName", row.name);
            insThis.voInfo.setValue("projectManageId", row.id);

            state.detailInfo = insThis.voInfo.getData();
            diyApplyDocumentListRef.value.refreshDetailInfo(state.detailInfo);
          }}
        />;

const formReady = async (voInfo) => {
  insThis.voInfo = voInfo;

  //附件回写到页面
  let fileList = [];
  if (insThis.voInfo.getValue('fileId')) {
    fileList = reactive([{ name: insThis.voInfo.getValue('fileName'), fileId: insThis.voInfo.getValue('fileId') }]);
    insThis.voInfo.setValue('file',insThis.voInfo.getValue('fileId'));
  }

  insThis.voInfo.setItemTemplate("file", () => {
    let url = `/esign/diy/uploadApplyFile/${props.param.diyApplyId}`;

    return <Upload disabled = {props.readOnly } ref={uploadRef} context={'mid'} fileListNumber={1} showUploadList={true} fileList={fileList}
      action={url} onChange={uploadOnChange} handlePreviewEvent={previewFile} name={'上传附件'} customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.xls', '.xlsx']} />
  })

  let backgroundValue=insThis.voInfo.getValue('background');
      
  const isReadMode=backgroundValue=='CONTRACT' || backgroundValue=='CUST'; 
  insThis.voInfo.setValueReadonly('keywordName',isReadMode);

  //页面初始化-关键字
  if(!props.readOnly && _this.param.workflowTask.taskDefKey === '_01'){
    insThis.voInfo.setItemSuffix('keywordName', () => {
      if (backgroundValue === 'CONTRACT') {
        return chooseContractComponent;
      } else if(backgroundValue=='CUST'){
        return chooseCustComponent;
      }
      else{
        return '';
      }
    })
  } else if(backgroundValue=='CONTRACT'){
    insThis.voInfo.setItemTemplate("keywordName", () => {
      return (
          <a onClick={() => openContractPage(_this, insThis.voInfo.getValue('keywordCode'))}>{insThis.voInfo.getValue('keywordName')}</a>
      )
    });
  } else if(backgroundValue=='CUST'){
    insThis.voInfo.setItemTemplate("keywordName", () => {
      return (
          <a onClick={() => openCustDetailPage(_this, insThis.voInfo.getValue('keywordCode'))}>{insThis.voInfo.getValue('keywordName')}</a>
      )
    });
  }

  //页面初始化-项目经理
  insThis.voInfo.setItemSuffix('projectManageName', () => {  
    if (backgroundValue === 'CONTRACT' || backgroundValue=='CUST' || backgroundValue == '') {       
        return "";       
    } else {
      return choosePMComponent;
    } 
  })

  //页面初始化-是否业务支持
  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205') flag = true
    })
  }
  if (!insThis.voInfo.getValue('isBusinessSupport')){
    if (flag) {
      insThis.voInfo.setValue("isBusinessSupport",'Y');
    }else {
      insThis.voInfo.setValue("isBusinessSupport",'N');
    }
  }
  businessSupportChangeEvent(insThis.voInfo.getValue('isBusinessSupport'))
  if (_this.param.workflowTask.taskDefKey === '_01' || _this.param.workflowTask.taskDefKey === '_05') {
    insThis.voInfo.setValueReadonly('isBusinessSupport',true)
  }
};

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;

  insThis.voInfo.setItemRequired("file", insThis.voInfo.getValue('isPreFlow') == 'Y');
  insThis.voInfo.setItemOnChange('isPreFlow', (value) => preFlowChangeEvent(value))
  insThis.voInfo.setItemOnChange('isBusinessSupport', (value) => businessSupportChangeEvent(value)) 
 
  insThis.voInfo.setValue("keywordName", insThis.voInfo.getValue('keywordName'));
  insThis.voInfo.setValue("keywordCode", insThis.voInfo.getValue('keywordCode'));
  
  //注册应用场景切换事件
  insThis.voInfo.setItemOnChange('background', (value) => backgroundChangeEvent(value));
  //空列表的时候，应用场景、关键字可编辑，否则禁用
  insThis.voInfo.setReadingMode('background', !isEmptyList.value);
  insThis.voInfo.setValueReadonly('keywordName', !isEmptyList.value);
  if (!isEmptyList.value) {
    insThis.voInfo.setItemTips('background', '请先删除合同文件后再切换应用场景');
    insThis.voInfo.setItemTips('keywordName', '请先删除合同文件后再切换关键字')
  }
  

  state.detailInfo = insThis.voInfo.getData();
  diyApplyDocumentListRef.value.refreshDetailInfo(state.detailInfo);
  if (props.readOnly) {
    pageReadOnly();
  }
};

// 页面只读
const pageReadOnly = () => {
  insThis.voInfo.setValueReadonly('background',true);
  insThis.voInfo.setReadingMode('background', true);
  insThis.voInfo.setReadingMode('keywordName', true);
  insThis.voInfo.setReadingMode('isBusinessSupport', true);
  insThis.voInfo.setReadingMode('isPreFlow', true);
  insThis.voInfo.setReadingMode('isStandardContract', true);
  insThis.voInfo.setReadingMode('projectManageName', true);
  insThis.voInfo.setReadingMode('reason', true);
}

const uploadOnChange = (handleType, file, obj) => {
  if (handleType == 'done') {
    if (obj.fileList && obj.fileList.length > 0) {
      const item = obj?.fileList?.[0]?.response?.data;
      insThis.voInfo.setValue('fileId', item?.fileId);
      insThis.voInfo.setValue('fileName', item?.name);

      insThis.voInfo.setValue('file', item?.fileId);//避免表单校验不通过

      // _this.$Message.success('上传成功')
    }
  }
}

//点击附件，下载
const previewFile = (file) => {
  let fileId = file ? file.fileId : '';
  if (!fileId) {
    fileId = file && file.response && file.response.data ? file.response.data.fileId : '';
  }
  if (fileId) {
    rest.download(`/esign/downloadByFileId/${fileId}`, 'get', {fileName: file.name});
  } else {
    _this.$Message.error('文件为空！')
  }
}

const handleSave = (callback) => {
  insThis.voInfo.validate(error => {
    if (!error) {
      insThis.voInfo.saveData((err, value) => {
        if (!err) {
          // insThis.voInfo.refresh();
          if (callback) {
            callback();
          }
        }
      });
    }
  });
}

//切换 是否有前置流程
const preFlowChangeEvent = (value) => {
  //有前置审批流程,附件必传。   
  insThis.voInfo.setItemRequired("file", value == 'Y');
}

// 是否业务支持项目
const businessSupportChangeEvent = (value) => {
  // 如果是业务支持项目则项目经理必填
  insThis.voInfo.setItemRequired("projectManageName", value == 'Y');
}

// 应用场景选择事件
const backgroundChangeEvent = (value) => {
  insThis.voInfo.setValue("keywordName", '');
  insThis.voInfo.setValue("keywordCode", '');
  insThis.voInfo.setValue("projectManageName", '');
  insThis.voInfo.setValue("projectManageId", '');
  insThis.voInfo.setValue("contractStatus", '');
  
  insThis.voInfo.setItemSuffix('projectManageName', () => {
      return '';
  });

  insThis.voInfo.setItemSuffix('keywordName', () => {
      return '';
  });

  //合同管理
  if (value == 'CONTRACT' || value == 'CUST') {
    // 如果是业务支持项目则项目经理必填
    insThis.voInfo.setItemRequired("projectManageName", true);

    let keywordNameTips=value == 'CONTRACT' ?'请选择合同':'请选择客户';
    insThis.voInfo.setItemTips('keywordName', keywordNameTips);
    insThis.voInfo.setValueReadonly('keywordName',true);//禁止输入

    insThis.voInfo.setItemSuffix('keywordName', () => {
      if (value === 'CONTRACT') {
        return chooseContractComponent;
      } else {
        return chooseCustComponent;
      }
    })
  }
  else if(value=='OTHER') {//其他
    insThis.voInfo.setItemTips('keywordName', '请输入关键字');
    insThis.voInfo.setValueReadonly('keywordName',false);
   
    insThis.voInfo.setItemSuffix('projectManageName', () => {
      return choosePMComponent;
    })
  }
  else{//请选择
    insThis.voInfo.setValueReadonly('keywordName',true);
    insThis.voInfo.setItemTips('keywordName', '请先选择应用场景');
  }

  //应用场景变更后，刷新数据
  state.detailInfo = insThis.voInfo.getData();
  diyApplyDocumentListRef.value.refreshDetailInfo(state.detailInfo);
}

//判断diy table 是否是空列表
const handleInitTableData = (value) => {
  isEmptyList.value = value;
  if (!insThis.voInfo) {
    return;
  }
  //空列表的时候，应用场景、关键字可编辑，否则禁用
  insThis.voInfo.setReadingMode('background', !isEmptyList.value);
  insThis.voInfo.setValueReadonly('keywordName', !isEmptyList.value);
  //列表有数据的时候，增加tips
  if (!isEmptyList.value) {
    insThis.voInfo.setItemTips('background', delBackgroundTips);
    insThis.voInfo.setItemTips('keywordName', delContractTips)
  }
  else{
    insThis.voInfo.setItemTips('background', '');
    insThis.voInfo.setItemTips('keywordName', '')
  }
}

const getFormDetail = (callback) => {
  state.detailInfo = insThis.voInfo.getData();
  diyApplyDocumentListRef.value.refreshDetailInfo(state.detailInfo);
  callback && callback();
}

//在table 上点击新增时，应用场景和关键字校验通过的时候，先保存应用场景和关键字
const saveDataWithNoCheck = () => {
  insThis.voInfo.saveWithoutValidate();
}

// 获取基本信息
const getBaseData = () => {
  return insThis.voInfo.getData();
}

const render = () => {
  return (<div>
    <Fieldset legend='基本信息'>
      <DetailInfo
        dataFormId="esign-DiyApplyBaseInfo"
        formReady={formReady}
        contextPath="mid"
        dataReady={dataReady}
        params={{ diyApplyId: props.param.diyApplyId }}
        ref={diyApplyBaseInfo}
      />
    </Fieldset>
    <Fieldset legend='合同列表'>
      <DiyApplyDocumentList
        diyApplyId={props.param.diyApplyId}
        param={props.param}
        onInit={(value) => handleInitTableData(value)}
        onGetFormDetail={(callback) => getFormDetail(callback)}
        saveDataWithNoCheck={saveDataWithNoCheck}
        taskKey={_this.param.workflowTask.taskDefKey}
        readOnly={props.readOnly}
        isHistTaskPage={props.isHistTaskPage}
        ref={diyApplyDocumentListRef}
      />
    </Fieldset>
    <Fieldset legend='线下用印申请'>
        <DiySealApplyList 
          diyApplyId={props.param.diyApplyId}
          readOnly={props.readOnly}
          taskKey={_this.param.workflowTask.taskDefKey}
          isHistTaskPage={props.isHistTaskPage}
          contextPath={'mid'}
        />
    </Fieldset>
  </div>)
}
defineExpose({
  handleSave
})
//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})
</script>

<style lang="less"></style>
