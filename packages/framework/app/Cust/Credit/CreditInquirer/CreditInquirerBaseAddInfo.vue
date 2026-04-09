<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Download, Upload } from '@amix/components';
import { nextTick, reactive, useAttrs } from 'vue';
import CreditInquirerDetail from '../CreditInquirer/CreditInquirerDetailAddInfo.vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  creditInquirerApplyId:{
    type: String
  },
  creditContractId:{
    type: String
  },
  showFlag:{
    type: String
  },
})

const attrs = useAttrs()
const state = reactive({
  creditInquirerId:'',
  creditAuthorizationUrl:'',
  selectedRows:undefined
})
const creditInquirerApplyId= attrs.param.creditInquirerApplyId
const creditContractId=attrs.param.creditContractId
const showFlag=attrs.param.readOnly ? "1" : attrs.param.showFlag
const taskDefKey=attrs.param.workflowTask.taskDefKey
const roleType=attrs.param.roleType
const taskDefKeyOriginal = attrs.param.taskDefKey


const formReadyInfo = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("creditInquirerApplyId",creditInquirerApplyId)
  //业务支持岗不是自动发起的数据 展示项目经理可选框

  if(taskDefKey ==='manager_01'){
    _this.voInfo.setItemVisible('managerName', true);
    _this.voInfo.setItemRequired('managerName', true);
    if(!attrs.param.autoCommit){
      voInfo.setItemSuffix('managerName', (value, item) => {
        return appendManageInput();
      });
    }
  }else if(taskDefKeyOriginal==='manager_01'){
    _this.voInfo.setItemVisible('managerName', true);
    //_this.voInfo.setItemRequired('managerName', true);
  }
   
  if("manager_01"===taskDefKey||"manager_11"===taskDefKey||"manager_21"===taskDefKey){
  _this.voInfo.setValueReadonly('applyReason', false);
  }else{
    _this.voInfo.setValueReadonly('applyReason', true);

  }
};

// 如果业务经理只有1个，则直接设置，否则需要用户选择
const getSignerList = () => {
  if (_this.voInfo.getData().managerId!=null) {
    return;
  }
  let url=`/dataform/data/list/customer-CreditManagerList/1=1/1=1/0-10`
  _this.$rest.post(url,{},null,'config')
      .then(res => {
        if (res.body.totalRowCount == 1) {
          _this.voInfo.setData({
            managerId: res.body.dataList[0].id,
            managerName: res.body.dataList[0].name
          });
        }
      })
      .catch(error => {
        console.log('error',error);
          // 处理异常
      })
}



