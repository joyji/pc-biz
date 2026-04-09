<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import config from '@/lib/config'
import {
  DataTable,
  DragEquipmentImgs,
  Integer,
  NestedDataTable,
  Currency,
  Upload,
  DragLeaseImgs,
  VideoPlayer
} from "@amix/components";
import PDFViewerCase from '../../../../../appframe/ShowCase/Office/PDFViewerCase'
import { Image,Button } from 'ant-design-vue';
import { Modal} from 'ant-design-vue'
import {cache, objectFuncs, utils} from "@amix/tools"
import { MinusSquareOutlined, PlusSquareOutlined } from '@ant-design/icons-vue';
import BackLeaseSingle from './BackLeaseSingle.vue'
import LeaseCopyCount from './LeaseCopyCount.vue'
const {filterProps} = objectFuncs
const { formatDate } = utils;
const props = defineProps(["params","fileRefresh","param"])

// const props = defineProps({
//   contractApplyId: String,
//   contractId: String,
//   readOnly: Boolean,
//   updateInfo:Function,
//   objectId: String,
//   objectType: String,
//   fileRefresh:Function,
//   taskName:String,
//   taskDefKey:String,
//   showSupplybizType:Boolean,
//   showSupply:Boolean
// })
const _this = getCurrentInstance().proxy;
let insThis = {}
const nestRef = ref('')
insThis.AcceptanceSubListReady = new Map();//保存选中的数据
insThis.AcceptanceSubDataList=new Map();//保存父子关系，一对多的关系数据。
const state = reactive({
  allSelectRow:new Map(),
  picIndex:-1,
  picList:[],
  currentPicInfo:null,
  visiable:false,
  isExpandAll:true,
  bizDirectionBig:null
})
const formReady = (volist) => {
  insThis.volist = volist;

  state.bizDirectionBig = props.params.bizDirectionBig;
  if(!props.params.readOnly){
    insThis.volist.addButton([
      {
        name: "新增",
        onClick: newAdd,
        type:'primary',
      },
      {
        type:'primary',
        name: "修改",
        selectBindTip: '只能选择一条数据',
        selectBind: rows => choseOne(rows),
        onClick: updateInfo,
      },
      {
        type:'primary',
        name: "删除",
        selectBindTip:'至少选择一条数据',
        selectBind: rows => isBtnDisabled(rows),
        onClick: deleteInfo,
      },{
        name: "复制",
        onClick: copyInfo,
      },{
        name: "下载导入模板",
        onClick: downTemplateData,
      }
    ]);

    insThis.volist.addTemplate([
      <Upload
          name='导入Excel'
          action={`/leasereview/importLeaseExcel/${props.params.id}/${state.bizDirectionBig}`}
          contextPath={'prod'}
          onChange={uploadDataCallback}
          // customDocumentSuffix={['.xls', '.xlsx']}
      />])
  }
  insThis.volist.addButton([
    {
      name: "导出Excel",
      onClick: uploadExcel,
    },

  ]);

};

const newAdd = ()=>{

  if (state.bizDirectionBig !== '01' && state.bizDirectionBig !== '02'){
    _this.$message.warn("请先选择业务方向！")
    return;
  }

  _this.$openModal(<BackLeaseSingle
      param={{
        applyId: props.params.id,
        lesseeId: props.params.lesseeId,
        bizDirectionBig: state.bizDirectionBig,
        taskCreateTime: props.params.taskCreateTime
      }}/>, {
    title: "新增租赁物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveLeaseInfo((errors, values) => {
        if (!errors) {
          modal.close();
        }
        refresh();
      })
    },
    refresh: refresh
  })
}
const updateInfo = ()=>{

  if (state.bizDirectionBig !== '01' && state.bizDirectionBig !== '02'){
    _this.$message.warn("请先选择业务方向！")
    return;
  }

  const row = insThis.volist.getSelectedRow();

  _this.$openModal(<BackLeaseSingle param={{
    ...props.params,
    applyId: props.params.id,
    lesseeId: props.params.lesseeId,
    bizDirectionBig: state.bizDirectionBig,
    equipId: row.equipId
  }}/>, {
    title: "修改租赁物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveLeaseInfo((errors, values) => {
        if (!errors) {
          modal.close();
        }
        insThis.volist.refresh();
        nestRef.value.refreshAllSonForm(true);
      })
    },

  })
}
const deleteInfo = ()=>{

  const selectedRows = insThis.volist.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除租赁物吗?',
    onOk: () => {
      insThis.volist.deleteRows(selectedRows).then(res => {
        if (res) {
          insThis.volist.refresh();
        }
      })
    },
    onCancel() {
    }
  })
}
const copyInfo = ()=>{
  debugger;
  if (insThis.volist.getSelectedRows()>=10 || insThis.volist.getSelectedRows()==0) {
    _this.$Message.warn("请选择10条以内！")
    return
  }

  _this.$openModal(<LeaseCopyCount/>, {
    title:"复制",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      if (component.getData().count>=10 || component.getData().count==0) {
        _this.$Message.warn("请填写10以内！")
        return
      }
      const selectedRows = insThis.volist.getSelectedRows()
      insThis.volist.invoke('copyLease',{dataList:selectedRows,"count":component.getData().count}).then(()=>{
        modal.close();
        insThis.volist.refresh();
        _this.$Message.success(langData.base.app.project.saveSuccess);
      });
    }
  })
}

