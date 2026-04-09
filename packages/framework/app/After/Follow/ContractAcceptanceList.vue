<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import config from '@/lib/config'
import {DataTable, DragEquipmentImgs, Integer, NestedDataTable,Currency} from "@amix/components";
import { Image,Button } from 'ant-design-vue';
import ContractAcceptanceRecordList from "./ContractAcceptanceRecordList.vue";
import ContractAcceptanceRecordInfo from "./ContractAcceptanceRecordInfo.vue";
import { Modal} from 'ant-design-vue'
import {cache, objectFuncs} from "@amix/tools"
import { MinusSquareFilled, MinusSquareOutlined, PlusSquareOutlined } from '@ant-design/icons-vue';
import { truncateString } from '@/utils/functions';
 
const {filterProps} = objectFuncs

const props = defineProps({
  contractApplyId: String,
  contractId: String,
  readOnly: Boolean,
  updateInfo:Function,
  objectId: String,
  objectType: String,
  fileRefresh:Function,
  taskName:String,
  taskDefKey:String,
  showSupplybizType:Boolean,
  showSupply:Boolean
})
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
  open:false
})
const formReady = (volist) => {
  insThis.volist = volist;
  if(!props.readOnly){
    insThis.volist.addButton([
      {
        name: "通过",
        onClick: confirmApproved,
        type:'primary',
      },
      {
        name: "不通过",
        type:'primary',
        onClick: notApproved,
      },
      {
        type:'primary',
        name: "免除验收",
        onClick: confirmNoAcceptance,
      }
    ]);
    if(props.taskDefKey === 'FollowMattersFlow_01'){
      insThis.volist.addButton([
        {
          name: "批量上传照片",
          type: "primary",
          onClick: batchUploadPhotos,
        },
        {
          name: "退回至小程序",
          onClick: returnApplet,
        },
        {
          name: "收回小程序",
          onClick: withdrawApplet,
        }
      ]);
    }
  }
  insThis.volist.addButton([
    {
      name: "一键下载",
      onClick: oneClickDownload,
    },
    {
      name: "查看历史意见",
      onClick: oneClickHistory,
    },
  ]);
  insThis.volist.setColumnTemplate('acceptResult', (text, record) => getResult(record, text))

};

