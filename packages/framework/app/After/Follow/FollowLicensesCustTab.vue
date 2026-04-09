<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>


import {DataTable, DetailInfo} from "@amix/components";
import serviceContext from "../../../serviceContext";
import {nextTick, onUnmounted} from "vue";
import {Upload, UploadDragger, Space} from 'ant-design-vue';

const _this = getCurrentInstance().proxy;
let insThis = {};
const linkStyle={display: 'flex',alignItems: 'center',height: '32px'};

const props = defineProps({
  batchNo: String,
  isSelected: Boolean,
  selectedRows: Object
})

const state = reactive({
  hasInit: false,
  tempKeywords: '0',
  tempKeyName:"",
  tempRequired: 'N',
  custInfoList: [],
  selectedElement:null,//当前操作的客户元素
  totalCusts:0//总客户数
})


onUnmounted(() => {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (volist) => {
  insThis.volist = volist;
  insThis.volist.setColumnTemplate('custName', (text, record, i) => {
      return <div style={{curor:'pointer'}} className="flct-item" onClick={(e) => clickItem(e, record)}>
      <Icon type="Icon-Message-Success-2-Medium2" class={record.fileId ?'':'hidden'} size="small" style={{color: 'green',borderRadius: '50%',border: 'none', marginRight: '5px'}}/>
      <span class={record.fileId ?'hidden':'spnEmpty'} style={{display: 'inline-block', width: '19px'}}></span>
      {text}
      </div>
  })
}

const dataReady = (volist) => {
  insThis.volist = volist;
  state.totalCusts=insThis.volist.getData().length||0;
  let len=0;
  let resultList= insThis.volist.getData();
  //已选列表
  if(props.isSelected){
    resultList.forEach(result => {
      let index = state.custInfoList.findIndex(custInfo => custInfo.custId == result.custId)
      if(index > -1){
        if(state.custInfoList[index].fileId){
          len ++;
        }
      }else{
        if(result.fileId){
          len ++;
        }
      }
    })
 
  }else{
    //支持动态搜索的结果
    state.custInfoList.forEach((fileItem,idx)=>{
      resultList.map(it=>{
        if(fileItem.custId==it.custId && fileItem.fileId){
          len++;
          insThis.volist.setRowClass(it.__key,'row-uploaded');//设置行样式，用来动态控制行是否展示勾选图标
        }
      })
    })
  }

  //更新头部数量信息
  document.querySelector("#spnTotal").innerText= state.totalCusts;
  document.querySelector("#spnHasFile").innerText=len||0;
  state.tempKeywords = "0";
 
}

const clickItem = (e, record) => {
  state.tempKeywords = record.custId;
  state.tempRequired = record.ifBizDirectionSmall;
  state.tempKeyName = record.custName;
  //更新左侧列表选中状态
  let allItems=document.querySelectorAll(".selectedLeft"); 
  allItems.forEach(item =>item.classList.remove('selectedLeft'))   
  e.target.parentElement.classList.add('selectedLeft');
  state.selectedElement= e.target;
}

const changeLeft = () => {
  nextTick(() => {
    insThis.volist.refresh();
  })
}

const infoDataFormReady = (voinfo) => {
  insThis.voinfo = voinfo;

  insThis.voinfo.hiddenItemLabel('fileList',true)
  if (insThis.voinfo.getValue('fileList')) {
    let licenseNo = insThis.voinfo.getValue('licenseNo');
    let licenseApproveDate = insThis.voinfo.getValue('licenseApproveDate');
    let licenseExpiryDate = insThis.voinfo.getValue('licenseExpiryDate');
    let licenseReceivedDate = insThis.voinfo.getValue('licenseReceivedDate');

    if (!state.custInfoList.some(item => item.custId === state.tempKeywords)) {
      insThis.voinfo.getValue('fileList').forEach(item => {
        state.custInfoList.push({
          custId: state.tempKeywords,
          custName: state.tempKeyName,
          ifRequired:state.tempRequired,
          batchNo: props.batchNo,
          fileId: item.fileId,
          fileName: item.fileName,
          licenseNo: licenseNo,
          licenseApproveDate: licenseApproveDate,
          licenseExpiryDate: licenseExpiryDate,
          licenseReceivedDate: licenseReceivedDate
        })
      })
    }
  }
  handlerRequire();
}

const initBizLicenseExpireDate = () => {
  insThis.voinfo.setValue('licenseExpiryDate', '2099-12-31')
}

const infoDataReady = (voinfo) => {
  insThis.voinfo = voinfo;

  state.custInfoList.forEach(item => {
    if (item.custId === state.tempKeywords) {
      insThis.voinfo.setValue("licenseNo", item.licenseNo)
      insThis.voinfo.setValue("licenseApproveDate", item.licenseApproveDate)
      insThis.voinfo.setValue("licenseExpiryDate", item.licenseExpiryDate)
      insThis.voinfo.setValue("licenseReceivedDate", item.licenseReceivedDate)
    }
  })

  handlerRequire();

  insThis.voinfo.setItemNotes('licenseExpiryDate', () => {
    return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
  });

  insThis.voinfo.setItemOnChange('licenseNo', (value) => {
    custInfoListUpdate('licenseNo', value)
  })

  insThis.voinfo.setItemOnChange('licenseApproveDate', (value) => {
    custInfoListUpdate('licenseApproveDate', value)
  })

  insThis.voinfo.setItemOnChange('licenseExpiryDate', (value) => {
    custInfoListUpdate('licenseExpiryDate', value)
  })

  insThis.voinfo.setItemOnChange('licenseReceivedDate', (value) => {
    custInfoListUpdate('licenseReceivedDate', value)
  })

  const eyePreviewFile = (file) => {
    _this.$previewDocument({fileId:file.fileId,fileName:file.fileName})
  }
  
  insThis.voinfo.setItemTemplate('fileList', (text, record,index) => {
    return <div class='pnlFileListBox'>
      <UploadDragger
          fileList={state.custInfoList?.filter(item => item.custId === state.tempKeywords && item.fileId)}
          action={`${serviceContext('config')}/file/opr/uploadFile/simple`}
          onChange={uploadFile}
          headers={{'X-SESSION-TOKEN': _this.$cache.getSessionId()}}
          name="file"
          multiple={false}
          onRemove={removeFile}
          onDrop={handleDrop}
          onError={handleError}
          onSuccess={(response, file,record)=>handSuccess(response, file,record)}
          itemRender={({file, actions}) => <div class='pnlFileList'>
            <Space
                style="cursor: pointer;display:flex;justify-content: space-between; align-items: center;border-bottom:1px solid #E7E7E7;padding:6px 0px;width:100% !important;font-size:12px;">
              <Tooltip title={file.fileName || file.name}>
                <a onClick={()=>eyePreviewFile(file)}>
                  <span style="display: inline-block;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;width:100%;">{file.fileName || file.name}</span>
                </a>
              </Tooltip>
              <span style="width:42px;display: inline-block">
                    <a href="javascript:;" onClick={actions.remove} style="color: #0F56D5;padding-left: 8px;">删除</a>
                  </span>
            </Space>
          </div>
          }
      >
        <div class="ant-upload-drag-icon">
          <Icon type="gy-upload" style="font-size:32px !important; color: #0F56D5"/>
        </div>
        <div class="ant-upload-text">
          <div style="font-size: 14px;color:rgba(0,0,0,0.60);">点击上传或将文件拖拽到此区域</div>
          <div style="font-size: 12px;color:rgba(0,0,0,0.40);">最多上传 1份文件</div>
        </div>
      </UploadDragger>
    </div>
  })


  insThis.voinfo.addValidate("licenseApproveDate", (value, object) => {
    return new Promise((resolve, reject) => {
      if(insThis.voinfo.getValue('licenseApproveDate') != null && insThis.voinfo.getValue('licenseExpiryDate') != null){
        if (value == null || Date.parse(value) < Date.parse(insThis.voinfo.getValue('licenseExpiryDate'))) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "许可证批准日需小于许可证到期日！",
          });
        }
      } else {
        resolve({ passed: true });
      }
    });
  });

  insThis.voinfo.addValidate("licenseExpiryDate", (value, object) => {
    return new Promise((resolve, reject) => {
      if(insThis.voinfo.getValue('licenseApproveDate') != null && insThis.voinfo.getValue('licenseExpiryDate') != null){
        if (value == null || Date.parse(value) > Date.parse(insThis.voinfo.getValue('licenseApproveDate'))) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "许可证到期日需大于许可证批准日！",
          });
        }
      } else {
        resolve({ passed: true });
      }
    });
  });
}