const downTemplateData = () => {
  _this.$rest.download(`/leasereview/downloadTemplate`, 'get',
      {}, undefined, 'default', 'prod').then(res => {
    _this.$closeLoading()
  })
}

const uploadExcel = ()=>{
  const dateStr = formatDate(new Date(), 'yyyy-MM-dd');
  insThis.volist.exportExcel(true,'回租租赁物详情列表'+dateStr);
}


const isBtnDisabled = (rows) => {
  return rows.length < 1;
}
const choseOne = (rows) => {
  return rows.length != 1;
}

const refresh = () => {
  insThis.volist.refresh();
}

const uploadDataCallback = (status, ret) => {
  if (status === 'done') {
    _this.$closeLoading();
    if (ret.response.data !== '') {
      _this.$Modal.warning({
        title:'导入失败',
        content:ret.response.data,
        onOk:()=>{}
      })
    } else {
      _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
      insThis.volist.refresh()
    }
  }
  if (status === 'error') {
    _this.$closeLoading();
    const a = ret.error.$Message;
    _this.$Message.error(ret.error.message)
    insThis.volist.refresh()
  }
  if(status==='uploading'){
    _this.$openLoading('导入中...')
  }
}
const dataReady = (volist) => {
  insThis.volist = volist;

  insThis.volist.setTableFooter(bodyData => {

    const totalSummarizes = bodyData&& bodyData.totalSummarizes;

    return totalSummarizes ? <tfoot className="summary-footer-new">
    <tr>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header" style={{textAlign: 'center',}}>{"合计"}</td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header">
        <Integer value={totalSummarizes.quantity} reading/>
      </td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header">
        <Currency value={totalSummarizes.buyTotalPrice} decimalDigits={2} reading/>
      </td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header">
        <Currency value={totalSummarizes.discountedTotlePrice} decimalDigits={2} reading/>
      </td>
      <td rowSpan={1} colSpan={1} className="header"></td>
    </tr>
    </tfoot> : null;
  });
}

const refreshAccList = () => {
  nestRef.value.refreshAllSonForm(true);
  nextTick(() => {
    insThis.volist.refresh();
  })
}
//一键收起
const oneClickFoldUpList = (e) => {
  nestRef.value.hideAll();
  state.expand = false
};

const oneClickOpenList=(e)=>{
  nestRef.value.expandAll();
  state.expand = true
}

let allEquipInfoList=[];

//行内的 上传
const uploadRowPhotos=(row)=>{
  let dataList=[];
debugger;
  const photoGroup1={typeName:'整机照',fileList:row.machineList||[]};
  const photoGroup2={typeName:'铭牌照',fileList:row.nameplateList||[]};
  const photoGroup3={typeName:'权属凭证-发票',fileList:row.invoiceList||[]};
  const photoGroup4={typeName:'权属凭证-非发票',fileList:row.noInvoiceList||[]};
  const machinePhotos=[photoGroup1,photoGroup2,photoGroup3,photoGroup4];
  // dataList.push( {contractId:props.contractId,objectId:props.objectId,objectType:props.objectType,taskDefKey:props.taskDefKey,taskName:props.taskName,id:row.acceptEquipId,machineName:row.equipmentName|| row.parent?.equipmentName,specifModel:row.model || row.parent?.model,serialNo:row.serialNo,machinePhotos});
   dataList.push( {objectId:props.params.id,objectType:props.params.objectType,taskDefKey:props.params.taskDefKey,taskName:props.params.taskName,id:row.acceptEquipId,machineName:row.equipmentName|| row.parent?.equipmentName,specifModel:row.model || row.parent?.model,serialNo:row.serialNo,machinePhotos});

  uploadPhotos(dataList);
}