const dataReady = (volist) => {
  insThis.volist = volist;
  if (props.showSupply){
    insThis.volist.setColumnVisible("unitPrice", true);
    insThis.volist.setColumnVisible("totalPrice", true);
    insThis.volist.setColumnVisible("buyUnitPrice", false);
    insThis.volist.setColumnVisible("buyTotalPrice", false);
  }else {
    insThis.volist.setColumnVisible("unitPrice", false);
    insThis.volist.setColumnVisible("totalPrice", false);
    insThis.volist.setColumnVisible("buyUnitPrice", true);
    insThis.volist.setColumnVisible("buyTotalPrice", true);
  }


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
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header">
        <Integer value={totalSummarizes.quantity} reading/>
      </td>
      <td rowSpan={1} colSpan={1} className="header">
        {props.showSupply?
        <Currency value={totalSummarizes.totalPrice} decimalDigits={2} reading/>
        :
        <Currency value={totalSummarizes.buyTotalPrice} decimalDigits={2} reading/>}
      </td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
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

const confirmApproved = () => {
  let childIds = []
  let parentIds = []
  insThis.volist.getSonList().map(i=>i.exposed.getSelectedRows().map(i=>{
    parentIds.push(i.equipId)
    childIds.push(i.acceptEquipId)
  }))
  let allSelctedRows = insThis.volist.getAllSelectedRows();
  if (allSelctedRows.length === 0&&childIds.length===0) {
    _this.$Message.error("请选择需要操作的数据！");
    return;
  }
  allSelctedRows.filter(it=>!it.parent).map(it=>{
    parentIds.push(it.equipId)
  });
  if (props.showSupply) {
    // 业务类型为直租或形回时（含直租(不动产)、直租(有形动产)-内贸、直租(有形动产)-外贸、形回(有形动产)-有票、形回(有形动产)-无票）序列号必填
    const roles = _this.$cache.getUser().roles;
    let flag = false;
    if  (roles) {
      roles.forEach(function(item) {
        if (item.code === 'R0512' || item.code === 'R0511' || item.code === 'R0510') {
          flag = true;
        }
      })
    }
    // 当商务经理点击【通过】按钮时
    if (props.taskDefKey == 'FollowMattersFlow_03' || flag) {
      _this.$rest.post('/follow/checkEquipInfo', {'equipIdList':parentIds, 'acceptEquipIdList':childIds, 'contractId':props.contractId, 'showSupply':props.showSupply, 'showSupplybizType':props.showSupplybizType},{},'after').then((res) => {
        if (res && res.code === '00000000' && res.data) {
          _this.$Message.error(res.data);
          return;
        } else {
          _this.$rest.post('/follow/hasReturnApplet', {
            'equipIdList':parentIds,
            'acceptEquipIdList':childIds,
            'contractId':props.contractId
          },{},'after').then(result => {
            if(result.data != null){
              _this.$Message.error("序号（"+ result.data +"）的租赁物已退回小程序，请收回后操作！");
              return;
            } else {
              approved();
            }
          }).catch(err => {
            if (err) {
              _this.$Message.error(err.message);
            }
          });
        }
      })
    } else {
      _this.$rest.post('/follow/hasReturnApplet', {
        'equipIdList':parentIds,
        'acceptEquipIdList':childIds,
        'contractId':props.contractId
      },{},'after').then(result => {
        if(result.data != null){
          _this.$Message.error("序号（"+ result.data +"）的租赁物已退回小程序，请收回后操作！");
          return;
        } else {
          approved();
        }
      }).catch(err => {
        if (err) {
          _this.$Message.error(err.message);
        }
      });
    }
  } else {
    _this.$rest.post('/follow/hasReturnApplet', {
      'equipIdList':parentIds,
      'acceptEquipIdList':childIds,
      'contractId':props.contractId
    },{},'after').then(result => {
      if(result.data != null){
        _this.$Message.error("序号（"+ result.data +"）的租赁物已退回小程序，请收回后操作！");
        return;
      } else {
        approved();
      }
    }).catch(err => {
      if (err) {
        _this.$Message.error(err.message);
      }
    });
  }
};

const approved = () => {
  let allSelctedRows = insThis.volist.getAllSelectedRows();
  let childIds = []
  insThis.volist.getSonList().map(i=>i.exposed.getSelectedRows().map(i=>{
    childIds.push(i.acceptEquipId)
  }))
  const parentIds = allSelctedRows.filter(it=>!it.parent).map(it=>it.equipId);
  _this.$rest.post('/follow/updateAcceptResult', {
    'acceptResult':'Pass',
    'equipIdList':parentIds,
    'acceptEquipIdList':childIds,
    'contractApplyId':props.contractApplyId,
    'contractId':props.contractId
  },{},'after').then(result => {
    if(result.data){
      _this.$Message.success('更新成功');
      props.updateInfo && props.updateInfo()
      refreshAccList()
    }
  }).catch(err => {
    if (err) {
      _this.$Message.error(err.message);
    }
  });
};

const notApproved = () => {
  let allSelctedRows = insThis.volist.getAllSelectedRows();
  let childIds = []
  insThis.volist.getSonList().map(i=>i.exposed.getSelectedRows().map(i=>{
    childIds.push(i.acceptEquipId)
  }))
  if (allSelctedRows.length === 0&&childIds.length===0) {
    _this.$Message.error("请选择需要操作的数据！");
    return;
  }
  const parentIds = allSelctedRows.filter(it=>!it.parent).map(it=>it.equipId);
  _this.$rest.post('/follow/hasReturnApplet', {
    'equipIdList':parentIds,
    'acceptEquipIdList':childIds,
    'contractId':props.contractId
  },{},'after').then(result => {
    if(result.data != null){
      _this.$Message.error("序号（"+ result.data +"）的租赁物已退回小程序，请收回后操作！");
      return;
    } else {
      _this.$openModal(<ContractAcceptanceRecordInfo acceptResult='NoPass' equipIdList={parentIds} acceptEquipIdList={childIds} contractApplyId={props.contractApplyId} contractId={props.contractId} />, {
        title: '审核意见维护',
        defaultButton: true,
        onOk: (modal, component, btn) => {
          component.notApproved((value) => {
            if (value.data) {
              modal.close();
              props.updateInfo && props.updateInfo()
              refreshAccList();
            } else {
              btn.setLoading(false);
            }
          });
        },
        onCancel: () => {
        }
      });
    }
  }).catch(err => {
    if (err) {
      _this.$Message.error(err.message);
    }
  });
};
const confirmNoAcceptance = () => {
  let allSelctedRows = insThis.volist.getAllSelectedRows();
  let childIds = []
  insThis.volist.getSonList().map(i=>i.exposed.getSelectedRows().map(i=>{
    childIds.push(i.acceptEquipId)
  }))
  if (allSelctedRows.length === 0&&childIds.length===0) {
    _this.$Message.error("请选择需要操作的数据！");
    return;
  }
  const parentIds = allSelctedRows.filter(it=>!it.parent).map(it=>it.equipId);
  _this.$rest.post('/follow/hasReturnApplet', {
    'equipIdList':parentIds,
    'acceptEquipIdList':childIds,
    'contractId':props.contractId
  },{},'after').then(result => {
    if(result.data != null){
      _this.$Message.error("序号（"+ result.data +"）的租赁物已退回小程序，请收回后操作！'");
      return;
    } else {
      noAcceptance();
    }
  }).catch(err => {
    if (err) {
      _this.$Message.error(err.message);
    }
  });
};
const noAcceptance = () => {
  let allSelctedRows = insThis.volist.getAllSelectedRows();
  let childIds = []
  insThis.volist.getSonList().map(i=>i.exposed.getSelectedRows().map(i=>{
    childIds.push(i.acceptEquipId)
  }))
  if (allSelctedRows.length === 0&&childIds.length===0) {
    _this.$Message.error("请选择需要操作的数据！");
    return;
  }
  const parentIds = allSelctedRows.filter(it=>!it.parent).map(it=>it.equipId);
  _this.$rest.post('/follow/updateAcceptResult', {
    'acceptResult':'NoAccept',
    'equipIdList':parentIds,
    'acceptEquipIdList':childIds,
    'contractApplyId':props.contractApplyId,
    'contractId':props.contractId
  },{},'after').then(result => {
    if(result.data){
      _this.$Message.success('更新成功');
      props.updateInfo && props.updateInfo()     
      refreshAccList()
    }
  });
};

let allEquipInfoList=[];
const queryFollowAcceptEquipInfo = async () => {
  return new Promise((resolve,reject)=>{
     _this.$rest.post('/follow/queryFollowAcceptEquipInfo', {contractApplyId:props.contractApplyId, contractId:props.contractId},{},'after')
    .then(res => {
      if (res) {
        allEquipInfoList=res.data;
        resolve()
      } else {
        reject()
          _this.$Message.error(langData.base.appframe.common.saveFailed)
      }
    })
    .catch(e => {
      reject()
      _this.$Message.error(e.message)
    })
  })
 
}

//批量上传照片
const batchUploadPhotos = async () => {
  let allSelctedRows = []
  insThis.volist.getSonList().map(i=>i.exposed.getSelectedRows().sort((a,b)=>a.serialNo-b.serialNo).map(i=>{
    allSelctedRows.push(i)
  }))

  let dataList=[]; 
  //用户没有选择数据的时候，查当前页所有的数据
  if(!allSelctedRows || allSelctedRows.length==0){
    try{
      await queryFollowAcceptEquipInfo();    
    allSelctedRows=allEquipInfoList;
    }catch(e){
      return
    }
   
  }

  let passFlag = false
  allSelctedRows.forEach((row,key)=>{
    if(row.acceptResult === 'Pass' || row.backFlag === 'Y'){
      passFlag = true;
    }
  })
  if(passFlag){
    _this.$Message.error('通过及退回小程序的租赁物不可编辑!')
    return;
  }else {
    allSelctedRows.forEach((row,key)=>{
      const photoGroup1={typeName:'整机照',fileList:row.machineList||[]};
      const photoGroup2={typeName:'铭牌照',fileList:row.nameplateList||[]};
      const machinePhotos=[photoGroup1,photoGroup2];
      dataList.push( {contractId:props.contractId,objectId:props.objectId,objectType:props.objectType,taskDefKey:props.taskDefKey,taskName:props.taskName,id:row.acceptEquipId,machineName:row.equipmentName|| row.parent?.equipmentName,specifModel:row.model || row.parent?.model,serialNo:row.serialNo,machinePhotos,backFlag:row.backFlag});
    })

    uploadPhotos(dataList);
  }
};

//行内的 上传
const uploadRowPhotos=(row)=>{
    let dataList=[];

    const photoGroup1={typeName:'整机照',fileList:row.machineList||[]};
    const photoGroup2={typeName:'铭牌照',fileList:row.nameplateList||[]};
    const machinePhotos=[photoGroup1,photoGroup2];

    dataList.push( {contractId:props.contractId,objectId:props.objectId,objectType:props.objectType,taskDefKey:props.taskDefKey,taskName:props.taskName,id:row.acceptEquipId,machineName:row.equipmentName|| row.parent?.equipmentName,specifModel:row.model || row.parent?.model,serialNo:row.serialNo,machinePhotos});

    uploadPhotos(dataList);
}

const dragEquipmentImgsRef=ref({});

//上传照片弹层
const uploadPhotos = (dataList) => {
  let path = config.configGateway ? `biz-lease-config`:`config`   
  // let path = config.configGateway ? `stg1/biz-lease-config`:`config` //本地stg环境调试时，更换path
  let actionUrl=`${config.baseUrl}/${path}/file/opr/uploadFileToOSSWithFileName`;
  let maxCount=4;
  let upladModal= _this.$openModal(<DragEquipmentImgs ref={dragEquipmentImgsRef} successCallBack={props.fileRefresh} dataList={dataList} actionUrl={actionUrl} maxCount={maxCount}></DragEquipmentImgs>, {
        title: '批量上传照片',
        width:'900px',
        defaultButton: false,
        footer: [
          <Button         
            key="cancel"
            disabled={false}
            loading={false}
            onClick={() => {
              upladModal && upladModal.close();
              // props.fileRefresh&&props.fileRefresh()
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

  //获取图片网络路径
  const getFileUrl = (fileId) => {
    const fileUrl= _this.$rest.getRequestURL(`/file/opr/showFile/${fileId}`,{},'config')
    return fileUrl;
  }

  //预览照片
  const handlePreview = (fileId) => {
  _this.$rest.post('/follow/queryEquipImage',{
    followId:props.objectId,
    contractId:props.contractId},undefined,'after').then(res=>{
    if(res.code='00000000'){
      state.picList=res.data;
      state.picIndex=res.data.findIndex(i=>i.fileId===fileId);
      state.currentPicInfo=res.data[state.picIndex];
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
  _this.$rest.post('/follow/updateSeqNo', {
    'acceptEquipId':acceptEquipId,
    'seqNo':value,
    'contractId':props.contractId,
    'contractApplyId':props.contractApplyId
  },{},'after').then(res=>{
    if(res.code='00000000' && res.data){
      e.target.parentElement.style.borderColor='#d9d9d9';
    } else if(res.code='-1'){  
      e.target.parentElement.style.borderColor='red';    
      _this.$Message.error(res.msg);
    }
  })
}

const modifyExpirationDate = (acceptEquipId,producerDate,expiryDate)=>{
  _this.$rest.post('/follow/updateExpirationDate', {'acceptEquipId':acceptEquipId, 'producerDate':producerDate,'expiryDate':expiryDate,
    'contractId':props.contractId,'contractApplyId':props.contractApplyId},{},'after').then(res=>{
    if(res.code == '00000000' && res.data){
      nestRef.value.refreshAllSonForm(true);
    }
  }).catch(error=>{
    _this.$Message.error(error.message)
  })
}

//删除照片
const deletePic = (baseFileId,event) => {
  let url=`/follow/deletedAcceptImage`
  _this.$rest.post(url, {contractId:props.contractId, objectId:props.objectId,objectType:props.objectType, fileIdList:[baseFileId]},{},'after')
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

const oneClickDownload = () => {
  _this.$openLoading('下载中...')
  _this.$rest.download(`/follow/downloadImage/${props.contractId}/${props.contractApplyId}`, 'get',{},{},{},'after').then(res=>{
    _this.$closeLoading()
  }).catch(e=>{
    _this.$Message.error('下载失败');
    _this.$closeLoading()
  })
};

const refreshAll = () => {
  insThis.volist.refresh();
  nestRef.value.refreshAllSonForm(true);
};

const returnApplet = () => {
  _this.$openLoading('退回中...')
  _this.$rest.post('/follow/returnApplet', {
    'contractId':props.contractId,
    'contractApplyId':props.contractApplyId
  },{},'after').then(res => {
    _this.$closeLoading()
    if(res.data){
      _this.$Message.success('退回成功');
      refreshAccList();
    } else {
      _this.$Message.error(res.msg);
    }
  }).catch(e=>{
    _this.$closeLoading()
    _this.$Message.error('退回失败');
  })
};

const withdrawApplet = () => {
  _this.$openLoading('收回中...')
  _this.$rest.post('/follow/withdrawApplet', {
    'contractId':props.contractId,
    'contractApplyId':props.contractApplyId
  },{},'after').then(res => {
    _this.$closeLoading()
    if(res.data){
      _this.$Message.success('收回成功');
      refreshAccList();
    } else {
      _this.$Message.error(res.msg);
    }
  }).catch(e=>{
    _this.$closeLoading()
    _this.$Message.error('收回失败');
  })
};

const oneClickHistory = () => {
  const childIds =[]
  insThis.volist.getSonList().map(i=>i.exposed.getSelectedRows().map(i=>{
    childIds.push(i.acceptEquipId)
  }))
  if (childIds.length != 1) {
    _this.$Message.error('请选择一条租赁物明细');
    return;
  }

  _this.$openModal(<ContractAcceptanceRecordList acceptEquipId={childIds[0]} contractId={props.contractId}/>, {
    title: '查看历史意见',
    defaultButton: false
  });

};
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
const getResult = (record, text) => {
  switch (record.acceptResult) {
    case 'Pass':
      return <span style={{color: 'rgba(0,180,42,0.90)'}}>{text}</span>
    case 'NoPass':
      return <span style={{color: 'rgba(245,63,63,0.90)'}}>{text}</span>
    default: 
      return <span style={{color: 'rgba(0,0,0,0.90)'}}>{text}</span>
  }
}
const render = () => {
  const footer=<>
     <Button disabled={state.picIndex==0} loading={false} 
      onClick={() => {   
        if(state.picIndex>0){
          state.picIndex-=1;       
          state.currentPicInfo=state.picList[state.picIndex];       
        }               
      }}>上一张
    </Button>    
    <Button disabled={state.picIndex>=state.picList.length-1} loading={false} 
      onClick={() => {         
        if(state.picIndex<state.picList.length-1){
          state.picIndex+=1;    
          state.currentPicInfo=state.picList[state.picIndex];         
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
        <div style={{}}>{state.expand?<MinusSquareOutlined style={{top:state.open?'137px':'55px'}} class={'contractAccList-icon'} onClick={oneClickFoldUpList}/>:<PlusSquareOutlined style={{top:state.open?'137px':'55px'}} class={'contractAccList-icon'} onClick={oneClickOpenList}/>}
        </div>
        <NestedDataTable
            adBtnOnChange={(open)=>{
              console.log(open)
              state.open= open
            }}
            // className={'acceptanceListDt'}
            majorKey={'equipId'}
            selectionType={'multiple'}
            params={{
              contractApplyId: props.contractApplyId,
              contractId: props.contractId
            }}
            expandIcon={renderExpandIcon}
            dataFormId={'follow-AcceptanceList'}
            contextPath= {'after'}
            disIndexColumn={true}
            parentSelectRow={select}
            sonSelectedRow={sonSelect}
            formReady={formReady}
            dataReady={dataReady}
            ref={nestRef}
            defaultExpandAllRows={false}
            reading={props.readOnly}
            saveMessageEnable={false}
            sonDataForm={{              
              majorKey: 'acceptEquipId',//子表主键
              dataFormId: 'follow-AcceptanceSubList',
              contextPath: 'after',
              selectionType: 'multiple',
              pagination:false,//子列表显示分页控件
              pageSize:0,//不分页
              getParamFunc: (parentRecord) => {   
                return {
                  equipId: parentRecord.equipId,
                  contractId: props.contractId
                }
              },     
              columnTemplate: {
                //字典字段
                acceptResult: (row) => {
                  return getResult(row.record, row.text);
                },
                backFlag: (row) => {
                  return row.text;
                },
                //操作
                operate:(row)=>{
                  if(!props.readOnly && props.taskDefKey.endsWith("_01") && row.record.acceptResult != 'Pass' && row.record.backFlag != 'Y'){
                    return <a class={'spnUpload'} onClick={(e) => { uploadRowPhotos(row.record) }}>上传</a>
                  }
                  return '';
                },
                machineList: (row) => {  
                    if(row.text && row.text.length>0){
                        let vnodeList=[]
                        row.text.forEach((pic,idx)=>{
                            vnodeList.push(<div key={'ml-'+pic.fileId}><a onClick={() => { handlePreview(pic.fileId) }}>{pic.fileName}</a>
                              {!props.readOnly && props.taskDefKey.endsWith("_01") && row.record.acceptResult != 'Pass' && row.record.backFlag != 'Y'?<Icon type={'gy-delete'} onClick={(e) => { deletePic(pic.fileId,e) }}></Icon>:null}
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
                              {props.readOnly || row.record.acceptResult === 'Pass' || row.record.backFlag === 'Y'?null:<Icon type={'gy-delete'} onClick={(e) => { deletePic(pic.fileId,e) }}></Icon>}
                              &nbsp;&nbsp;<Icon type='gy-download' onClick={() => download(pic)}/>      
                              </div> );
                        })
                        return vnodeList                      
                    }
                    return '暂无文档';
                },
                opinionManager: (row) => {
                  let {truncatedStr,showTooltip} = truncateString(row.text)
                  if (!showTooltip) return row.text;
                  return (
                    <Tooltip title={row.text}>
                      {truncatedStr}
                    </Tooltip>
                  )
                },
                seqno:(row)=>{
                  //customCell
                  return (
                  props.readOnly? row.text :
                  <Text
                  {...filterProps(props, ['onBlur'])}
                  value={row.text} onBlur={(value,$event)=>modifySeqno(row.record.acceptEquipId,value,$event)}></Text>
                  )
                },
                producerDate:(row)=>{
                  return (props.readOnly? row.text : <DatePicker style= {{ width: '120px'}}
                    value={row.text} onChange={(value)=>modifyExpirationDate(row.record.acceptEquipId,value,row.record.expiryDate)}></DatePicker>
                  )
                },
                expiryDate:(row)=>{
                  return (props.readOnly? row.text : <Text dataType={'integer'} style= {{ width: '120px'}}  {...filterProps(props, ['onBlur'])}
                    value={row.text} onBlur={(value)=>modifyExpirationDate(row.record.acceptEquipId,row.record.producerDate,value)}></Text>
                  )
                },
                expirationDate:(row)=>{return (props.readOnly? row.text : <DatePicker style= {{ width: '120px'}} reading = {true} value={row.text}></DatePicker>)}
              }
            }}
        />
      <Modal
        title={`预览图片-${state.currentPicInfo ?state.currentPicInfo.fileName:''}-(${state.picIndex+1}/${state.picList.length})`}      
        open={state.visiable}
        closable={true}     
        width='600px'
        footer={footer}
        onCancel={handleCancel}
        height='840px'
        class='picBoxModal'>    
         {state.currentPicInfo?  <div style={{display:'flex',justifyContent:'center'}}><Image src={getFileUrl(state.currentPicInfo.fileId)||''} style={{maxWidth:'850px',height:'500px',objecFit:'cover'}} /></div>:''}     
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
    top: 55px;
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
