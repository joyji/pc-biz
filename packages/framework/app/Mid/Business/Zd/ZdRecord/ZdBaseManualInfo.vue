<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,Icon} from '@amix/components';
import { Upload,UploadDragger,Space } from 'ant-design-vue'; 
import serviceContext from "../../../../../serviceContext";
import { markRaw, nextTick, reactive } from 'vue';

const props = defineProps({
  zdBaseId: String,
  modifyFlag: Boolean,
  submittedMethod: String,
  updateUploadFlag:Function
})
const _this = getCurrentInstance().proxy;
const state = reactive({
  fileList:[],
  fileList2:[],
  maxCount:100,
  className:'zdUploader'
})
const isUploading = ref({
  count: 0, // 正在上传的文件数量
});
const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.dictItems = _this.voinfo.getDictItems('registeredType')
  _this.voinfo.setItemOnChange('contractSituation',(value)=>{
    contractSituationChangeEvent(value)
  })
  contractSituationChangeEvent(_this.voinfo.getValue('contractSituation'))

  _this.voinfo.setItemTemplate('contractSituation',()=>{
    return (<Select showDefault={false}/>)
  })

  let bizRegisteredType = _this.voinfo.getValue('bizRegisteredType')

  state.fileList = _this.voinfo.getValue('fileList')?.map(item=>{return {name:item.fileName,status:'done',...item}})
  state.fileList2 = _this.voinfo.getValue('componentsFileList')?.map(item=>{return {name:item.fileName,status:'done',...item}})
  //财产附件  
  _this.voinfo.setItemTemplate('fileList',(text,record)=>{
      return <div class='pnlFileListBox'>
      <UploadDragger
          fileList={state.fileList}
          action= {`${serviceContext('config')}/file/opr/uploadFile/simple`}
          onChange={uploadFile}
          beforeUpload={zdBeforeUpload}
          headers={{'X-SESSION-TOKEN': _this.$cache.getSessionId()}}
          accept=".jpg,.pdf,.zip"
          name="file"
          multiple={true}
          onRemove={removeFile}
          onDrop={handleDrop}
          className="zdUploader"
          itemRender={ ( {file, actions} )=> <div class='pnlFileList'>
            <Space style="cursor: pointer;display:flex;justify-content: space-between; align-items: center;border-bottom:1px solid#DCDCDC;padding:8px 16px;width:100% !important;font-size:12px;"> 
                  <span style="display: inline-block;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;width:100%;" >{ fmtFileName(file.fileName ||file.name )}</span>
                  <span style="width:42px;display: inline-block">
                    <a href="javascript:;" onClick={actions.remove} style="color: #0F56D5;padding-left: 8px;">删除</a >
                  </span >                           
              </Space>
            </div>      
          }
        >   
        <div class="ant-upload-drag-icon">
          <Icon  type="Icon-Btn-Upload-4"  style="font-size:32px !important; color: #0F56D5"/> 
        </div >
        <div class="ant-upload-text">
          <div style="font-size: 13px;">点击上传或将文件拖拽到此区域</div>
          <div style="font-size: 12px;">文件格式(zip或jpg、pdf等)，zip与jpg、pdf不同时存在</div>
        </div>
      </UploadDragger>
    </div>
  })

  //财产要素
  _this.voinfo.setItemTemplate('componentsFileList',(text,record)=>{
    return <div class='pnlFileListBox'><UploadDragger fileList={state.fileList2}
              accept={".xlsx"}
              headers={
                {'X-SESSION-TOKEN': _this.$cache.getSessionId()}
              }
              action=
              {bizRegisteredType === 'Pledge' ? `${serviceContext('config')}/file/opr/uploadFile/pledgeLeaseElementsUpload`:`${serviceContext('config')}/file/opr/uploadFile/leaseElementsUpload`}
              onChange={uploadFile2}         
              onError={handleError}  
              onSuccess={handSuccess2} 
              remove={removeFile2}
              showUploadList={{showRemoveIcon:true,showDownloadIcon:false}}
              multiple={false}
              onDrop={handleDrop2} 
              beforeUpload={zdBeforeUpload2}
              itemRender={ ( {file, actions} )=> <div class='pnlFileList'>
              <Space style="cursor: pointer;display:flex;justify-content: space-between; align-items: center;border-bottom:1px solid#DCDCDC;padding:8px 16px;width:100% !important;font-size:12px;"> 
                    <span style="display: inline-block;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;width:100%;" >{ fmtFileName(file.fileName ||file.name )}</span>
                    <span style="width:42px;display: inline-block">
                      <a href="javascript:;" onClick={actions.remove} style="color: #0F56D5;padding-left: 8px;">删除</a >
                    </span >                           
                </Space>
              </div>      
              }
              >      
              <div class="ant-upload-drag-icon">
          <Icon  type="Icon-Btn-Upload-4"  style="font-size:32px !important; color: #0F56D5"/> 
        </div >
        <div class="ant-upload-text">
          <div style="font-size: 13px;">点击上传或将文件拖拽到此区域</div>
          <div style="font-size: 12px;">文件格式(xlsx)，最多只能上传1份文件</div>
        </div>
      </UploadDragger></div>     
  })

  if (_this.voinfo.getValue("zdBaseId") !== null && _this.voinfo.getValue("submittedMethod") !== 'System') {
    _this.$rest.get('/zd/existInitZd/' + _this.voinfo.getValue("contractId") + "/" + _this.voinfo.getValue("bizRegisteredType") + "/" + _this.voinfo.getValue("zdBaseId") + "/" + _this.voinfo.getValue("collateralId"), undefined,'mid').then(res => {
      if (res === '1') {
        _this.voinfo.setItemDict('registeredType', ()=>{
          return _this.dictItems.filter(item => ['Change'].contains(item.code));
        });
        _this.voinfo.setValue('registeredType', 'Change');
      } else {
        _this.voinfo.setItemDict('registeredType', ()=>{
          return _this.dictItems.filter(item => ['Initial'].contains(item.code));
        });
        _this.voinfo.setValue('registeredType', 'Initial');
      }
    }).catch(error => {})
  }
}