const uploadFile = ({file, fileList}) => {

}

const handleError = (error, file) => {
  _this.$Message.error(file.message || '上传出错');
}

const handSuccess = (response, file) => {
  file.response = response

  if (state.custInfoList.some(item => item.custId === state.tempKeywords)) {
    for (var i = 0; i < state.custInfoList.length; i++) {
      if (state.custInfoList[i].custId === state.tempKeywords) {
        state.custInfoList[i].fileId = response.data.fileId;
        state.custInfoList[i].fileName = response.data.name;
        break;
      }
    }
  } else {
    state.custInfoList.push({
      custId: state.tempKeywords,
      custName: state.tempKeyName,
      ifRequired:state.tempRequired,
      batchNo: props.batchNo,
      fileId: response.data.fileId,
      fileName: response.data.name,
      licenseNo: null,
      licenseApproveDate: null,
      licenseExpiryDate: null,
      licenseReceivedDate: null
    })
  }

  let resultList= insThis.volist.getData();
  let len = 0;
  resultList.forEach(result => {
      let index = state.custInfoList.findIndex(custInfo => custInfo.custId == result.custId)
      if(index > -1){
        if(state.custInfoList[index].fileId){
          len ++;
        }
      }else{
        if(result.fileId){
          len ++;
        }
      }
    })
  document.querySelector("#spnHasFile").innerText= len||0;
  insThis.volist.setRowClass(resultList.filter(it=>it.custId==state.tempKeywords)[0].__key,'row-uploaded');

  handlerRequire();
}

