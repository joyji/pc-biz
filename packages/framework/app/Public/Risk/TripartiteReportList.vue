<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import {cache} from '@amix/tools'
  
  import CommonAddRiskDetail from "./CommonAddRiskDetail.vue";
import { Upload ,Message} from "@amix/components";
import TriUploadInfo from "./TriUploadInfo.vue";
import {onUnmounted} from "vue";
  let _this  = getCurrentInstance().proxy;
  let insThis = {};
  const props = defineProps({
    procId: {
        type: String
      }, 
    objectId: {
        type: String
      }, 
    objectType: {
        type: String
      },  
    readOnly: {
      type: Boolean,
      default: true
    },
    param:{
      type: Object
    },
    getNumber : {
     type: Function
    },
    getSubRegionComponent:Function
  });

const state = reactive({
  isFlag: false,
  taskDefKey: props.param.workflowTask.taskDefKey
})

onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

// 设置不可选的日期
const disabledDate = (current) => {
  const start = new Date().getTime() - 24 * 60 * 60 * 1000;
  const end = new Date('2099-12-12').getTime();
  const datastamp = current.toDate();
  if (datastamp > start && datastamp <= end) return false
  return true
}
 

  const formReady = (voList) => {
    insThis.voList = voList;
    const roles = _this.$cache.getUser().roles;
    if (roles) {
      roles.forEach(function(item, index, array) {
        if (item.code === 'R0403' || item.code === 'R0405' || item.code === 'R0406') {
          state.isFlag = true
        }
      })
    }
    insThis.voList.addButton([
      {
        name: "新增",
        type: "primary",
        onClick: add,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      },{
        name: "修改",
        type: "primary",
        onClick: update,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "删除",
        type: "primary",
        selectBind: true,
        onClick: del,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      },
      {
        name: "一键查询",
        type: "primary",
        selectBind: true,
        onClick: oneclickquery,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "百行查询",
        type: "primary",
        selectBind: true,
        onClick: queryForBH,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "百融查询",
        type: "primary",
        selectBind: true,
        onClick: queryForBR,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "法研院查询",
        type: "primary",
        selectBind: true,
        onClick: queryForFYY,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "获取三方授权书",
        type: "primary",
        selectBind: true,
        onClick: queryForSF,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "批量下载",
        type: "primary",
        onClick: batchDownload
      }
    ]);

    insThis.voList.setColumnTemplate('filenameBr',(text, record, index) => {
      return (
          <div style={{display:'flex'}}>
            <a onClick={()=>{downFile(record)}}>{record.filenameBr}</a> </div>
      )
    })

    insThis.voList.setColumnTemplate('bhFileDown',(text, record, index) => {
    return (
        <div style={{display:'flex'}}>
          <a onClick={()=>{downFileZip(record)}}>{record.bhFileDown}</a> </div>
      )
   })
    
  insThis.voList.setColumnTemplate('lawFileName',(text, record, index) => {
    return (
        <div style={{display:'flex'}}>
          <a onClick={()=>{downLoadFile(record)}}>{record.lawFileName}</a> </div>
      )
  })
  insThis.voList.setColFixed(['customerType','customerName'],'left')

}

  const dowmloadFileZip=(record)=>{
    const fileIds = record.fileId
    const params = {
      fileIds
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
    
  }

  const downFileZip = (record) => {
  //获取fileIds
  insThis.voList.invoke('getFileNames',{data: record }).then((res)=>{
    const fileIds= res.fileIds
    if (fileIds && fileIds.length == 1){
      _this.$rest.download(`/file/opr/downloadFileByFileId/${fileIds[0]}`, 'get' ,undefined,undefined,undefined,'config');
    } else {
      const params = {
        fileIds,
        downloadName: record.bhFileDown,
        fileNames: res.fileNames
      }
      _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post', params, {}, 'default', 'config');

    }
  })
}

const batchDownload = () => {
    let selectedRow = insThis.voList.getSelectedRows();
    // const data = selectedRow ? [selectedRow] : insThis.voList.getData();
    const data = insThis.voList.getData();

    if(!data||data.length===0){
      _this.$Message.warn('数据为空不能下载')
      return
    }

    let projManageId=props.param.projManageId;
    let projName=props.param.projName
    let procDefKey=props.param?.workflowTask?.workflowProc?.procDefKey
    if(procDefKey==='FollowMattersFlow' || procDefKey==='PayApplyFlow' || procDefKey==='ContractIssueFlow' || procDefKey==='ContractChangeFlow' || procDefKey==='ContractSignFlow' ){
      projManageId=props.param.contractNo;
      projName=props.param.custName
    }

    //调用获取文件名
    insThis.voList.invoke('getAllFileNames', {data: data ,procId:props.procId,projManageId:projManageId,projName:projName}).then((value) => {
      if(!value){
        _this.$Message.warn('三方数据为空请先获取！')
        return;
      }
      let downloadFileId = value.downloadFileId;
      if(downloadFileId){
        _this.$rest.download(`/file/opr/downloadFileByFileId/${downloadFileId}`, 'get' ,{},{},{},'config');
      }else{
        const params = {
          fileIds:value.fileIds,
          downloadName: value.downloadName,
          fileNames: value.fileNames,
        }
        _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params, {}  ,'default','config').then(res=>{
          _this.$Message.success('下载成功！')
        }).catch(e=>{
          _this.$Message.error(e.message||'下载失败！')
        })
      }
      props.getSubRegionComponent&&props.getSubRegionComponent("TaskFile")&&props.getSubRegionComponent("TaskFile").refreshDoc&&props.getSubRegionComponent("TaskFile").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("ProjCreditDocList")&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("contractSignFileList")&&props.getSubRegionComponent("contractSignFileList").refreshDoc&&props.getSubRegionComponent("contractSignFileList").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("tabPane")&&props.getSubRegionComponent("tabPane").refreshDoc&&props.getSubRegionComponent("tabPane").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("contractChangeDocList")&&props.getSubRegionComponent("contractChangeDocList").refreshDoc&&props.getSubRegionComponent("contractChangeDocList").refreshDoc()


    })
   
  }

  const batchUpdateDownload = () => {
    let selectedRow = insThis.voList.getSelectedRows();
    // const data = selectedRow ? [selectedRow] : insThis.voList.getData();
    const data = insThis.voList.getData();

    if(!data||data.length===0){
      // _this.$Message.warn('数据为空不能下载')
      return
    }

    let projManageId=props.param.projManageId;
    let projName=props.param.projName
    let procDefKey=props.param?.workflowTask?.workflowProc?.procDefKey
    if(procDefKey==='FollowMattersFlow' || procDefKey==='PayApplyFlow' || procDefKey==='ContractIssueFlow' || procDefKey==='ContractChangeFlow' || procDefKey==='ContractSignFlow' ){
      projManageId=props.param.contractNo;
      projName=props.param.custName
    }

    //调用获取文件名
    insThis.voList.invoke('getAllFileNames', {data: data ,procId:props.procId,projManageId:projManageId,projName:projName}).then((value) => {
      if(!value){
        // _this.$Message.warn('三方数据为空请先获取！')
        return;
      }else{
        props.getSubRegionComponent&&props.getSubRegionComponent("TaskFile")&&props.getSubRegionComponent("TaskFile").refreshDoc&&props.getSubRegionComponent("TaskFile").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("ProjCreditDocList")&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("contractSignFileList")&&props.getSubRegionComponent("contractSignFileList").refreshDoc&&props.getSubRegionComponent("contractSignFileList").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("tabPane")&&props.getSubRegionComponent("tabPane").refreshDoc&&props.getSubRegionComponent("tabPane").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("contractChangeDocList")&&props.getSubRegionComponent("contractChangeDocList").refreshDoc&&props.getSubRegionComponent("contractChangeDocList").refreshDoc()

      }
    })
   
  }