let limitTotalFileCount = 100;
let limitTotalFileSize = 19 * 1024 * 1024;

const zdBeforeUpload = (file,fileListing) => {
  let fileTypes = new Array();  
  // let totalFileCount = 0;
  // let totalFileSize = 0;
  for (var i = 0; i < fileListing.length; i ++) {
    fileTypes.push(fileListing[i].name.slice(fileListing[i].name.lastIndexOf('.')));
  } 

  // // 计算当前正在上传的所有文件的总大小
  // let currentUploadingSize = 0;
  // for (var i = 0; i < fileListing.length; i ++) {
  //   currentUploadingSize = currentUploadingSize + fileListing[i].size;
  // }

  // if (state.fileList) {
  //   totalFileCount = state.fileList.length + 1;
  //   totalFileSize = 0
  //   for (var i = 0; i < state.fileList.length; i ++) {
  //     totalFileSize = totalFileSize + state.fileList[i].size;
  //     var fileName = state.fileList[i].name;
  //     fileTypes.push(fileName.slice(fileName.lastIndexOf('.')));
  //   }
  //   // totalFileSize = totalFileSize + file.size;
  //   // 加上当前正在上传的所有文件大小，而不是单个文件
  //   totalFileSize = totalFileSize + currentUploadingSize;
  // }

  // if(state.fileList2 && state.fileList2.length>0){
  //   totalFileSize = totalFileSize + state.fileList2[0].size;
  // }
  
  if (fileTypes.contains('.zip') && (fileTypes.contains('.pdf') || fileTypes.contains('.jpg'))) {
    _this.$Notify.error('zip与jpg、pdf不同时存在')
    return Upload.LIST_IGNORE
  }
  if(!file.name.endsWith('.jpg') && !file.name.endsWith('.pdf')  && !file.name.endsWith('.zip')){
    _this.$Notify.error('仅支持上传jpg、pdf、zip的文件格式');
    return Upload.LIST_IGNORE
  }
  // if ((!(file.name.endsWith('.jpg') || file.name.endsWith('.pdf') || file.name.endsWith('.zip'))) 
  //     || (totalFileSize > limitTotalFileSize) 
  //     || (totalFileCount > limitTotalFileCount)
  //     || currentUploadingSize > limitTotalFileSize) {
  //   _this.$Notify.error('财产附件与财产要素总大小不得超过19M，总数量不超过100个')
  //   return Upload.LIST_IGNORE
  // }
   // 文件校验通过，开始上传前增加计数
  isUploading.value.count++;
}