const dragEquipmentImgsRef=ref({});

//上传照片弹层
const uploadPhotos = (dataList) => {
  let path = config.configGateway ? `biz-lease-config`:`config`
  // let path = config.configGateway ? `stg1/biz-lease-config`:`config` //本地stg环境调试时，更换path
  let actionUrl=`${config.baseUrl}/${path}/file/opr/uploadFileToOSSWithFileName`;
  let maxCount=50;
  let upladModal= _this.$openModal(<DragLeaseImgs ref={dragEquipmentImgsRef} successCallBack={props.fileRefresh} dataList={dataList} actionUrl={actionUrl} maxCount={maxCount}></DragLeaseImgs>, {
    title: '批量上传文件',
    width:'1200px',
    height:'80%',
    defaultButton: false,
    footer: [
      <Button
          key="cancel"
          disabled={false}
          loading={false}
          onClick={() => {
            upladModal && upladModal.close();
            props.fileRefresh&&props.fileRefresh()
          }}
      >关闭</Button>
    ],
    onCancel() {
      // insThis.volist.refresh();
      nestRef.value.refreshAllSonForm(true);
      insThis.volist.setSelectedRows([])

    }
  })
}

//#region  图片预览组件的方法

const getFileType = (fileName) => {
  const fileType = fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
  switch (fileType) {
    case 'jpg':
    case 'png':
    case 'jpeg':
    case 'gif':
      return 'image';
    case 'mp4':
    case 'avi':
    case 'wmv':
    case 'mov':
    case 'mkv':
      return 'video';
    case 'pdf':
      return 'pdf';
  }
}

//获取图片网络路径
const getFileUrl = (fileId) => {
  const fileUrl= _this.$rest.getRequestURL(`/file/opr/showFile/${fileId}`,{},'config')
  return fileUrl;
}

//预览照片
const handlePreview = (fileId) => {
  _this.$rest.post('/leasereview/queryEquipImage',{
    followId:props.params.id,
    },undefined,'prod').then(res=>{
    if(res.code='00000000'){
      state.picList=res.data;
      state.picIndex=res.data.findIndex(i=>i.fileId===fileId);
      state.currentPicInfo=res.data[state.picIndex];
      state.currentPicInfo.fileType=getFileType(state.currentPicInfo.fileName.toLowerCase());
      state.currentPicInfo.fileUrl=getFileUrl(state.currentPicInfo.fileId);
      state.visiable=true;
    }
  })

}

const handleCancel = () => {
  state.visiable=false;
}
//#endregion

//修改序列号
const modifySeqno = (acceptEquipId,value,e) => {
  //调用接口,更新字段值
  _this.$rest.post('/leasereview/updateSeqNo', {
    'acceptEquipId':acceptEquipId,
    'seqNo':value,
  },{},'prod').then(res=>{
  }).catch(e=>{
    _this.$Message.error('序列号修改失败');
  })
}



//删除照片
const deletePic = (baseFileId,event) => {

  let url=`/leasereview/deletedAcceptImage`
  _this.$rest.post(url, { objectId:props.params.id,objectType:props.params.objectType, fileIdList:[baseFileId]},{},'prod')
      .then(res => {
        if (res) {
          _this.$Message.success("删除成功");
          event.target.parentElement.remove();
          nestRef.value.refreshAllSonForm(true);
          props.fileRefresh&&props.fileRefresh()
        } else {
          _this.$Message.error(res.msg||'删除失败')
        }
      })
      .catch(error => {
        // 处理异常
      })
}

// const oneClickDownload = () => {
//   _this.$openLoading('下载中...')
//   _this.$rest.download(`/follow/downloadImage/${props.contractId}/${props.contractApplyId}`, 'get',{},{},{},'after').then(res=>{
//     _this.$closeLoading()
//   }).catch(e=>{
//     _this.$Message.error('下载失败');
//     _this.$closeLoading()
//   })
// };