const removeFile = (file) => {
  if (state.custInfoList.some(item => item.custId === state.tempKeywords)) {
    for (var i = 0; i < state.custInfoList.length; i++) {
      if (state.custInfoList[i].custId === state.tempKeywords) {
        state.custInfoList[i].fileId = null;
        state.custInfoList[i].fileName = null;
      }
    }
  }

  let resultList= insThis.volist.getData();
  let len = 0;
  resultList.forEach(result => {
      let index = state.custInfoList.findIndex(custInfo => custInfo.custId == result.custId)
      if(index > -1){
        if(state.custInfoList[index].fileId){
          len ++;
        }
      }else{
        if(result.fileId){
          len ++;
        }
      }
    })
  document.querySelector("#spnHasFile").innerText= len||0;
  let data=insThis.volist.getData();
  insThis.volist.setRowClass(data.filter(it=>it.custId==file.custId)[0].__key,'row-no-upload');
  handlerRequire();
}

const handlerRequire = () =>{
  if (state.custInfoList.some(item => item.custId === state.tempKeywords)) {
    for (let i = 0; i < state.custInfoList.length; i++) {
      if (state.custInfoList[i].custId === state.tempKeywords) {
        const required = state.custInfoList[i].ifRequired === 'Y' && state.custInfoList[i].fileId !== null && state.custInfoList[i].fileId !== undefined;
        insThis.voinfo.setItemRequired('licenseNo', required);
        insThis.voinfo.setItemRequired('licenseApproveDate', required)
        insThis.voinfo.setItemRequired('licenseExpiryDate', required)
        break;
      }
    }
  }else {
    insThis.voinfo.setItemRequired('licenseNo',false);
    insThis.voinfo.setItemRequired('licenseApproveDate',false);
    insThis.voinfo.setItemRequired('licenseExpiryDate',false);
  }
}

const handleDrop = (e) => {
  console.log('handleDrop2 called', e);
}

const custInfoListUpdate = (code, value) => {
  if (state.custInfoList.some(item => item.custId === state.tempKeywords)) {
    for (var i = 0; i < state.custInfoList.length; i++) {
      if (state.custInfoList[i].custId === state.tempKeywords) {
        state.custInfoList[i][code] = value;
        break;
      }
    }
  } else {
    state.custInfoList.push({
      custId: state.tempKeywords,
      custName: state.tempKeyName,
      ifRequired:state.tempRequired,
      batchNo: props.batchNo,
      [code]: value
    })
  }

  nextTick(() =>{
    if (code === 'licenseApproveDate' || code === 'licenseExpiryDate') {
      insThis.voinfo.validateItem('licenseApproveDate')
      insThis.voinfo.validateItem('licenseExpiryDate')
    }
  })
}