const zdBeforeUpload2 =(file,fileListing)=>{
  let fileTypes = new Array();  
  let totalFileCount = 0;
  let totalFileSize = 0;
  for (var i = 0; i < fileListing.length; i ++) {
    fileTypes.push(fileListing[i].name.slice(fileListing[i].name.lastIndexOf('.')));
  } 

  // if (state.fileList) {
  //   totalFileCount = state.fileList.length + 1;
  //   totalFileSize = 0
  //   for (var i = 0; i < state.fileList.length; i ++) {
  //     totalFileSize = totalFileSize + state.fileList[i].size;
  //     var fileName = state.fileList[i].name;
  //     fileTypes.push(fileName.slice(fileName.lastIndexOf('.')));
  //   }    
  // }
  // totalFileSize = totalFileSize + file.size;
   
  if(!file.name.endsWith('.xlsx') ){
    _this.$Notify.error('仅支持上传 xlsx 的文件格式');
    return Upload.LIST_IGNORE
  }
  // if ((totalFileSize > limitTotalFileSize) 
  //     || (totalFileCount > limitTotalFileCount)
  //     || file.size > limitTotalFileSize) {
  //   _this.$Notify.error('财产附件与财产要素总大小不得超过20M，总数量不超过100个')
  //   return Upload.LIST_IGNORE
  // }
  // 文件校验通过，开始上传前增加计数
  isUploading.value.count++;
  console.log('isUploading.value.count',isUploading.value.count)
}



const handlePreview = () => {
  
}
const fmtFileName = (name) => {
  return name;
  // //整机照-#租赁物名称#-2024-02-02 15:09:09.jpg）
  // let curDate=formatDate( new Date(),'yyyy-MM-dd hh:mm:ss');
  // let suffix=name.substr(name.lastIndexOf('.'),4);
  // let result=`验收${state.typeName}-${state.info.machineName}-${state.info.specifModel}-${curDate}${suffix}`;
  // return result;
}
const getSuffix=(name)=>{
  if(name){
    return name.substr(name.lastIndexOf('.'),4);
  }
  return '';
}
const downloadfile =(file)=>{
  console.log(file);
}

//支持多文件上传
const uploadFile = (info) =>{
  // state.fileList = fileList
  let fileList =  info.fileList
  const status = info.file.status;

  if (status === 'uploading') {
  } else if (status === 'done') {
   // 上传完成或失败，减少计数
    isUploading.value.count--; 
  } else if (status === 'error') {
   // 上传完成或失败，减少计数
    isUploading.value.count--; 
    fileList = fileList.filter(file => file.uid !== info.file.uid)
  } else if (status === 'beforeUploadReject') {
    // 上传被拒绝，减少计数
    isUploading.value.count--; 
    if (info.file.statusText) {
        _this.$Message.error( info.file.statusText);
    }
  }    
  state.fileList = [...fileList];
}