// const refreshAll = () => {
//   insThis.volist.refresh();
//   nestRef.value.refreshAllSonForm(true);
// };




const select = (keyArr,rowArr) =>{
  let selectSonList = insThis.volist.getSonList().filter(i=>keyArr.includes(i.exposed.getParentRecord().equipId))
  selectSonList.forEach(i=>{
    if(i.exposed.getData().length!==i.exposed.getSelectedRows().length){
      i.exposed.setSelectedRows(i.exposed.getData().map(i=>i.acceptEquipId),i.exposed.getData(),i.exposed.getData())

    }
  })
  let unSelectSonList = insThis.volist.getSonList().filter(i=>!keyArr.includes(i.exposed.getParentRecord().equipId))
  unSelectSonList.forEach(i=>{
    if(i.exposed.getData().length===i.exposed.getSelectedRows().length){
      i.exposed.setSelectedRows([])
    }
  })


// if(keyArr.length>0){
// insThis.volist.setSelectedRows([])

// }
}
const sonSelect=(rows)=>{
  if(rows.length===0){
    insThis.volist.setSelectedRows([])
    return
  }
  let selectedRows = insThis.volist.getSelectedRows()||[]
  insThis.volist.getSonList().map(i=>{
    if(i.exposed.getSelectedRows().length>0){
      if(i.exposed.getData().length!==i.exposed.getSelectedRows().length){
        selectedRows = selectedRows.filter(item=>item.equipId!==i.exposed.getParentRecord().equipId)

      }else{
        if(!selectedRows.find(item=>item.equipId===i.exposed.getParentRecord().equipId)){
          selectedRows.push( insThis.volist.getData().find(item=>item.equipId===i.exposed.getParentRecord().equipId))
        }


      }
    }else{
      let parentRecord = i.exposed.getParentRecord();
      selectedRows = selectedRows.filter(i=>i.equipId!==parentRecord.equipId)
    }

  })
  insThis.volist.setSelectedRows(selectedRows)
}

