<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import CommonAddRiskDetail from "./CommonAddRiskDetail.vue";
import {onMounted,onUnmounted} from "vue";

const _this  = getCurrentInstance().proxy;
let insThis = {}

const props = defineProps({
  procId: {
    type: String
  },
  readOnly: {
    type: Boolean,
    default: true
  },
  showHF: {
    type: Boolean,
    default: true
  },
  param:{
    type: Object

  },
  getAllData: Function,
  threetableRefresh: Function,
  refreshTripartiteReportList:Function,
  getSubRegionComponent:Function,
  getNumber : {
    type: Function
  }

});
  const state = reactive({
    contrastData: false,
    loading:true,
    isFlag: false,
    taskDefKey: props.param.workflowTask.taskDefKey,
    queryZdCode: props.param.queryZdRes? JSON.parse(props.param.queryZdRes)?.code : null,
    queryZdMsg: props.param.queryZdRes? JSON.parse(props.param.queryZdRes)?.msg : null,
    hasRefreshZd:false,//是否已经刷新过中登列表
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

const queryForZdContrast = () => {
  insThis && insThis.voList && insThis.voList.invoke('queryForZdContrast', {procId: props.procId })
      ?.then((result)=>{
        if(!insThis?.voList) return;
        if(result){
          // insThis.voList.setRowStyle(data,{background:'red'}) zdRegisterCount registerDate
          insThis.voList.setColumnTemplate('registerNo', (text, record, index) => {
            if(result.includes(record.registerNo)){
              state.contrastData=true;
              return <span style={{ color: 'red' }}>{text}</span>
            }
            return text;
          })
          insThis.voList.setColumnTemplate('zdRegisterCount', (text, record, index) => {
            if(result.includes(record.registerNo)){
              return <span style={{ color: 'red' }}>{text}</span>
            }
            return text;
          })
          insThis.voList.setColumnTemplate('registerDate', (text, record, index) => {
            if(result.includes(record.registerNo)){
              return <span style={{ color: 'red' }}>{text}</span>
            }
            return text;
          })
        }else{
          state.contrastData=false
        }
        insThis.voList.setColFixed(['customerType','customerName' ],'left')
        insThis.voList.setMergeColumns(['customerType','customerName','certNo','projectRoleName','relationType','hfQueryResult','zdQueryResult','zdRegisterCount'],'certNo')
        insThis.voList.setColumnTemplate('hfOperator', (text, record,index) => {
          return insThis.voList.mergeColumns(()=><div>
            {/* <Button onClick={() => eyePreviewFile(record)}>{'预览'}</Button> */}
            <Button onClick={() => dowmloadHfFile(record)}>{'下载'}</Button>
          </div>,'hfOperator','certNo')(text,record,index)});

        insThis.voList.setColumnTemplate('rlOperator', (text, record,index) => {
          return insThis.voList.mergeColumns(()=><div>
            {/* <Button onClick={() => eyePreviewFile(record)}>{'预览'}</Button> */}
            <Button onClick={() => dowmloadRLFile(record)}>{'下载'}</Button>
          </div>,'rlOperator','certNo')(text,record,index)});

          state.loading = false;
      }).catch((error) => {
        state.loading = false;
        insThis?.voList &&  _this.$Modal.info({
          content: '中登列表:'+error.message
        })
  })
}


  const formReady = async (voList) => {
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
      }, {
        name: "修改",
        type: "primary",
        onClick: update,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      },{
        name: "删除",
        type: "primary",
        selectBind: true,
        onClick: del,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "关联方查询",
        type: "primary",
        onClick: queryForGLF,
        style: { display: props.showHF ? "flex" : "none" },
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }
    ]);
    // const procDefKey = props.param?.workflowTask?.workflowProc?.procDefKey
    // if (procDefKey !== 'FollowMattersFlow') {
    insThis.voList.addButton([
      {
        name: "一键查询",
        type: "primary",
        selectBind: true,
        onClick: oneclickquery,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }
    ]);
    // }

    insThis.voList.addButton([
      {
        name: "中登查询",
        type: "primary",
        selectBind: true,
        onClick: queryForZD,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "法诉查询",
        type: "primary",
        selectBind: true,
        style: { display: props.showHF ? "flex" : "none" },
        onClick: queryForHF,
        disabled: state.taskDefKey === 'manageCreditFlowXXXX' ? true : props.readOnly && !state.isFlag
      }, {
        name: "批量下载",
        type: "primary",
        onClick: batchDownload
      // }, {
      //   name: "查看法诉详情",
      //   type: "primary",
      //   style: { display: props.showHF ? "flex" : "none" },
      //   onClick: queryDetail
      }
    ]);
    if(props.readOnly) {
      insThis.voList.setColumnVisible('zdOperator', false);
    }
    insThis.voList.setColFixed(['customerType',"customerName"],'left');


    // 如果是投放流程 调接口查看新增数据
    if(props.param?.ObjectType === 'PAY_APPLY_FLOW' || props.param?.ObjectType === 'FollowMattersFlow') {
      const taskDefKey = props.param.workflowTask.taskDefKey;
      const workflowCreatedTime =  new Date(props.param.workflowTask.workflowProc.createdTime);

      const flowArr = ['PayApplyFlow_00', 'FollowMattersFlow_01'];

      try {
        const versionDeployment = await _this.$rest.get(`/wkflCommon/versionDeploymentDate/Version0717`, {}, {}, 'after');
        if (versionDeployment && versionDeployment.code === '00000000') {
          const version0717 = new Date(versionDeployment.data);

          if (workflowCreatedTime >= version0717) {
            if (flowArr.includes(taskDefKey) && !props.readOnly) {
              if (!state.queryZdCode && !state.hasRefreshZd) {
                const res = await _this.$rest.get(`/fund/payapply/queryZdRes/${props.procId}`, undefined,{},'after');

                if (res && res.code === '00000000' && res.data) {
                  state.queryZdCode = JSON.parse(res.data).code;
                  state.queryZdMsg = JSON.parse(res.data).msg;

                  state.hasRefreshZd=true;
                  insThis.voList.refresh().then(()=>{
                    queryForZdContrast();
                  });//拿到数据后，重新刷新列表获取最新数据。

                  
                } else if (res && res.code === '00009999') {
                  state.queryZdCode = res.code;
                  state.queryZdMsg = res.msg;
                }
              }
            }

            if (state.queryZdCode) {
              const style = {color: state.queryZdCode === '00000000' ? 'green' : 'red'};
              const result = state.queryZdMsg.split('：');
              insThis.voList.addTemplate([<span style={style}>{result[0] + ':'}</span>,
                <span style={{color: "#c9c9c9"}}>{result[1]}</span>]);
            } else {
              insThis.voList.addTemplate([<span style={{color: 'red'}}>自动查询超时</span>]);
            }
          }
        }
        state.loading = false;
      } catch (e) {
        insThis?.voList && _this.$Message.error('中登查询结果异常！');
        state.loading = false;
      }

      queryForZdContrast();      
    }else{
      state.loading = false
      insThis.voList.setColFixed(['customerType','customerName' ],'left')
      insThis.voList.setMergeColumns(['customerType','customerName','certNo','projectRoleName','relationType','hfQueryResult','zdQueryResult','zdRegisterCount'],'certNo')
      insThis.voList.setColumnTemplate('hfOperator', (text, record,index) => {
        return insThis.voList.mergeColumns(()=><div>
          {/* <Button onClick={() => eyePreviewFile(record)}>{'预览'}</Button> */}
          <Button onClick={() => dowmloadHfFile(record)}>{'下载'}</Button>
        </div>,'hfOperator','certNo')(text,record,index)

      });
      insThis.voList.setColumnTemplate('rlOperator', (text, record,index) => {
        return insThis.voList.mergeColumns(()=><div>
          {/* <Button onClick={() => eyePreviewFile(record)}>{'预览'}</Button> */}
          <Button onClick={() => dowmloadRLFile(record)}>{'下载'}</Button>
        </div>,'rlOperator','certNo')(text,record,index)
      });
    }
  };

  const oneclickquery = (e, setArg) => {
    const row = insThis.voList.getSelectedRows();
    setArg && setArg.setLoading(true);
    insThis.voList.invoke('oneClickQueryCheck', {data: row}).then((value) => {
      insThis.voList.invoke('oneclickquery', {data: row}).then((value) => {
      setArg && setArg.setLoading(false);
      tableRefresh();
        props.getSubRegionComponent&&props.getSubRegionComponent("TaskFile")&&props.getSubRegionComponent("TaskFile").refreshDoc&&props.getSubRegionComponent("TaskFile").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("ProjCreditDocList")&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("contractSignFileList")&&props.getSubRegionComponent("contractSignFileList").refreshDoc&&props.getSubRegionComponent("contractSignFileList").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("tabPane")&&props.getSubRegionComponent("tabPane").refreshDoc&&props.getSubRegionComponent("tabPane").refreshDoc()
        props.getSubRegionComponent&&props.getSubRegionComponent("contractChangeDocList")&&props.getSubRegionComponent("contractChangeDocList").refreshDoc&&props.getSubRegionComponent("contractChangeDocList").refreshDoc()
      _this.$Message.success('已一键查询！')
    }).catch(e => {
      setArg && setArg.setLoading(false);
        console.log('一键查询发生错误 '+ e.message);
        _this.$Message.error('一键查询发生错误 '+ '请联系管理员')
    });
    }).catch(e => {
      setArg && setArg.setLoading(false);
      console.log('一键查询校验 '+ e.message);
      _this.$Message.error('一键查询校验 '+ '请联系管理员')
    });
    
  }
   
  const queryForZD = (e, setArg) => {

    const rows = insThis.voList.getSelectedRows();
    setArg && setArg.setLoading(true);
    insThis.voList.invoke('queryForZD', {data: rows }
    ).then((value) => {
      setArg && setArg.setLoading(false);
      tableRefresh();
      _this.$Message.success('中登已查询！')
    }).catch(e => {
      setArg && setArg.setLoading(false);
      _this.$Message.error('中登查询发生错误'+ e.message)
    });
  }

  const queryForHF = (e, setArg) => {
    const row = insThis.voList.getSelectedRows();
    setArg && setArg.setLoading(true);
    insThis.voList.invoke('queryForHFCL', {data: row}).then((value) => {
      setArg && setArg.setLoading(false);
      tableRefresh();
      props.getSubRegionComponent&&props.getSubRegionComponent("TaskFile")&&props.getSubRegionComponent("TaskFile").refreshDoc&&props.getSubRegionComponent("TaskFile").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("ProjCreditDocList")&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("contractSignFileList")&&props.getSubRegionComponent("contractSignFileList").refreshDoc&&props.getSubRegionComponent("contractSignFileList").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("tabPane")&&props.getSubRegionComponent("tabPane").refreshDoc&&props.getSubRegionComponent("tabPane").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("contractChangeDocList")&&props.getSubRegionComponent("contractChangeDocList").refreshDoc&&props.getSubRegionComponent("contractChangeDocList").refreshDoc()
      
      _this.$Message.success('法诉已查询！')
    }).catch(e => {
      setArg && setArg.setLoading(false);
      console.log('法诉查询发生错误：'+e.message);
      _this.$Message.error('法诉查询发生错误：'+ '请联系管理员')
    });
  }

  const add = (e, setArg) => {
    const procId=props.procId;
    _this.$openModal(<CommonAddRiskDetail type="add" detailType="hf"/>, {
    // title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
          insThis.voList.invoke('saveInitZd',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType}).then(()=>{
            modal.close();
          insThis.voList.refresh()
        }).catch(e => {
          _this.$Message.error(e.message)

        });
        }})
      }})
      }
  
  const update = () => {
    const e=insThis.voList.getSelectedRow()
    const procId=props.procId;
    _this.$openModal(<CommonAddRiskDetail type="mod" detailType="hf" id={e.reportId}
    customerType={e.customerType} customerName={e.customerName} certNo={e.certNo} customerId={e.customerId}
    projectRole={e.projectRole} isAdd={e.addType}/>, {
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
          insThis.voList.invoke('saveInitZd',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType,type:"mod",addType:e.addType}).then(()=>{
            modal.close();
          insThis.voList.refresh()
        }).catch(e => {
          _this.$Message.error(e.message)

        });
        }})
      }})
      }
  const del = (e, setArg) => {
    const selectedRow = insThis.voList.getSelectedRow();
    _this.$Modal.confirm({
      title: '删除确认',
      content: '您确定删除吗？删除后数据不可恢复！',
      onOk: () => {
        insThis.voList.deleteRow(selectedRow).then(()=>{
          insThis.voList.refresh();
        })
       
      }
    });
  }

  const batchDownload = (e, setArg) => {
    let selectedRow = insThis.voList.getSelectedRows();
    const data = selectedRow ? [selectedRow] : insThis.voList.getData();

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
  insThis.voList.invoke('getFileNameZD', {data: selectedRow ,procId:props.procId,projManageId:projManageId,projName:projName}).then((value) => {
    if(!value){
      _this.$Message.warn('中登文件为空请先获取')
      return;
    }
    const params = {
      fileIds:value.fileIds,
      downloadName: value.downloadName,
      fileNames: value.fileNames
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params, {}  ,'default','config').then(res=>{
      _this.$Message.success('下载成功！')
    }).catch(e=>{
      _this.$Message.error(e.message||'下载失败！')
    })

  })
   
  }
  const queryDetail = (e, setArg) => {
    const rows=insThis.voList.getData()
    let filterRows = [];
    //获取列表中的客户名称
    insThis.voList.invoke('queryForCustNameHFList',{procId:props.procId}).then(res=>{

    //增加特殊处理，对于custId为空的数据需要处理为空格，否则详情报错
      res=res.map(it=>{
        if(!it.customerId){
          it.customerId=' ';
        }
        return it
      })

      res.forEach(row=>{
      if(!filterRows.find(item=>item.customerName===row.customerName)){
        filterRows.push(row)
      }
    })
    if (!filterRows || filterRows.size() === 0) {
      _this.$Message.error('请先查询法诉信息！')
    }else{
      _this.$flexTabs.open('法诉详情', 'Public/Risk/hf/HfRiskInfoTab', {cust :filterRows});
    }
    })
  }

   const queryForGLF = () => {
     const records = insThis.voList.getSelectedRows();
     if(insThis.voList.getSelectedRows().length == 0) {
       _this.$Message.warn('请选择一条数据！')
       return;
     }
      _this.$openLoading()
      insThis.voList.invoke('queryForGLFInitCheck', {data: records,procId:props.procId}).then((resultInit) => {
        if(resultInit){
             //二次确认
            _this.$Modal.confirm({
            title: '请确认',
            content: '确认'+resultInit+'授权书签署正确',
            onOk: () => {
              queryGLF(records)
              },
            onCancel: ()=>{
              _this.$closeLoading()

            }
          });
        }else{
          queryGLF(records)
        }
      }).catch( e=> {
          _this.$closeLoading()
          _this.$Message.error('关联方校验：' + e.message);
      });
  }

    const queryGLF=(record)=>{
      insThis.voList.invoke('queryForGLF', {data: record ,procId:props.procId}).then((value) => {
           _this.$closeLoading()
            tableRefresh();
            props.threetableRefresh&&props.threetableRefresh()
            _this.$Message.success('关联方查询成功')

          }).catch(e => {
            _this.$closeLoading()
            _this.$Message.error('关联方查询发生错误：' + e.message);
          });
    }

  const dataReady = async (voList) => {
    insThis.voList = voList;
    // insThis.voList.setColumnTemplate('hfOperator', (text, record, i) => {
      
    //   return <div>
    //     {/* <Button onClick={() => eyePreviewFile(record)}>{'预览'}</Button> */}
    //     <Button onClick={() => dowmloadHfFile(record)}>{'下载'}</Button>
    //   </div>;
    // });
    insThis.voList.setColumnTemplate('zdOperator', (text, record, i) => {
      return <div>
        <Button onClick={() => downLoadZip(record)}>{'下载登记附件'}</Button>
        <Button onClick={() => dowmloadZd(record)}>{'下载登记证明'}</Button>
      </div>
    });

    if (!props.showHF) {
      insThis.voList.setColumnVisible('hfQueryResult', false);
      insThis.voList.setColumnVisible('hfOperator', false);
    }
    props.getNumber&&props.getNumber("zDAndHFReportListFlag");
  };