const uploadFile2 = (info) =>{
  let {file,fileList}=info;
  let fileList2=[];
  const status = file.status; 
  if(status=='uploading') return;
  fileList2=[file];
  if (status === 'done') {   
    _this.$Message.success('上传成功')
  } 
  else if (status == 'error') {
    if(file.response && file.response.message){
      _this.$Message.error(file.response.message)
    }else{
      _this.$Message.error('上传失败')    
    }
    fileList2=[];
    props.updateUploadFlag && props.updateUploadFlag(false)
  }else if (status === 'beforeUploadReject') {
    if (file.statusText) {
        _this.$Message.error( file.statusText);
    }
  }    
  state.fileList2 = [...fileList2];
}
const handleError = (error,file) => {
  state.fileList2 =[];
  _this.$Message.error( file.message ||'上传出错');
  isUploading.value.count--;
}
const handSuccess2 = (response,file) => {
  file.response=response
  state.fileList2 =[file]
  isUploading.value.count--;
}

const removeFile2 = (info) =>{
  state.fileList2 = [];
}
const handleDrop2 = (e) => {
  console.log('handleDrop2 called', e);
}
const removeFile = (info) =>{
  var index =   state.fileList.findIndex(item=>item.fileId ===(info.fileId||info.response.fileId))
  if(index!==-1){
    state.fileList.splice(index,0)
  }
}
const handleDrop = (e) => {
  console.log('handleDrop called', e);
}