const expandColumnTitle = () =>{
  return <div>123</div>
}
const renderExpandIcon = ({expanded, onExpand, record}) => {
  const onClick = e => {
    e.stopPropagation();
    onExpand(record)
  }
  return expanded ? <MinusSquareOutlined class={'contractAccList-expandicon'} onClick={onClick}/> : <PlusSquareOutlined class={'contractAccList-expandicon'} onClick={onClick}/>
}
const download = (record) => {
  _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${record.fileId}`, 'get', undefined, undefined, undefined, 'config');
}

const render = () => {
  state.bizDirectionBig = props.params.bizDirectionBig;
  let a= !props.param.readOnly || ((props.params.taskDefKey ==='BackLeaseReviewApply_02' || props.params.taskDefKey ==='BackLeaseReviewChange_02') && (props.param.workflowTask.finishTime === null || props.param.workflowTask.finishTime === '') && props.param.workflowTask.assignee === cache.getUser().id);
  const footer=<>
    <Button disabled={state.picIndex==0} loading={false}
            onClick={() => {
              if(state.picIndex>0){
                state.picIndex-=1;    
                 if(state.currentPicInfo.fileType=='pdf'){
                  _this.$Message.info('pdf文件不支持连续预览');                  
                }             
                state.currentPicInfo=state.picList[state.picIndex];
                state.currentPicInfo.fileType=getFileType(state.currentPicInfo.fileName.toLowerCase());
                state.currentPicInfo.fileUrl=getFileUrl(state.currentPicInfo.fileId);
              }
            }}>上一张
    </Button>
    <Button disabled={state.picIndex>=state.picList.length-1} loading={false}
            onClick={() => {
              if(state.picIndex<state.picList.length-1){
                state.picIndex+=1; 
                if(state.currentPicInfo.fileType=='pdf'){
                  _this.$Message.info('pdf文件不支持连续预览');                  
                }
                state.currentPicInfo=state.picList[state.picIndex];
                state.currentPicInfo.fileType=getFileType(state.currentPicInfo.fileName.toLowerCase());
                state.currentPicInfo.fileUrl=getFileUrl(state.currentPicInfo.fileId);
              }
            }}>下一张
    </Button>
    <Button key="cancel" disabled={false} loading={false}
            onClick={() => {
              handleCancel();
            }}>关闭
    </Button></>
  return (
      <div class='contractAccList'>
        <div style={{}}>{state.expand?<MinusSquareOutlined style={{top: '55px'}} class={'contractAccList-icon'} onClick={oneClickFoldUpList}/>:<PlusSquareOutlined style={{top:'55px'}} class={'contractAccList-icon'} onClick={oneClickOpenList}/>}
        </div>
        <NestedDataTable
            // className={'acceptanceListDt'}
            majorKey={'equipId'}
            selectionType={'multiple'}
            params={{
              id: props.params.id
            }}
            expandIcon={renderExpandIcon}
            dataFormId={'backleaser-BackLeaseInfoList'}
            contextPath= {'prod'}
            disIndexColumn={true}
            parentSelectRow={select}
            sonSelectedRow={sonSelect}
            formReady={formReady}
            dataReady={dataReady}
            ref={nestRef}
            defaultExpandAllRows={false}
            reading={props.param.readOnly}
            saveMessageEnable={false}
            sonDataForm={{
              majorKey: 'acceptEquipId',//子表主键
              dataFormId: 'backleaser-AcceptanceSubList',
              contextPath: 'prod',
              selectionType: 'multiple',
              pagination:false,//子列表显示分页控件
              pageSize:0,//不分页
              getParamFunc: (parentRecord) => {
                return {
                  equipId: parentRecord.equipId,
                  id: props.params.id,
                  objectType:props.params.objectType
                }
              },
              columnTemplate: {
                //字典字段
                // acceptResult: (row) => {
                //   return getResult(row.record, row.text);
                // },
                //操作
                operate:(row)=>{
                  if(!props.param.readOnly ||((props.params.taskDefKey ==='BackLeaseReviewApply_02' || props.params.taskDefKey ==='BackLeaseReviewChange_02') && (props.param.workflowTask.finishTime === null || props.param.workflowTask.finishTime === '') && props.param.workflowTask.assignee === cache.getUser().id)){
                    return <a class={'spnUpload'} onClick={(e) => { uploadRowPhotos(row.record) }}>上传</a>
                  }
                  return '';
                },
                machineList: (row) => {
                  if(row.text && row.text.length>0){
                    let vnodeList=[]
                    row.text.forEach((pic,idx)=>{
                      vnodeList.push(<div key={'ml-'+pic.fileId}><a onClick={() => { handlePreview(pic.fileId) }}>{pic.fileName}</a>
                        {!props.param.readOnly || ((props.params.taskDefKey ==='BackLeaseReviewApply_02' || props.params.taskDefKey ==='BackLeaseReviewChange_02') && (props.param.workflowTask.finishTime === null || props.param.workflowTask.finishTime === '') && props.param.workflowTask.assignee === cache.getUser().id)?<Icon type={'gy-delete'} onClick={(e) => { deletePic(pic.fileId,e) }}></Icon>:null}
                        &nbsp;&nbsp;<Icon type='gy-download' onClick={() => download(pic)}/>
                      </div> );
                    })
                    return vnodeList
                  }
                  return '暂无文档';
                },
                nameplateList: (row) => {
                  if(row.text && row.text.length>0){
                    let vnodeList=[]
                    row.text.forEach((pic,idx)=>{
                      vnodeList.push(<div key={'nl-'+pic.fileId}><a onClick={() => { handlePreview(pic.fileId) }}>{pic.fileName}</a>
                        {!props.param.readOnly ||((props.params.taskDefKey ==='BackLeaseReviewApply_02' || props.params.taskDefKey ==='BackLeaseReviewChange_02') && (props.param.workflowTask.finishTime === null || props.param.workflowTask.finishTime === '') && props.param.workflowTask.assignee === cache.getUser().id) ?<Icon type={'gy-delete'} onClick={(e) => { deletePic(pic.fileId,e) }}></Icon>:null}
                        &nbsp;&nbsp;<Icon type='gy-download' onClick={() => download(pic)}/>
                      </div> );
                    })
                    return vnodeList
                  }
                  return '暂无文档';
                },
                invoiceList: (row) => {
                  if(row.text && row.text.length>0){
                    let vnodeList=[]
                    row.text.forEach((pic,idx)=>{
                      vnodeList.push(<div key={'nl-'+pic.fileId}><a onClick={() => { handlePreview(pic.fileId) }}>{pic.fileName}</a>
                        {!props.param.readOnly ||((props.params.taskDefKey ==='BackLeaseReviewApply_02' || props.params.taskDefKey ==='BackLeaseReviewChange_02') && (props.param.workflowTask.finishTime === null || props.param.workflowTask.finishTime === '') && props.param.workflowTask.assignee === cache.getUser().id) ?<Icon type={'gy-delete'} onClick={(e) => { deletePic(pic.fileId,e) }}></Icon>:null}
                        &nbsp;&nbsp;<Icon type='gy-download' onClick={() => download(pic)}/>
                      </div> );
                    })
                    return vnodeList
                  }
                  return '暂无文档';
                },
                noInvoiceList: (row) => {
                  if(row.text && row.text.length>0){
                    let vnodeList=[]
                    row.text.forEach((pic,idx)=>{
                      vnodeList.push(<div key={'nl-'+pic.fileId}><a onClick={() => { handlePreview(pic.fileId) }}>{pic.fileName}</a>
                        {!props.param.readOnly ||((props.params.taskDefKey ==='BackLeaseReviewApply_02' || props.params.taskDefKey ==='BackLeaseReviewChange_02') && (props.param.workflowTask.finishTime === null || props.param.workflowTask.finishTime === '') && props.param.workflowTask.assignee === cache.getUser().id) ?<Icon type={'gy-delete'} onClick={(e) => { deletePic(pic.fileId,e) }}></Icon>:null}
                        &nbsp;&nbsp;<Icon type='gy-download' onClick={() => download(pic)}/>
                      </div> );
                    })
                    return vnodeList
                  }
                  return '暂无文档';
                },
                seqno:(row)=>{
                  //customCell
                  return (
                      props.param.readOnly? row.text :
                          <Text
                              {...filterProps(props, ['onBlur'])}
                              value={row.text} onBlur={(value,$event)=>modifySeqno(row.record.acceptEquipId,value,$event)}></Text>
                  )
                },
              }
            }}
        />
        <Modal
            title={`预览图片-${state.currentPicInfo ?state.currentPicInfo.fileName:''}-(${state.picIndex+1}/${state.picList.length})`}
            open={state.visiable}
            closable={true}
            width='80%'
            footer={footer}
            onCancel={handleCancel}
            height='840px'
            class='picBoxModal'>
           { state.currentPicInfo.fileType =='image' && <div style={{display:'flex',justifyContent:'center'}}><Image src={state.currentPicInfo.fileUrl||''} style={{maxWidth:'850px',height:'500px',objecFit:'cover'}} /></div> }
           { state.currentPicInfo.fileType =='video' && <VideoPlayer videoUrl={state.currentPicInfo.fileUrl||''}  height={500} width={850} /> }
           { state.currentPicInfo.fileType =='pdf' && <PDFViewerCase param={{fileName:state.currentPicInfo.fileName,fileUrl:state.currentPicInfo.fileUrl ||'',offsetTop:260}} /> }
        </Modal>
      </div>

  )
}
</script>
<style lang="less">
.contractAccList{

  position: relative;
  .ant-table-cell:has(.contractAccList-expandicon) {
    text-align: center;
  }
  &-icon{
    color:rgba(0,0,0,0.90);
    font-size:18px;
    position: absolute;
    //top: 55px !important;
    left: 31px;
    cursor: pointer;
    z-index: 10;
  }
  &-expandicon {
    color:rgba(0,0,0,0.90);
    font-size:18px;
  }
  .spnDelMachinePic{
    padding-left: 8px;
  }
  .picBoxModal{
    .ant-modal-content{
      height: 100%;
    }
    .ant-modal-content .ant-modal-body {
      padding: 0 12px;
      height: calc(100% - 109px);
      justify-content: center;
      display: flex;
      align-items: center;
      overflow: scroll;
    }
    .ant-modal-footer {
      height: 40px !important;
    }
  }

  //控制子表自定义样式
  .ant-table-wrapper .ant-table.ant-table-small .ant-table-tbody .ant-table-wrapper:only-child .ant-table {

    .ant-table-thead{
      tr th{
        background:#D9EAFF !important;
        color: rgba(0,0,0,0.90) !important;
        line-height: 22px;
        font-weight: 400 !important;
      }
    }

    //控制子表单元格中的input框的长度
    td.ant-table-cell{
      input[type='text']{
        min-width: 150px;
      }
    }

  }
  .ant-table-expand-icon-col{
    min-width: 48px;
  }
}
</style>
