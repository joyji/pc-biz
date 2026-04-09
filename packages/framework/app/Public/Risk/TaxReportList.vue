<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
  
  import { Modal} from 'ant-design-vue';
  import {nextTick, onMounted, onUnmounted, reactive} from "vue";
  import CommonAddRiskDetail from "./CommonAddRiskDetail.vue";
  let _this  = getCurrentInstance().proxy;
  let insThis = {};
  const props = defineProps({
      param:{
        type: Object
      },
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
      getNumber : {
        type: Function
      }
      });
  const taskDefKey = props.param?.workflowTask?.taskDefKey;
 

  const state=reactive({
    visible:false,
    fileUrl:'',
    res:false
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
  onMounted(()=>{
    getProjBtnRoles()
  })

  // 业端角色，且是当前项目授信流程的发起岗或者是当前流程的项目经理即可下载
  const getProjBtnRoles=()=>{
    _this.$rest.get(`/pro/permission/checkHasAnyRole?roleListStr=R0203,R0205,R0302,R0202`,{},undefined,"pre").then(res=>{
           state.res=res.data
           if (state.res) {
              _this.$rest.get(`/credit/isSponsorOrProjManagerForCreditFlow/${props.procId}`,{},undefined,"pre").then(res2=>{
                // false 表示可以进行下载
                state.res = !res2.data
              })
           }
    })
  }
  const formReady = (voList) => {
    _this.$rest.get(`/pro/permission/checkHasAnyRole?roleListStr=R0405,R0403,R0404,R0402,R0401,R0106,R0602,R0601,R0506,R0505,R0203,R0205,R0302,R0202`,{},undefined,"pre")
    .then(res => {
      var noDisplay = !res.data || props.readOnly;

      insThis.voList = voList;
      insThis.voList.addButton([
      {
          name: "新增",
          type: "primary",
          onClick: add,
          disabled: props.readOnly
        },{
          name: "修改",
          type: "primary",
          onClick: update,
          disabled: props.readOnly
        },{
          name: "删除",
          type: "primary",
          selectBind: true,
          onClick: del,
          disabled: props.readOnly
        },  
        // {
        //   name: "授权二维码",
        //   type: "primary",
        //   onClick: authorizedQRcode,
        //   disabled: props.readOnly
        // },
        {
          name: "获取报告",
          type: "primary",
          selectBind: true,
          onClick: getReport,
          disabled: getReportDisabled 
        },  
        {
          name: "授权二维码（百望）",
          type: "primary", 
          onClick: authorizedBwQRcode,
          disabled: noDisplay
        },
        {
          name: "获取报告（百望）",
          type: "primary",
          selectBind: true,
          onClick: getBwReport,
          disabled: noDisplay
        }
      ]);
    })
    .catch(error => {
        // 处理异常
    });
  };

  //获取图片网络路径
  const getFileUrl = () => {
    //获取fileId
    insThis.voList.invoke('getQcCodeImage').then((res)=>{
        const fileUrl= _this.$rest.getRequestURL(`/file/opr/showFile/${res}`,{},'config')
         return fileUrl;
     }).catch(e=>{
         _this.$Message.error(e.message)
     })
   
  }
  //判断当前节点是否可以编辑获取报告
  const getReportDisabled = () =>{
    return !(taskDefKey==='ContractIssueFlow_04'||taskDefKey==='ContractChangeFlow_04'||taskDefKey==='PayApplyFlow_06' 
          ||taskDefKey==='manageCreditFlow1011'||taskDefKey==='manageCreditFlow2011'||taskDefKey==='manageCreditFlow3011'
          ||taskDefKey==='ManageCreditModify1011'||taskDefKey==='ManageCreditModify2011'||taskDefKey==='ManageCreditModify3011'
          || taskDefKey==='ContractSignFlow_04');
  }

  //判断当前用户角色是否可以编辑获取报告
  const getBwReportDisabled = () =>{

    
    
    
  }
  const authorizedQRcode = (e, setArg, taxFrom) => {
    state.visible=true;

    if (taxFrom === undefined) {
      taxFrom = "wzxk";
    }
    //获取fileId
    insThis.voList.invoke('getQcCodeImage', {"taxFrom" : taxFrom}).then((res)=>{
      const fileUrl= _this.$rest.getRequestURL(`/file/opr/showFile/${res}`,{},'config')
      state.fileUrl=fileUrl;
      nextTick(()=>{
        state.visible=true;
      })
    }).catch(e=>{
      _this.$Message.error(e.message)
    })
  }

  const authorizedBwQRcode = (e, setArg) => {
    authorizedQRcode(e, setArg, "bw");
  }
  

  const add = (e, setArg) => {
    const procId=props.procId;
    _this.$openModal(<CommonAddRiskDetail type="add" detailType="tax"/>, {
    // title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
          insThis.voList.invoke('saveInitSw',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType}).then(()=>{
              modal.close();
              insThis.voList.refresh()
            }).catch(e=>{
              _this.$Message.error(e.message)
            })
          }
        })
      }})
    
  };

  const update = () => {
    const e=insThis.voList.getSelectedRow()
    const procId=props.procId;
    _this.$openModal(<CommonAddRiskDetail type="mod" detailType="tax" id={e.id} customerType={e.customerType} customerId={e.customerId}
     customerName={e.customerName} certNo={e.certNo}  isAdd={e.isAdd}/>, {
    // title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
          insThis.voList.invoke('saveInitSw',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType,type:"mod" ,isAdd:e.isAdd }).then(()=>{
           modal.close();
          insThis.voList.refresh()
          }).catch(e=>{
              _this.$Message.error(e.message)
          })
          }
        })
      }})
    
  };

  const del = (e, setArg) => {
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

  const getReport = (e, taxFrom) => {
    const data = insThis.voList.getSelectedRow();
    if (taxFrom !== 'bw') {
      taxFrom = "wzxk";
    }
    
    if (data.fileId !== null && data.fileId !== '' && data.fileId !== undefined) {
      _this.$Message.error('已成功获取报告，不支持重复查询！')
      return;
    }

    _this.$openLoading()
    insThis.voList.invoke('initCheckTaxReport', {data: data,procId:props.procId,taskId:props.taskId,taxFrom:taxFrom}).then((res)=>{
        //初始化校验税务查询时间如果不超过30天直接调获取报告接口
        //如果返回的是空结果 也调接口
        if(!res||!res.fileId){
          queryTaxReportMethod(data, taxFrom)
        }else{
          if (taxFrom == 'bw') {
            _this.$rest.download(`/file/opr/downloadFileByFileId/${res.zipFileId}`, 'get' ,undefined,undefined,undefined,'config');
          } else {
            _this.$rest.download(`/file/opr/downloadFileByFileId/${res.fileId}`, 'get' ,undefined,undefined,undefined,'config');
          }
          
          _this.$closeLoading()
          tableRefresh();
          
        }
    }).catch(e=>{
       if("000001"===e.message){
        _this.$Modal.confirm({
            title: '请确认',
            content: '近30天内存在报告，请确认是否复用？',
            okText: '复用',
            cancelText: '不复用',
            onOk: () => {
               initReuseTaxReport(data, taxFrom)
              },
            onCancel: ()=>{
               queryTaxReportMethod(data, taxFrom, true)
               _this.$closeLoading()
            }
        }); 
       }else{
        _this.$Message.error(e.message)
        _this.$closeLoading()
        tableRefresh();
       }
       
    })
  }

  const getBwReport = (e) => {
    getReport(e, "bw");
  }
  

  const initReuseTaxReport=(data, taxFrom)=>{
    insThis.voList.invoke('initReuseTaxReport', {data: data,procId:props.procId,taxFrom:taxFrom}).then((value) => {
      _this.$rest.download(`/file/opr/downloadFileByFileId/${taxFrom==='bw'? value.zipFileId : value.fileId}`, 'get' ,undefined,undefined,undefined,'config');
      _this.$closeLoading()
      tableRefresh();
    }).catch(e => {
      _this.$closeLoading()
      _this.$Message.error(e.message)
      tableRefresh();
    });

    
  }
  const queryTaxReportMethod=(data, taxFrom, reCall)=>{
    insThis.voList.invoke('queryTaxReport', {data: data,procId:props.procId,taxFrom:taxFrom,reCall:reCall}).then((value) => {
      _this.$rest.download(`/file/opr/downloadFileByFileId/${value.fileId}`, 'get' ,undefined,undefined,undefined,'config');
      _this.$closeLoading()
      tableRefresh();
    }).catch(e => {
      _this.$Message.error(e.message)
      _this.$closeLoading()
      tableRefresh();
    });
  }
 
  const dataReady =  (voList) => {
  insThis.voList = voList;
  insThis.voList.setColumnTemplate('operation', (text, record, i) => {
        if(state.res){
          return <div>
          <Button disabled={!record.fileId} onClick={() => eyePreviewFile(record)}>{'预览'}</Button>
         </div> 
        }else{
             return <div>
        <Button disabled={!record.fileId} onClick={() => eyePreviewFile(record)}>{'预览'}</Button>
        <Download name={'下载'}
                  type="get"
                  action={`/file/opr/downloadFileByFileId/${record.taxFrom==='bw'? record.zipFileId : record.fileId}`}
                  disabled={!record.fileId}
                  contextPath={'config'}
                  style={{position:'relative',top:'2px',left:'3px'}}/>
        </div>;
        }
     });
    insThis.voList.setRowsReadOnly(voList.getData().filter(item=>item.isAdd===null))
    props.getNumber("taxReportListFlag")
  };
  

  const eyePreviewFile = (record) => {
    _this.$previewDocument({fileId:record.fileId,fileName:'报告.docx'})

    // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`)
    // _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', {url: fileUrl})
  }
 const handleCancel=()=>{
  state.visible = false
  }
  const tableRefresh = () => {
    insThis.voList.refresh();
  };

  const _render = () => {
    return (
      <div>
        <DataTable
          dataFormId="riskinfo-TaxReportList"
          formReady={formReady}
          dataReady={dataReady}
          params={{
            objectId: props.objectId,
            objectType: props.objectType,
            procId: props.procId

          }}
          selectionType={'multiple'}
          contextPath={'pre'}
        />
        <Modal
          title={`授权二维码`}      
          open={state.visible}
          closable={true}   
          onCancel={handleCancel} 
          width='300px'
          footer={true} 
          height='300px'
          class='picTaxReportList'>    
         <img src={state.fileUrl} style={{maxWidth:'850px',height:'auto',objecFit:'cover'}} />    
      </Modal>
      
      </div>
    );
  };
  defineExpose({
    refresh:tableRefresh
  })
</script>
<style lang="less">
.picTaxReportList{
  text-align: center;
}
</style>