const updateLicenses = (cb) => {
  _this.$openLoading('保存中...', 2000)
  let errorMessage = "";
  for (let i = 0; i < state.custInfoList.length; i++) {
    let custInfo = state.custInfoList[i];
    if (custInfo.ifRequired === 'Y' && custInfo.fileId){
      if (custInfo.licenseNo === null || custInfo.licenseNo === undefined
      || custInfo.licenseApproveDate === null || custInfo.licenseApproveDate === undefined
      || custInfo.licenseExpiryDate === null || custInfo.licenseExpiryDate === undefined){
        errorMessage = errorMessage+"【" + custInfo.custName+"】、";
      }
    }
  }
  if (errorMessage.length > 0){
    errorMessage = errorMessage.substring(0,errorMessage.length-1)
    _this.$Message.error(errorMessage+"存在必填项未填，请先完善信息~")
    _this.$closeLoading();
    cb && cb(false);
  }else {
    _this.$rest.post('/follow/updateLicenses', state.custInfoList, {}, 'after').then(result => {
      nextTick(() => {
        _this.$closeLoading();
        cb && cb(result);
      })
    });
  }
}

const render = () => {
  let custIds = (props.selectedRows && props.selectedRows.length > 0) ? props.selectedRows.map(item => item.custId) : null
  return <Row class="pnl-FollowLicensesCustTab">
    <Col span={10} class="pnlLeftCust">
      <div class="pnlCountInfo">已传:<span id='spnHasFile' class="spnHasFile">{state.custInfoList?.length}</span>/<span id="spnTotal">{state.totalCusts}</span></div>
      <DataTable
          dataFormId={props.isSelected ? "follow-FollowLicensesSelectedCustList" : "follow-FollowLicensesUnSelectCustList"}
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          params={custIds ? {batchNo: props.batchNo, custIds: custIds} : {batchNo: props.batchNo}}
          autoScroll={true}
          closeSelection={true}
          pageSize={0}
          hiddenSerial={true}
          hideAdBtn={true}
          resizable={false}
          showToolTip = {false}
      />
    </Col>
    <Col span={14}>
      <div class={'follow-FollowLicensesCustInfo'} style={{display: state.tempKeywords !== '0' ? '' : 'none'}}>
        <DetailInfo
            key={'key'+state.tempKeywords+'-'+props.batchNo}
            dataFormId="follow-FollowLicensesCustInfo"
            formReady={infoDataFormReady}
            dataReady={infoDataReady}
            contextPath="after"
            params={{
              batchNo: props.batchNo,
              custId: state.tempKeywords
            }}
            saveMessageEnable={false}
            
        />
      </div>
    </Col>
  </Row>
}
defineExpose(({
  updateLicenses
}))
</script>
<style lang='less'>
.pnl-FollowLicensesCustTab{
  border: 1px solid #DCDCDC;
  border-radius: 3px;
  padding-top:12px;
.ant-table-body{
  height: 360px;
  min-height:360px !important;
  max-height: 360px !important;
}
  .row-uploaded{
    .anticon{
      display: inline-block !important;
    }
    .spnEmpty{
      display: none !important;
    }
  }
  .row-no-upload{
    .anticon{
      display: none !important;
    }
    .spnEmpty{
      display: inline-block !important;
    }
  }
}
 .selectedLeft{
    color:#0F56D5 !important;
  }
  .pnlLeftCust{
    .ant-table-cell{
      cursor:pointer !important;
    }

    .ro-data-table-buttons{
      justify-content:flex-start;

      .ro-quick{
        width:100%;
        justify-content:flex-start;
        padding:0px;

        .ro-quick-container-box{
          width:100%;
          margin-left:0 !important;
          .ant-input-affix-wrapper{
            border-radius:3px;
            padding:0px;
          }
        }
      }
    }
  }
  .hidden{
    display:none !important;
  }
  .pnlCountInfo{
    color:#777;
    padding:0 0 4px 13px;
    font-size:14px;

    .spnHasFile{
      color:#0F56D5;
      padding-left:5px;
    }
  }
</style> 
<style lang='less' scoped>

.follow-FollowLicensesCustInfo {  

  .ant-upload-list-item-name {
    max-width: 400px;
  }
}
:deep(.ant-upload-drag) {
  height:180px !important;
}
:deep(.ant-upload-drag-icon){
  margin-top: 30px;
}
:deep(.ant-upload-btn) {
  min-width: 300px !important;
}

:deep(.ant-upload-wrapper) {
  width: 100%;
}

:deep(.pnlFileListBox) {
  width: 100% !important;
  margin-bottom: 27px;

  .pnlFileList {
    padding-bottom:12px;

    .ant-space {
      width: 100% !important;
      max-width: 100% !important;

      .ant-space-item:first-child {
        max-width: calc(100% - 50px) !important;
      }

      .ant-space-item:last-child {
        max-width: 50px !important;
      }
    }
  }
}
 
</style>