const dowmloadHfFile=(record) =>{
  if(!record.hfQueryResultMergeFileId){
    _this.$Message.error('请先查询法诉信息！')
    return;
  }
  //调整为下载合并后文件
  _this.$rest.download(`/file/opr/downloadFileByFileId/${record.hfQueryResultMergeFileId}`, 'get' ,undefined,undefined,undefined,'config')
}

const dowmloadRLFile=(record) =>{
  if(!record.creditLinkRelaFileId){
    _this.$Message.error('请先查询关联方信息！')
    return;
  }
  //调整为下载合并后文件
  _this.$rest.download(`/file/opr/downloadFileByFileId/${record.creditLinkRelaFileId}`, 'get' ,undefined,undefined,undefined,'config')
}

const dowmloadZd=(record) =>{
    //调用登记证明详情
    insThis.voList.invoke('queryForZDByRegisterNo', {data: record })
      .then((result)=>{
        insThis.voList.refresh()
        //调接口查询成功后 下载minio上文件（桶）
        _this.$rest.download(`/file/opr/downloadFileByFileId/${result.fileId}`, 'get' ,{filename:record.customerName+'-'+record.registerNo+'-'+_this.$dayjs(new Date()).format('YYYYMMDDHHmmss')+'-'+'登记证明.pdf'},undefined,undefined,'config')
      } ).catch((error) => {
      _this.$closeLoading()
      _this.$Modal.info({
        content: error.message
      })
    })

  }