const contractSituationChangeEvent = (value)=>{
  if(value === 'Signed'){
    _this.voinfo.setItemVisible('contractNo',true)
    _this.voinfo.setItemRequired('contractNo',true)
    _this.voinfo.setValueReadonly('contractNo',true)
    _this.voinfo.setItemVisible('projNo',false)
    _this.voinfo.setItemRequired('projNo',false)
    _this.voinfo.setValueReadonly('projNo',false)
    _this.voinfo.setValueReadonly('lessorId',true)
    _this.voinfo.setValueReadonly('lessorName',true)
    _this.voinfo.setValueReadonly('bizType',true)
    _this.voinfo.setItemVisible('leasedType',false)
    _this.voinfo.setItemRequired('leasedType',false)
    _this.voinfo.setItemVisible('leaseTerm',false)
    _this.voinfo.setItemRequired('leaseTerm',false)
    _this.voinfo.setItemVisible('supplierId',false)
    _this.voinfo.setItemRequired('supplierId',false)
    _this.voinfo.setItemDict('registeredType', ()=>{
      return _this.dictItems.filter(item => ['Initial', 'Change'].contains(item.code));
    });
    
    _this.voinfo.setValueReadonly('registeredType',false)
    if (props.modifyFlag !== true) {
      _this.voinfo.setValue('contractNo','')
      _this.voinfo.setValue('projNo','')
      _this.voinfo.setValue('custName','')
      _this.voinfo.setValue('lessorId','')
      _this.voinfo.setValue('bizType','')
      _this.voinfo.setValue('leasedType','')
      _this.voinfo.setValue('leaseTerm','')
    }
    
    _this.voinfo.setItemSuffix('custName', () => { return ( null ) })
    if (props.submittedMethod !== 'System') {
      _this.voinfo.setItemSuffix('contractNo', () => {
      return (
          <DataTablePicker
              dataFormId="zd-ContractPicker"
              contextPath="mid"
              params={{contractStatus:'Sign'}}
              pageSize={5}
              title={'选择合同'}
              onOk={(e, row) => {
                row && _this.voinfo.setData({
                  projId: row.projId,
                  contractId: row.contractId,
                  contractNo: row.contractNo,
                  custId: row.custId,
                  custName: row.custName,
                  lessorId: row.lessorId,
                  lessorName: row.lessorName,
                  bizType: row.bizType
                });

                _this.$rest.get('/zd/existInitZd/' + row.contractId + "/Lease" + "/null/null", undefined,'mid').then(res => {
                  if (res === '1') {
                    _this.voinfo.setItemDict('registeredType', ()=>{
                      return _this.dictItems.filter(item => ['Change'].contains(item.code));
                    });
                    _this.voinfo.setValue('registeredType', 'Change');
                  } else {
                    _this.voinfo.setItemDict('registeredType', ()=>{
                      return _this.dictItems.filter(item => ['Initial'].contains(item.code));
                    });
                    _this.voinfo.setValue('registeredType', 'Initial');
                  }
                }).catch(error => {})
              }}
          />
      );
    });
    }
    
  } else if(value === 'Issued') {
    _this.voinfo.setItemDict('registeredType', ()=>{
      return _this.dictItems
    });
    _this.voinfo.setItemVisible('contractNo',true)
    _this.voinfo.setItemRequired('contractNo',true)
    _this.voinfo.setValueReadonly('contractNo',true)
    _this.voinfo.setItemVisible('projNo',false)
    _this.voinfo.setItemRequired('projNo',false)
    _this.voinfo.setValueReadonly('projNo',false)
    _this.voinfo.setValueReadonly('lessorId',true)
    _this.voinfo.setValueReadonly('lessorName',true)
    _this.voinfo.setValueReadonly('bizType',true)
    _this.voinfo.setItemVisible('leasedType',false)
    _this.voinfo.setItemRequired('leasedType',false)
    _this.voinfo.setItemVisible('leaseTerm',false)
    _this.voinfo.setItemRequired('leaseTerm',false)
    _this.voinfo.setItemVisible('supplierId',false)
    _this.voinfo.setItemRequired('supplierId',false)
    _this.voinfo.setValueReadonly('registeredType',true)
    _this.voinfo.setValue('registeredType','Initial')
    if (props.modifyFlag !== true) {
      _this.voinfo.setValue('contractNo','')
      _this.voinfo.setValue('projNo','')
      _this.voinfo.setValue('custName','')
      _this.voinfo.setValue('lessorId','')
      _this.voinfo.setValue('bizType','')
      _this.voinfo.setValue('leasedType','')
      _this.voinfo.setValue('leaseTerm','12')
    }
    
    _this.voinfo.setItemSuffix('custName', () => { return ( null ) })
    if (props.submittedMethod !== 'System') {
      _this.voinfo.setItemSuffix('contractNo', () => {
      return (
          <DataTablePicker
              dataFormId="zd-ContractPicker"
              contextPath="mid"
              params={{contractStatus:'IssuePending,PreSign,SignFail'}}
              pageSize={5}
              title={'选择合同'}
              onOk={(e, row) => {
                row && _this.voinfo.setData({
                  projId: row.projId,
                  projNo: row.projNo,
                  contractId: row.contractId,
                  contractNo: row.contractNo,
                  custId: row.custId,
                  custName: row.custName,
                  lessorId: row.lessorId,
                  lessorName: row.lessorName,
                  supplierId: row.supplierId,
                  supplierName: row.supplierName,
                  bizType: row.bizType
                });
              }}
          />
      );
    });
    }
    
  } else if(value === 'Authorized') {
    _this.voinfo.setItemDict('registeredType', ()=>{
      return _this.dictItems
    });
    _this.voinfo.setItemVisible('contractNo',false)
    _this.voinfo.setItemRequired('contractNo',false)
    _this.voinfo.setValueReadonly('contractNo',false)
    _this.voinfo.setItemVisible('projNo',true)
    _this.voinfo.setItemRequired('projNo',true)
    _this.voinfo.setValueReadonly('projNo',true)
    _this.voinfo.setValueReadonly('lessorId',true)
    _this.voinfo.setValueReadonly('lessorName',true)
    _this.voinfo.setValueReadonly('bizType',true)
    _this.voinfo.setItemVisible('leasedType',false)
    _this.voinfo.setItemRequired('leasedType',false)
    _this.voinfo.setItemVisible('leaseTerm',false)
    _this.voinfo.setItemRequired('leaseTerm',false)
    _this.voinfo.setItemVisible('supplierId',true)
    _this.voinfo.setItemRequired('supplierId',true)
    _this.voinfo.setValue('registeredType','Initial')
    _this.voinfo.setValueReadonly('registeredType',true)
    if (props.modifyFlag !== true) {
      _this.voinfo.setValue('contractNo','')
      _this.voinfo.setValue('projNo','')
      _this.voinfo.setValue('custName','')
      _this.voinfo.setValue('lessorId','')
      _this.voinfo.setValue('bizType','')
      _this.voinfo.setValue('leasedType','')
      _this.voinfo.setValue('leaseTerm','12')
    }
    
    _this.voinfo.setItemSuffix('custName', () => { return ( null ) })
    _this.voinfo.setItemSuffix('projNo', () => {
      return (
          <DataTablePicker
              dataFormId="zd-ProjectPicker"
              contextPath="mid"
              pageSize={5}
              title={'选择项目'}
              onOk={(e, row) => {
                if(row){
                  _this.$rest.get(`/zd/getSupplierList`,{projId:row.projId},undefined,"mid")
                  .then(res => {
                    _this.voinfo.setItemDict('supplierId',
                    ()=>res.map(item=>{
                        return {code:item.custId,name:item.custName}
                      })
                    )
                    _this.voinfo.setData({
                    projId: row.projId,
                    projNo: row.projNo,
                    custId: row.custId,
                    custName: row.custName,
                    lessorId: row.lessorId,
                    lessorName: row.lessorName,
                    bizType: row.bizType
                  });
                  })
                  .catch(error => {
                      // 处理异常
                  }) 
                }
              }}
          />
      );
    });
  } else if(value === 'Unauthorized') {
    _this.voinfo.setItemDict('registeredType', ()=>{
      return _this.dictItems
    });
    _this.voinfo.setItemVisible('contractNo',false)
    _this.voinfo.setItemRequired('contractNo',false)
    _this.voinfo.setValueReadonly('contractNo',false)
    _this.voinfo.setItemVisible('projNo',false)
    _this.voinfo.setItemRequired('projNo',false)
    _this.voinfo.setValueReadonly('projNo',false)
    _this.voinfo.setValueReadonly('lessorId',false)
    _this.voinfo.setValueReadonly('lessorName',false)
    _this.voinfo.setValueReadonly('bizType',false)
    _this.voinfo.setItemVisible('leasedType',true)
    _this.voinfo.setItemRequired('leasedType',true)
    _this.voinfo.setItemVisible('leaseTerm',true)
    _this.voinfo.setItemRequired('leaseTerm',true)
    _this.voinfo.setItemVisible('supplierId',false)
    _this.voinfo.setItemRequired('supplierId',false)
    _this.voinfo.setValue('registeredType','Initial')
    _this.voinfo.setValueReadonly('registeredType',true)
    if (props.modifyFlag !== true) {
      _this.voinfo.setValue('contractNo','')
      _this.voinfo.setValue('projNo','')
      _this.voinfo.setValue('custName','')
      _this.voinfo.setValue('lessorId','')
      _this.voinfo.setValue('bizType','')
      _this.voinfo.setValue('leasedType','')
      _this.voinfo.setValue('leaseTerm','12')
    }
    
    _this.voinfo.setItemSuffix('custName', () => {
      return (
          <DataTablePicker
              dataFormId="zd-CustPicker"
              contextPath="mid"
              pageSize={5}
              title={'选择客户'}
              onOk={(e, row) => {
                row && _this.voinfo.setData({
                  custId: row.custId,
                  custName: row.custName
                });
              }}
          />
      );
    })
  }

  if (props.submittedMethod === 'System') {
    _this.voinfo.setValueReadonly('projNo',true)
    _this.voinfo.setValueReadonly('lessorId',true)
    _this.voinfo.setValueReadonly('lessorName',true)
    _this.voinfo.setValueReadonly('bizType',true)
    _this.voinfo.setValueReadonly('contractNo',true)
    _this.voinfo.setValueReadonly('registeredType',true)
    _this.voinfo.setValueReadonly('contractSituation',true)
  }
}