const downAllFileZip = (record) => {

  // let selectedRow = insThis.voList.getData();
    // const data = selectedRow ? [selectedRow] : insThis.voList.getData();
    const data =  insThis.voList.getData();

    if(!data||data.length===0){
    _this.$Message.warn('数据为空不能下载')
    return
    }
  
  //获取fileIds
  insThis.voList.invoke('getAllFileNames',{data: record }).then((res)=>{
    if(!res){
      _this.$Message.warn('三方数据为空请先获取！')
      return;
    }
    const fileIds= res.fileIds
    const params = {
      fileIds,
      downloadName: record.bhFileDown,
      fileNames: res.fileNames
    }
      _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post', params, {}, 'default', 'config');

  //下载压缩包
  // _this.$rest.download(`/file/opr/downloadFileByFileId/${record.pdFileId}`, 'get' ,undefined,undefined,undefined,'config');
  })
}

  //阅览展示
const downFile = (record) => {
  //下载压缩包
  _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileidBr}`, 'get' ,undefined,undefined,undefined,'config');
 
}
const openFileName =( record,text, i) =>{
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
  
  // const oldFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.oldFileUrl}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.oldFileName}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: oldFileUrl
  // });
}
  const downLoadFile=(record)=>{
     
      _this.$rest.download(`/file/opr/downloadFileByFileId/${record.lawFileId}`, 'get' ,undefined,undefined,undefined,'config');
    
  }
  const oneclickquery = (e,setArg) => {
    const item = insThis.voList.getSelectedRows();
    _this.$openLoading()

    //校验必输 证件号码，手机号，本项目角色 
    insThis.voList.invoke('oneClickQueryCheck', { data: item }).then((res) => {
      if(!res){
        oneClickQueryInfo(item)
      }else{
          //二次确认
          _this.$Modal.confirm({
            title: '请确认',
            content: '确认'+res+'授权书签署正确',
            onOk: () => {
              oneClickQueryInfo(item)
              },
            onCancel: ()=>{
              _this.$closeLoading()

            }
        });
      }

      

    }).catch(e => {
      _this.$closeLoading()

       _this.$Message.error('一键查询校验错误'+e.message)

     });
    
    }

    const oneClickQueryInfo=(item)=>{
      insThis.voList.invoke('oneclickquery', { data: item }).then((value) => {
        tableRefresh();
        _this.$closeLoading()

        _this.$Message.success('已一键查询！')
        
        batchUpdateDownload();
      }).catch(e => {
        tableRefresh();
        _this.$closeLoading()

        _this.$Message.error('一键查询发生错误' + e.message)

      });
    }
   
  
  const queryForBH = (e) => {
    const row = insThis.voList.getSelectedRows();
    _this.$openLoading()

    insThis.voList.invoke('oneClickQueryCheck', { data: row }).then((res) => {
      if(!res){
        queryForBhInfo(row)
      }else{
          //二次确认
          _this.$Modal.confirm({
            title: '请确认',
            content: '确认'+res+'授权书签署正确',
            onOk: () => {
              queryForBhInfo(row)
              },
            onCancel: ()=>{
              _this.$closeLoading()

            }
        });
      }
  }).catch(e => {
      _this.$closeLoading()

       _this.$Message.error('百行查询校验错误'+e.message)

     });
  }

const queryForBR = (e) => {
  const row = insThis.voList.getSelectedRows();
  _this.$openLoading()

  insThis.voList.invoke('oneClickBrQueryCheck', { data: row }).then((res) => {
    if(!res){
      queryForBrInfo(row)
    }else{
      //二次确认
      _this.$Modal.confirm({
        title: '请确认',
        content: '确认'+res+'授权书签署正确',
        onOk: () => {
          queryForBrInfo(row)
        },
        onCancel: ()=>{
          _this.$closeLoading()

        }
      });
    }
  }).catch(e => {
    _this.$closeLoading()

    _this.$Message.error('百融查询校验错误：'+e.message)

  });
}

const queryForBrInfo=(row)=>{
  insThis.voList.invoke('queryForBR', {
    data: row
  }).then(() => {
    tableRefresh();
    _this.$closeLoading()

    _this.$Message.success('百融已查询！')
    batchUpdateDownload();
  }).catch(e => {
    tableRefresh();

    _this.$closeLoading()

    _this.$Message.error('百融查询发生错误')
  });
}

  const queryForBhInfo=(row)=>{
    insThis.voList.invoke('queryForBH', {
      data: row
    }).then(() => {
       tableRefresh();
       _this.$closeLoading()

       _this.$Message.success('百行已查询！')
       batchUpdateDownload();
    }).catch(e => {
      tableRefresh();

      _this.$closeLoading()

      _this.$Message.error('百行查询发生错误')
    });
  }

  const queryForPD = (e ) => {
    const row = insThis.voList.getSelectedRows();
    _this.$openLoading()
    insThis.voList.invoke('oneClickQueryCheck', { data: row }).then((res) => {
      if(!res){
         queryPdInfo(row)
      }else{
          //二次确认
          _this.$Modal.confirm({
            title: '请确认',
            content: '确认'+res+'授权书签署正确',
            onOk: () => {
              queryPdInfo(row)
              },
            onCancel: ()=>{
              _this.$closeLoading()

            }
        });
      }
  }).catch(e => {
      _this.$closeLoading()

       _this.$Message.error('朴道校验错误'+e.message)

     });
  }
  const queryPdInfo=(row)=>{
    insThis.voList.invoke('queryForPD', {
      data: row
    }).then((value) => {
      
      tableRefresh();
      _this.$closeLoading()

      _this.$Message.success('朴道贷前已查询！')

      batchUpdateDownload();

    }).catch(e => {
      _this.$closeLoading()

      _this.$Message.error('朴道贷前查询发生错误')
    });
  }

const queryForSF = (e) => {
  const row = insThis.voList.getSelectedRows();
  _this.$openLoading()
  insThis.voList.invoke('queryForSF', { data: row }).then((res) => {
    _this.$closeLoading()
    tableRefresh();
  }).catch(e => {
    _this.$closeLoading()
    _this.$Message.error('获取三方授权书错误'+e.message)
  });
}

  const queryForFYY = (e) => {
    const row = insThis.voList.getSelectedRows();
    _this.$openLoading()
    insThis.voList.invoke('oneClickQueryCheck', { data: row }).then((res) => {
      if(!res){
        queryForFYYInfo(row)
      }else{
          //二次确认
          _this.$Modal.confirm({
            title: '请确认',
            content: '确认'+res+'授权书签署正确',
            onOk: () => {
              queryForFYYInfo(row)
              },
            onCancel: ()=>{
              _this.$closeLoading()

            }
        });
      }
      
  }).catch(e => {
      _this.$closeLoading()

       _this.$Message.error('法研院校验错误'+e.message)

     });
  }

  const queryForFYYInfo = (row) => {
     insThis.voList.invoke('queryForFYY', {
      data: row
    }).then((value) => {
       tableRefresh();
       _this.$closeLoading()

       _this.$Message.success('法研院已查询！')

       batchUpdateDownload();

    }).catch(e => {
      tableRefresh();
      _this.$closeLoading()
      _this.$Message.error('法研院查询发生错误')
    });
  }

  const add = (e ) => {
    const procId=props.procId;
    _this.$openModal(<CommonAddRiskDetail type="add" detailType="three"/>, {
    // title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
            insThis.voList.invoke('saveInit',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType}).then(()=>{
              modal.close();
            insThis.voList.refresh()
          }).catch(e => {
            _this.$Message.error(e.message)

          })
          }
        })
      }})
  };
  const update = () => {
  const e=insThis.voList.getSelectedRow()
    const procId=props.procId;
    _this.$openModal(<CommonAddRiskDetail type="mod" detailType="three" id={e.reportId}
     customerType={e.customerType} customerName={e.customerName} certNo={e.certNo} customerId={e.customerId}
     projectRole={e.projectRole} phone={e.phone} isAdd={e.isAdd}/>, {
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
            insThis.voList.invoke('saveInit',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType,type:"mod",isAdd:e.isAdd}).then(()=>{
              modal.close();
            insThis.voList.refresh()
          }).catch(e => {
            _this.$Message.error(e.message)

          })
          }
        })
      }})
    
  };

  const del = (e ) => {
    const selectedRow = insThis.voList.getSelectedRow();
    _this.$Modal.confirm({
      title: '删除确认',
      content: '您确定删除吗？删除后数据不可恢复！',
      onOk: () => {
        insThis.voList.deleteRow(selectedRow);
        insThis.voList.refresh();
      }
    });
  }


  const dataReady = (voList) => {
    insThis.voList = voList;

  
  insThis.voList.setColumnTemplate('fileName',(text, record, index) => {
    if(record.fileName){
      return (
        <div style={{display:'flex'}}>
          <a onClick={()=>{openFileName(record)}}>{record.fileName}</a>
      {!props.readOnly?
        <a onClick={() => deleteFile(record)} style={{color:'red'}}>删除</a>:null}</div>

      )
    }else{
      if (!props.readOnly) {
       
          return (<div>
            <Button onClick={() => openUploadModel(record)}>
              上传
            </Button>

            {/* {
              <Upload
                action={`/file/opr/uploadFile/${record.reportId}/preThreeReportIdCredit/${record.fileId}`}
                onChange={(fileStatus,file)=>onChangeUploadFile(fileStatus,file,record)}
                showProgress={false}
                name={"上传"}
                contextPath={"config"}
              ></Upload>
            } */}
          </div>);
      }
    }
   })
   props.getNumber("tripartiteReportListFlag")

  };
 
   const openUploadModel = (record) =>{
     _this.$openModal(<TriUploadInfo reportId={record.reportId} fileId={record.fileId}/>, {
       title: '上传三方征信授权书',
       defaultButton: true,
       onOk: (modal, component, btn) => {
         component.saveData().then((res) => {
           insThis.voList.refresh();
           modal.close();
         }).catch((e) => {
           _this.$Message.error(e.message);
           btn.setLoading(false);
         });
       },
       onCancel: () => {
       }
     });

   }

  const onChangeUploadFile = (fileStatus,file,record) => { 
     
    if (fileStatus === 'done') {
      insThis.voList.invoke('saveTripartiteReportDocumentList',{ data:record})
        .then(res => {
          tableRefresh()
        }).catch(error => {
      // 处理异常
      console.log('上传信息发生错误:' + error);
    })
    } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    _this.$Message.info(langData.base.appframe.configuration.uploadFailed)
  }
  }

  const eyePreviewFile = (record) => {
    _this.$previewDocument({fileId:record.fileId,fileName:record.name})

    // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`)
    // _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', {url: fileUrl})
  }

  const deleteFile=(data)=>{
    insThis.voList.invoke('deleteFile',{...data}).then(() => {
      insThis.voList.refresh()
    }).catch(e=>{
      _this.$Message.error(e.message)
    })
  }

  const tableRefresh = () => {
    insThis.voList.refresh();
  };
  const getAllData = () =>{
     return insThis.voList.getData();
  }

  const changeData = (data,code)=>{
    if(code==='fileType'){
      insThis.voResultList.invoke('getFieldName',{data: data, procId: props.procId}).then((res)=>{
        insThis.voResultList.setDataRow({fileId:res.fileId,fileName:res.fileName},data.__key)
    })
   }
  }

  const _render = () => {
    return (
      <div>
        <DataTable
          dataFormId="riskinfo-TripartiteReportList"
          formReady={formReady}
          dataReady={dataReady}
          params={{
            objectId: props.objectId,
            objectType: props.objectType,
            procId: props.procId
          }}
          selectionType={'multiple'} 
          pageSize={20}
          contextPath={'pre'}
        /> 
        
         
      </div>
    )
  }
  defineExpose({
    refresh:tableRefresh,
     getAllData 
  })
</script>
<style lang="less"></style>