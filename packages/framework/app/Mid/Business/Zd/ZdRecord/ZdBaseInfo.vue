<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button} from '@amix/components';
import { Upload } from 'ant-design-vue';
import { markRaw, nextTick, reactive } from 'vue';

const props = defineProps({
  zdBaseId: String,
  submittedMethod: String,
  registeredType: String
})
const _this = getCurrentInstance().proxy;
const state = reactive({
  fileList:[]
})
const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  var contractSituation = _this.voinfo.getValue('contractSituation')
  state.fileList = _this.voinfo.getValue('fileList')?.map(item=>{return {name:item.fileName,status:'done',...item}})
  _this.voinfo.setItemOnChange('contractSituation',(value)=>{
    contractSituationChangeEvent(value)
  })

  if(props.submittedMethod === 'Manual' && props.registeredType !== 'Cancel'){
    _this.voinfo.setItemVisible('contractSituation',true)
    _this.voinfo.setItemRequired('contractSituation',true)
    contractSituationChangeEvent(_this.voinfo.getValue('contractSituation'))
    _this.voinfo.setItemSuffix('contractNo', () => {
      let contractStatus='';

      if(contractSituation==='Issued'){
        contractStatus='presign,signFail'
      }
      if(contractSituation==='Signed'){
        contractStatus='sign'

      }
      return (
          <DataTablePicker
              dataFormId="zd-ContractPicker"
              params={{contractStatus:contractStatus}}
              pageSize={5}
              contextPath="mid"
              title={'选择合同'}
              onOk={(e, row) => {
                row && _this.voinfo.setData({
                  projectApplyId: row.projectApplyId,
                  contractApplyId: row.contractApplyId,
                  contractNo: row.contractNo,
                  custId: row.custId,
                  custName: row.custName,
                  lessorId: row.lessorId,
                  lessorName: row.lessorName,
                  bizType: row.bizType
                });
              }}
          />
      );
    });
  }

  _this.voinfo.setItemSuffix('projNo', () => {
    return (
        <DataTablePicker
            dataFormId="zd-ProjectPicker"
            pageSize={5}
            contextPath="mid"
            title={'选择项目'}
            onOk={(e, row) => {
              row && _this.voinfo.setData({
                projectApplyId: row.projectApplyId,
                projNo: row.projNo,
                custId: row.custId,
                custName: row.custName,
                lessorId: row.lessorId,
                lessorName: row.lessorName,
                bizType: row.bizType
              });
            }}
        />
    );
  });


  if(contractSituation==='Unauthorized'){
    _this.voinfo.setItemSuffix('custName', () => {
    return (
        <DataTablePicker
            dataFormId="zd-CustPicker"
            pageSize={5}
            contextPath="mid"
            title={'选择客户'}
            onOk={(e, row) => {
              row && _this.voinfo.setData({
                custId: row.custId,
                custName: row.custName
              });
            }}
        />
    );
  });
  }
  

  _this.voinfo.setItemTemplate('contractSituation',()=>{
    return (<Select showDefault={false}/>)
  })
  _this.voinfo.setItemTemplate('fileList',(text,record)=>{
    return (<div>
      <div style={{fontSize:'12px',color:'rgba(0,0,0.0.45)'}}>仅支持pdf（单一）、jpg（可多个）格式，总大小不得超过20M</div>
      <Upload fileList={state.fileList} showFileList={true} accept={"image/*,.pdf"} action={"/config/file/opr/uploadFile/simple"} onChange={uploadFile} download ={downloadfile} remove={removeFile} showUploadList={{showRemoveIcon:true,showDownloadIcon:true}} multiple={true}><Button>选择文件</Button></Upload>
    </div>)
  })
}
const downloadfile =(file)=>{
  console.log(file);
}
const uploadFile = ({file,fileList}) =>{
    state.fileList = fileList
}
const removeFile = (info) =>{
  var index = state.fileList.findIndex(item=>item.fileId ===(info.fileId||info.response.fileId))
  if(index!==-1){
    state.fileList.splice(index,1)
  }
}
const contractSituationChangeEvent = (value)=>{
  if(value === 'Signed'){
    _this.voinfo.setItemVisible('contractNo',true)
    _this.voinfo.setItemRequired('contractNo',true)
    _this.voinfo.setValueReadonly('contractNo',true)
    _this.voinfo.setItemVisible('projNo',false)
    _this.voinfo.setItemRequired('projNo',false)
    _this.voinfo.setValueReadonly('projNo',false)
    _this.voinfo.setValueReadonly('lessorName',true)
    _this.voinfo.setValueReadonly('bizType',true)
    _this.voinfo.setItemVisible('leasedType',false)
    _this.voinfo.setItemRequired('leasedType',false)
    _this.voinfo.setItemVisible('leaseTerm',false)
    _this.voinfo.setItemRequired('leaseTerm',false)
    _this.voinfo.setValue('registeredType','Change')
    emptyField()
    _this.voinfo.setItemSuffix('custName', () => { return ( null ) })
  } else if(value === 'Issued') {
    _this.voinfo.setItemVisible('contractNo',true)
    _this.voinfo.setItemRequired('contractNo',true)
    _this.voinfo.setValueReadonly('contractNo',true)
    _this.voinfo.setItemVisible('projNo',false)
    _this.voinfo.setItemRequired('projNo',false)
    _this.voinfo.setValueReadonly('projNo',false)
    _this.voinfo.setValueReadonly('lessorName',true)
    _this.voinfo.setValueReadonly('bizType',true)
    _this.voinfo.setItemVisible('leasedType',false)
    _this.voinfo.setItemRequired('leasedType',false)
    _this.voinfo.setItemVisible('leaseTerm',false)
    _this.voinfo.setItemRequired('leaseTerm',false)
    _this.voinfo.setValue('registeredType','Initial')
    emptyField()
    _this.voinfo.setItemSuffix('custName', () => { return ( null ) })
  } else if(value === 'Authorized') {
    _this.voinfo.setItemVisible('contractNo',false)
    _this.voinfo.setItemRequired('contractNo',false)
    _this.voinfo.setValueReadonly('contractNo',false)
    _this.voinfo.setItemVisible('projNo',true)
    _this.voinfo.setItemRequired('projNo',true)
    _this.voinfo.setValueReadonly('projNo',true)
    _this.voinfo.setValueReadonly('lessorName',true)
    _this.voinfo.setValueReadonly('bizType',true)
    _this.voinfo.setItemVisible('leasedType',false)
    _this.voinfo.setItemRequired('leasedType',false)
    _this.voinfo.setItemVisible('leaseTerm',false)
    _this.voinfo.setItemRequired('leaseTerm',false)
    _this.voinfo.setValue('registeredType','Initial')
    emptyField()
    _this.voinfo.setItemSuffix('custName', () => { return ( null ) })
  } else if(value === 'Unauthorized') {
    _this.voinfo.setItemVisible('contractNo',false)
    _this.voinfo.setItemRequired('contractNo',false)
    _this.voinfo.setValueReadonly('contractNo',false)
    _this.voinfo.setItemVisible('projNo',false)
    _this.voinfo.setItemRequired('projNo',false)
    _this.voinfo.setValueReadonly('projNo',false)
    _this.voinfo.setValueReadonly('lessorName',false)
    _this.voinfo.setValueReadonly('bizType',false)
    _this.voinfo.setItemVisible('leasedType',true)
    _this.voinfo.setItemRequired('leasedType',true)
    _this.voinfo.setItemVisible('leaseTerm',true)
    _this.voinfo.setItemRequired('leaseTerm',true)
    _this.voinfo.setValue('registeredType','Initial')
    emptyField()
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
}

const changeField = (value,boolean)=>{
  _this.voinfo.setItemVisible(value,boolean)
  _this.voinfo.setItemRequired(value,boolean)
  _this.voinfo.setValueReadonly(value,boolean)
}

const emptyField = ()=>{
  _this.voinfo.setValue('contractNo','')
  _this.voinfo.setValue('projNo','')
  _this.voinfo.setValue('custName','')
  _this.voinfo.setValue('lessorName','')
  _this.voinfo.setValue('bizType','')
  _this.voinfo.setValue('leasedType','')
  _this.voinfo.setValue('leaseTerm','12')
}

const saveZdBaseInfo = (cb) => {
  _this.voinfo.setValue('fileList',state.fileList?.map(i=>{return JSON.stringify({fileName:i.name||i.response.fileName,fileId:i.fileId||i.response.fileId})}))
  nextTick(()=>{
    return _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  });
  })
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="zd-ZdBaseInfo"
        dataReady={dataReady}
        contextPath="mid"
        params={{
          zdBaseId: props.zdBaseId
        }}
    />
  </div>;
}

defineExpose({
  saveZdBaseInfo
})

</script>
<style lang='less'>

</style>