const saveZdBaseInfo = (cb) => {
  if(isUploading.value.count > 0) return;
  _this.voinfo.setValue('fileList',state.fileList?.map(i=>{return JSON.stringify({fileName:i.name||i?.response?.data?.fileName,fileId:i.fileId||i?.response?.data?.fileId})}));
  _this.voinfo.setValue('componentsFileList',state.fileList2?.map(i=>{return JSON.stringify({fileName:i.name||i.response.data.fileName,fileId:i.fileId||i.response.data.fileId})}));
  if(_this.voinfo.getValue('contractSituation')==='Authorized'&&_this.voinfo.getValue('supplierId')){
    let supplierIdDict = _this.voinfo.getDictItem('supplierId',_this.voinfo.getValue('supplierId'))

    nextTick(()=>{
    return _this.voinfo.saveData((err, value) => {
      cb && cb(err, value);
    },{supplierName:supplierIdDict.name});
  })
  }
 else if(_this.voinfo.getValue('contractSituation')==='Unauthorized'&&_this.voinfo.getValue('lessorId')){
    let lessorIdDict = _this.voinfo.getDictItem('lessorId',_this.voinfo.getValue('lessorId'))
    nextTick(()=>{
    return _this.voinfo.saveData((err, value) => {
      cb && cb(err, value);
    },{lessorName:lessorIdDict.name});
  })
  }else{
    nextTick(()=>{
    return _this.voinfo.saveData((err, value) => {
      cb && cb(err, value);
    });
  })
  }
    
  
}