const formReadyList = (voList) => {
  _this.voList = voList
  if (showFlag!=='1') {

    if("manager_01"===taskDefKey||"manager_11"===taskDefKey||"manager_21"===taskDefKey){
       _this.voList.addButton([
        {
          type: 'primary',
          icon: 'Icon-Btn-Add-2',
          name: '新增',
          onClick: () => openCreditInquirerAddInfo()
        },{
          type: 'primary',
          name: '修改',
          onClick: () => creditInquirerUpdateInfo()
        },{
          type: 'primary',
          name: '删除',
          onClick: () => deleteSelectedRows()
        }
        
      ]);
      if("manager_21"===taskDefKey){
      uploadAuthFile()
      }
        _this.voList.addButton([
      {
        name: '下载授权文件',
        type: 'primary',
        key: 'downLoadFiles', 
        onClick: downLoadFiles
      }
    ])
    }
    if("manager_02"===taskDefKey||"manager_03"===taskDefKey||"manager_04"===taskDefKey||"manager_22"===taskDefKey||"manager_24"===taskDefKey){
    _this.voList.addButton([ {
      // 省区经理 项目经理导师 区域总监 资产管理总监 征信审核岗 只有下载
      name: '下载授权文件',
      type: 'primary',
      key: 'downLoadFiles', 
      onClick: downLoadFiles
    },
    ])
  }
  if("manager_23"===taskDefKey){
    _this.voList.addButton([ 
      { type: 'primary',
      name: '修改',
      onClick: () => creditInquirerUpdateInfo()
      },  
      {
       
      name: '下载授权文件',
      type: 'primary',
      key: 'downLoadFiles', 
      onClick: downLoadFiles
    }
    ])
  }
  // if("manager_24"===taskDefKey){
  //   _this.voList.addButton([ 
  //     { type: 'primary',
  //     name: '修改',
  //     onClick: () => creditInquirerUpdateInfo()
  //     },  
     
  //   ])
  // }
  if("manager_25"===taskDefKey){
    //回传岗
    _this.voList.addButton([
    { type: 'primary',
      name: '修改',
      onClick: () => creditInquirerUpdateInfo()
      },  
      {
        name: '推送查询',
        type: 'primary',
        
        onClick: rePush
      },
      {
        name: '获取报告',
        type: 'primary',
         
        onClick: receiveReport
      },  
      {
        name: '下载授权文件',
        type: 'primary',
        key: 'downLoadFiles', 
        onClick: downLoadFiles
      }])
     

  }
 
    }else{
      _this.voList.addButton([ 
          // { type: 'primary',
          // name: '修改',
          // onClick: () => creditInquirerUpdateInfo()
          // },  
          {
            name: '下载授权文件',
            type: 'primary',
            key: 'downLoadFiles', 
            onClick: downLoadFiles
          },
        ])
  
  


}
if("manager_23"===taskDefKey||"manager_24"===taskDefKey||"manager_25"===taskDefKey){
    //展示列表字段
    _this.voList.setColumnVisible('legalName', true);
    _this.voList.setColumnVisible('verifyResult', true);
  }
  

_this.voList.setColumnTemplate('creditAuthorizationName', (text, record, i) => {
    return <a onClick={() => showFile(record)}>{text}</a>;
  });
  _this.voList.setColumnTemplate('creditReportName', (text, record, i) => {
    return <a onClick={() => showReportFile(record)} >{text}</a>;
  });
};


  
const dataReadyInfo = (voInfo) => {
  _this.voInfo = voInfo;
 // 初始化项目经理
 getSignerList();
}
const dataReadyList = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('verifyResult', (text, record, index) => {
    if (record.verifyResult === 'fail') {
      return <span style={{ color: 'red' }}>{text}</span>
    }
    return text;
  })

};
const deleteSelectedRows = () => {
  const selectedRow = _this.voList.getSelectedRow();
  if(!selectedRow){
    _this.$Message.warn("请选择一条数据！");
    return;
  }
   const rows = _this.voList.getSelectedRows();
  if (rows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  _this.$Modal.confirm({
    title: '删除确认',
    content: '请确认是否删除该记录？',
    onOk: () => {
      _this.voList.deleteRow(selectedRow);
      _this.voList.refresh();
    }
  });
}
const rePush=()=>{
  const data=_this.voList.getData()
  //重新推送征信中台
  _this.voList.invoke('rePush',{data:data}).then(() => {
        _this.$Message.success("推送征信平台成功")
        _this.voList.refresh()
        }).catch(e=>{
          _this.voList.refresh()
          _this.$Message.error(e.message)
        })
}
const receiveReport=()=>{
  //获取报告
  const data=_this.voList.getData()
  _this.voList.invoke('receiveReport',{data:data}).then(() => {
    _this.$Message.success("获取报告成功")
    _this.voList.refresh()
    }).catch(e=>{
      _this.voList.refresh()

     _this.$Message.error(e.message)
  })

}

const didMount = ({setOpenFileDialogOnClick}) =>{
  _this.setOpenFileDialogOnClick = setOpenFileDialogOnClick ;
}
const clickUpload= () =>{
    if(!_this.voList.getSelectedRow()) {
    _this.$Message.warn('请选择一条数据！')
    return false;
  }
  
}
const uploadAuthFile=()=>{
  _this.voList.addTemplate([
    <Upload
        showProgress={false}
        action={()=>`/file/opr/uploadFile/${state.creditInquirerId}/cust/null`}
        onChange={uploadFile}
        name='上传授权文件'
        onClick ={clickUpload}
        didMount={didMount}
        openFileDialogOnClick={false}
        contextPath={'config'}
        customDocumentSuffix={['.pdf','.doc', '.docx']}

    /> 
    ]
    );

}
const downLoadFiles = () => {
  let selectedRow = _this.voList.getSelectedRow();
  const procId = attrs.param.procId
  const data = selectedRow ? [selectedRow] : _this.voList.getData();
  if(!data||data.length===0){
    _this.$Message.warn('数据为空不能下载')
    return
  }
  const fileIds = selectedRow ? [data[0].creditAuthorizationUrl].filter(e=>!!e) : data.map((row) => row.creditAuthorizationUrl).filter(e=>!!e)
  if(!fileIds||fileIds.length===0){
    _this.$Message.warn('文件为空不能下载')
    return
  }
  _this.voList.invoke('getFileName', {data: data, procId: procId}).then((res) => {
    const params = {
      fileIds,
      downloadName: res.downloadName,
      fileNames: res.fileNames
    }
      _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post', params, {}, 'default', 'config');
  })

}

const appendManageInput = () => {
  return <DataTablePicker
      dataFormId="customer-CreditManagerList"
      pageSize={10}
      title='请选择项目经理'
      onOk={(e, row) => {
        row && _this.voInfo.setData({
          managerId: row.id,
          managerName: row.name
        });
      }}
      contextPath={'config'}
  />
}
const uploadFile = (fileStatus,file,record) => {
  
  
  if (fileStatus === 'done') {
    const selectedRow = _this.voList.getSelectedRow();
    selectedRow.creditAuthorizationName=file.name
    selectedRow.creditAuthorizationUrl=file.response.data
    console.log(selectedRow);
    //上传后更新文件信息再保存一下
    _this.voList.saveData([selectedRow]).then(()=>{
      _this.voList.refresh();
      _this.setOpenFileDialogOnClick(false)
    });
  } else if (fileStatus === 'uploading') {
    console.log('uploading')

  } else {
    _this.$Message.info(langData.base.appframe.configuration.uploadFailed)

  }
 
}
 //阅览展示
const showFile = (record) => {
  _this.$previewDocument({fileId:record.creditAuthorizationUrl,fileName:record.creditAuthorizationName})
  
  // const fileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.creditAuthorizationUrl}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.name}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: fileUrl
  // });
}

const showReportFile = (record) => {
  _this.voList.invoke('openReportFile', { data: record }).then((url) => {
    if(url){
      let userCode = _this.$cache.getUser().id;
      if (userCode) {
        url = url.replace('=userName', '=' + userCode);
      }
      _this.$flexTabs.open('文件预览','Cust/PreviewCreditReport/index',{
      pdfUrl:url,     
      showBtn:0
      })
    }else{
      _this.$previewDocument({fileId:record.creditReportFileId,fileName:record.creditReportName})
    }

  }).catch(e => {
    _this.$Message.error(e.message)
  })
}
const openCreditInquirerAddInfo=() =>{
  const infoData=_this.voInfo.getData();
  console.log(infoData);
  _this.$openModal(<CreditInquirerDetail applyId={infoData.creditInquirerApplyId} taskDefKey={taskDefKey} roleType={roleType} flag="1"/>, {
      defaultButton: true,
      width: '70%',
      title: '征信查询',
      onOk: (modal, compnent, btn) => {
        
            //确定后点击
          compnent.save(infoData).then(res=>{
              modal.close();
              _this.voInfo.refresh();
              _this.voList.refresh();
        
          }).catch(e=>{
            if (e.message.indexOf('必输') > -1 ){
              _this.$Message.error('信息录入不完整或录入有误，请检查。');
            }
            btn.setDisabled(false);

          })
       
      
      }
    });
}

const creditInquirerUpdateInfo=()=>{
  const selectedRow = _this.voList.getSelectedRow();
  if(!selectedRow){
    _this.$Message.warn("请选择一条数据！");
    return;
  }
   const rows = _this.voList.getSelectedRows();
  if (rows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  const infoData=_this.voInfo.getData();
  _this.$openModal(<CreditInquirerDetail creditInquirerObject={selectedRow} taskDefKey={taskDefKey} roleType={roleType} />, {
      defaultButton: true,
      width: '70%',
      title: '征信查询修改',
      onOk: (modal, compnent, btn) => {
         //校验

         //确定后点击
         compnent.save(infoData).then(res=>{
              modal.close();
              _this.voInfo.refresh();
              _this.voList.refresh();
        
          }).catch(e=>{
            btn.setDisabled(false);

          })
      }
    });
  
}


const onSelectRow = (key,rows) => {
  state.creditInquirerId = rows?.[0]?.creditInquirerId;
  state.creditAuthorizationUrl = rows?.[0]?.creditAuthorizationUrl
  if(rows.length>0){
    _this.setOpenFileDialogOnClick(true)
  }else{
    _this.setOpenFileDialogOnClick(false)

  }
}
const getRow = () =>{
  return _this.voList.getData();
}
const refreshData=()=>{
  _this.voInfo.refresh();
  return _this.voList.refresh();

}
const save = () =>{
  return _this.voInfo.saveData(null, {
    taskDefKey: taskDefKey,
  })
}
const render = () => {
  return (
    <div>
       <DetailInfo
          dataFormId="customer-CreditInquirerBaseAddInfo"
          params={{
            creditInquirerApplyId: creditInquirerApplyId
          }} 
          formReady={formReadyInfo}
          dataReady={dataReadyInfo}
          contextPath={'cust'}
          reading={showFlag==='1'}
          saveMessageEnable={false}

       />
      <DataTable
          dataFormId="customer-CreditInquirerBaseAddList"
          params={{
            applyId: creditInquirerApplyId,
            creditContractId: creditContractId
          }}
          majorKey={'creditInquirerId'}
          onSelectRow={onSelectRow}
          formReady={formReadyList}
          dataReady={dataReadyList}
          contextPath={'cust'}
          reading={props.showFlag==='1'}
          pageSize={20}
      />
     
     
      
    </div>
     
  )
}
defineExpose({
  save,getRow,refreshData
})
</script>

<style lang="less">
</style>