const downLoadZip=(record) =>{
//调用登记证明详情
insThis.voList.invoke('queryForZDByRegisterZip', {data: record })
      .then( (result)=>{
        insThis.voList.refresh()
        //调接口查询成功后 下载minio上文件（桶）
        let fileName=props.param.projNo+'-'+props.param.projName+'-登记文件.zip'
        let procDefKey=props.param?.workflowTask?.workflowProc?.procDefKey
        if(procDefKey==='FollowMattersFlow' || procDefKey==='PayApplyFlow' || procDefKey==='ContractIssueFlow' || procDefKey==='ContractChangeFlow' || procDefKey==='ContractSignFlow' ){
          fileName=props.param?.contractNo+'-'+props.param?.custName+'-登记文件.zip';
        }else{ 
          fileName=props.param.projNo+'-'+props.param.projName+'-登记文件.zip'
        }
        _this.$rest.download(`/file/opr/downloadFileByFileId/${result.fileZipId}`, 'get' ,{filename:fileName},undefined,undefined,'config')
      }).catch((error) => {
      _this.$closeLoading()
      _this.$Modal.info({
        content: error.message
      })
    })
}
  const eyePreviewFile = (record) => {
    const fileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.fileId}`,{},'config')
    _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', {url: fileUrl})
  }

  const tableRefresh = () => {
    insThis.voList.refresh();
  };

  const _render = () => {
    return (
        <div class='pnlRiskInfoZDReportList'>
          {state.contrastData &&
              <span class='infoMsg'>
                  <Icon type='Icon-Message-Info-2-Medium2'
                        style="font-size: 16px; color: #FD7D03;margin-bottom: 2px"></Icon>
                  <span class='desc'>有新增的中登信息，请关注！</span>
                </span>
          }
          {
            // state.queryZdCode &&
            //   <span style={{color: state.queryZdCode === '00000000' ? 'green' : 'red', fontWeight: 700}}>
            //     {state.queryZdMsg.split('：')[0]}：<span style={{color: "#c9c9c9"}}>{state.queryZdMsg.split('：')[1]}</span>
            //   </span>
          }

          <Spin spinning={state.loading}>
            <DataTable
                dataFormId="riskinfo-ZDAndHFReportList"
                formReady={formReady}
                dataReady={dataReady}
                params={{
                  procId: props.procId,
                  readOnly: props.readOnly
                }}
                scroll={{
                  x: 2900,
                  y: 420
                }}
                selectionType={'multiple'}
                pageSize={0}
                contextPath={'pre'}
                resizable={false}
            />
          </Spin>


        </div>


    );
  };
defineExpose({
    refresh:tableRefresh
  })
</script>
<style lang='less'>
.pnlRiskInfoZDReportList {
  .infoMsg {
    border:1px solid #fff1b8;
    background: #fffbe6;
    padding: 9px 12px;
    color: rgba(0, 0, 0, 0.88);
    font-size: 13px;
    display: flex;
    border-radius: 8px;
    align-items: center;

    .desc {
      padding-left: 8px;
    }
  }
}
</style>