const checkPushResult = (value) =>{
  let zdBaseId = value.zdBaseId;
  return _this.voinfo.invoke('checkPushResult',{
    zdBaseId:zdBaseId
  })
}


const downloadFiles = () => {
  let value = _this.voinfo.getValue('bizRegisteredType');
  if (value && value === 'Pledge'){
    _this.$rest.download('/zdRecord/downloadPledgeTemplate', 'get', {}, undefined, 'default', 'config')
  }else {
    _this.$rest.download('/zdRecord/downloadTemplate', 'get', {}, undefined, 'default', 'config')
  }
}

const render = () => {
  return <div class={'zd-ZdBaseManualInfo'}>
   <Spin tip={'上传中...'} spinning={isUploading.value.count > 0}>
    <DetailInfo
        dataFormId="zd-ZdBaseManualInfo"
        dataReady={dataReady}
        contextPath="mid"
        params={{
          zdBaseId: props.zdBaseId
        }}
        saveMessageEnable={false}
    /></Spin>
  </div>;
}

defineExpose({
  saveZdBaseInfo,
  downloadFiles,
  checkPushResult,
  isUploading
})

</script>
<style lang='less' scoped>
.zd-ZdBaseManualInfo{
  .ant-upload-list-item-name{
    max-width: 400px;
  }
}
:deep(.ant-upload-drag){
  width: calc(50% - 76px) !important;
}

:deep(.ant-upload-btn){
  
    min-width: 300px !important;
  
}
:deep(.ant-upload-wrapper){
  display: flex;

  width: 100%;

   .ant-upload-list{
    width: calc(50% + 65px) !important;
   }
}

:deep(.pnlFileListBox){
  width: 100% !important;
  display: flex;
  justify-content: flex-start;

  .pnlFileList{
    margin-left: 12px !important;
 
    .ant-space{
      width: 100% !important;
      max-width: 100% !important;
      .ant-space-item:first-child{
        max-width: calc(100% - 50px) !important;
      }
      .ant-space-item:last-child{
        max-width: 50px !important;
      }
          
    }
    
  }
}

</style>
