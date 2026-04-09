<template>
    <component :is="_renderDetector"/>

  <div class="handle">
    <template v-if="state.limitWay == '1'">
      <component :is="_breakLimtFileList"/>
    </template>
    <template v-if="state.limitWay == '3'">
      <component :is="_busBreakLimtList"/>
    </template>
    <!-- 下拉多选 :options="tool.getOptions(subMenu.dataName,subMenu.dataValueList)"-->
    <template v-else>
    </template>
  </div>

</template>
<script setup lang="jsx">
import { get } from '../rest'
import * as rest from '../rest'
import {post} from '../rest'
import { Radio, RadioGroup, Select, Spin } from 'ant-design-vue' 
import UnPass from '../../../framework/public/icon/unpass.svg'
import  specialApprovalList from '../../../framework/app/Mid/Contract/Business/SpecialApprovalList/index.vue';
import {DetailInfo, RadioBox} from "@amix/components"

import { getComponentLangData } from '../../utils/lang';
import { DataTable,Upload } from '..';
import SupplierSelectList from "@amix/framework/app/Pre/DiffPricing/SupplierSelectList.vue";
const { _prefix } = inject('GLOBAL_CONFIG', {})
const COMPONENT_NAME = 'RoBreakLimits'
defineOptions({
  name: COMPONENT_NAME,
})
const props = defineProps({
  //检测未通过的项
  blocks: {
    type:Array
  }  ,
  objectId:String,
  objectType:String,
  procId:String,
  close:Function,
  readOnly:Boolean,
  limitWay:String,
})
console.log(props,'123')
const state = reactive({
  blocks: props.blocks,
  result: false,
  done: false,
  flag: false,
  limitWay:props.limitWay||'1',
  readOnly:false,
  loading:false,
})

const { proxy } = getCurrentInstance()
const _this = proxy
let breakLimitsThis = {}
breakLimitsThis.errInfo = []
breakLimitsThis.errItem = []
breakLimitsThis.items = []
//todo 是否允许突破限制
const columns = [
    {
      title:'探测项',
      dataIndex:'itemName',
      key:'itemName',
      width:250,
      customRender:({text,record,index,column})=>{
        return <div style={{display:'flex',alignItems:'center',width:'250px'}}>{text||'-'}</div>
      }
    },{
      title:'探测结果',
      dataIndex:'itemStatus',
      key:'itemStatus',
      width:100,
      customRender:({text,record,index,column})=>{
        return <div style={{display:'flex',alignItems:'center',width:'100px'}}><img src={UnPass} style={{ fontSize: '20px',marginRight:'2px' }}/><span>未通过</span></div>
      }
    },{
      title:'是否允许突破限制',
      dataIndex:'breakLimit',
      key:'breakLimit',
      width:150,
      customRender:({text,record,index,column})=>{
        return <div style={{display:'flex',alignItems:'center',width:'100px'}}>{!record.breakLimit?'是':record.breakLimit=='Y'?'是':'否'}</div>
      }
    },{
      title:'是否申请突破',
      dataIndex:'applyBreakLimit',
      key:'applyBreakLimit',
      width:120,
      customRender:({text,record,index,column})=>{
        if(!record.applyBreakLimit){
          return '是'
        }
        if(props.readOnly){
          return record.applyBreakLimit=='Y'?'是':'否'
        }
        return '是'
        // return <Select style={{width:'100px'}} value={'Y'} readOnly= {true} options={[{value:'Y',label:'是'},{value:'N',label:'否'}]} placeholder={'请选择'} onChange={(e)=>{changeBreakLimit(e,record,index)}}></Select>
      }
    },{
      title:'说明',
      dataIndex:'messageResults',
      key:'messageResults'
    }
]

//切换:是否申请突破限制
const changeBreakLimit = (e,record,index) => {
    // state.blocks[record.inBlockIndex].items.filter(it=>it.itemCode==record.itemCode)[0].applyBreakLimit=e;
  state.blocks && state.blocks.forEach(block=>{
    let currentItem=null;
    let currentItemArr=block.items.filter(it=>it.itemCode==record.itemCode);
    if(currentItemArr && currentItemArr.length>0){
      currentItem=currentItemArr[0];
      currentItem.applyBreakLimit=e;
    }
  })
}

onMounted(()=>{

})
let blockTable = (block)=>{

  return(
  <Table
    columns={columns}
    dataSource={block}
    pagination={false}
    bordered
  />
  )
}

const uploadFile = () => {

}

const removeFile = (record) => {
  const selected = breakLimitsThis['workflow-BreakLimtFileList'].getSelectedRows();
  debugger;
  if (selected.length > 0 && selected.length === 1) {
    record = selected[0];
  }
  debugger;
  _this.$Modal.confirm({
    title: '提示',
    content: '是否确认删除？',
    okText: '确定',
    onOk: () => {
      breakLimitsThis['workflow-BreakLimtFileList'].deleteRows([record]).then((res) => {
        nextTick(()=>{
          breakLimitsThis['workflow-BreakLimtFileList'].refresh();
        })
      });

    }
  });
}

const saveBreakApply = (cb) => {
  if(!state.loading){
  state.loading = true
  let blocks = state.blocks;
  let items = blocks.flatMap(block => block.items);
  let allbreak = true;
  for (let i = 0; i < items.length; i++) {
    let messageResults = items[i].messageResults;
    if ("Y" !== items[i].applyBreakLimit) {
      allbreak = false;
    }
    if (messageResults !== undefined && messageResults !== null && messageResults.length > 0) {
      items[i].messageResults = items[i].messageResults[0];
    }
  }

  if(state.limitWay == '1'){
    let fileData =breakLimitsThis['workflow-BreakLimtFileList'].getData();
    if(fileData==undefined||fileData==null||fileData.length == 0){
      _this.$Message.error("申请突破资料为空！");
      return;
    }
  }
  if (state.limitWay == '3'){
    let specialData =breakLimitsThis['business-BusBreakLimtList'].getData();
    if(specialData==undefined||specialData==null||specialData.length == 0){
      _this.$Message.error("申请突破资料为空！");
      return;
    }
  }
  const params = {
    breakItemList: items,
    applyType: state.limitWay,
    procId: props.procId,
    applyId:props.objectId
  }
  rest.post(`/detector/saveBreakInfo`, params, undefined, 'config').then((value) => {
    //如果 全部选择了申请突破 为是则通过风险探测，否则则不通过
    props.close&&props.close()
    cb && cb(value)
    state.loading = false;
  }).catch((error) => {
    state.loading = false;
    _this.$Message.error(error.message);
  });
  }
  

}


// 上传回调
const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    _this.$Message.info('上传成功')
    breakLimitsThis['workflow-BreakLimtFileList'].refresh();
  } else {
    // _this.$Message.error('上传失败')
  }
}

const listFormReady = (voList,key) => {
  breakLimitsThis[key]=voList;
 // breakLimitsThis.voList=voList;
  if(!props.readOnly) {
    breakLimitsThis[key].addButton([
      {
        name: "新增",
        type: "primary",
        onClick: (val) => newAdd(breakLimitsThis[key]),
      },
      {
        name: "删除",
        type: "primary",
        selectBind: true,
        // permissionCode: 'D311',
        onClick: (val) => deleteItem(breakLimitsThis[key]),
      }
    ]);
  }

  breakLimitsThis[key].setColumnTemplate("procId", (text, record, i) => {
    return <a onClick={() => openEditView(record)}>{text}</a>;
  });

}

const openEditView = (row) =>{
  breakLimitsThis['business-BusBreakLimtList']
      .invoke("getTaskId", {id: row.specialApprovalId})
      .then((data) => {
        if (data && data.taskId) {
          if (data.type ==='todo'){
            _this.$flexTabs.open(
                "商务特批流程详情",
                "Mid/Contract/Business/SpecialApprovalList/SpecialApprovalApplyProcessor",
                {
                  record: {
                    taskId: data.taskId,
                  },
                }
            );
          }else {
            _this.$flexTabs.open(`${row.describeText}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
              record: {
                procDefKey: "BusSpecialApprovalFlow",
                taskId: data.taskId
              },
              preId:  _this.$param().__id,
              contextPath: "SpecialApprovalApplyProcessor"
            })
          }

        }
      })
      .catch((error) => {
        _this.$Message.error(error.message);
      });
}


const deleteItem = (val) => {
  debugger;
  const rows = val.getSelectedRows();
  if (rows.length === 0) {
    _this.$Message.warn("请选择需要删除的关联商务事项！")
    return;
  }
  const ids = [];
  rows.map(item => {
    ids.push(item.id);
  })

  val.invoke('deleteSpecialApproval', {ids: ids, objectId: props.objectId}).then(() => {
    _this.$Message.success("删除成功！")
    val.refresh()
  }).catch(e => {
    _this.$Message.error("删除异常！")
  })
}

const _breakLimtFileList = () => {
  return (<>
    <div className={`${_prefix}-breaklimit-container-title`} style={{borderBottom: '#e6e6e6 solid 1px'}}>
      <span className={`${_prefix}-breaklimit-container-title-hLine`}/>
      <span style={{display: 'block'}}
            className={`${_prefix}-breaklimit-container-title-text`}>文件资料</span>
    </div>

    {
      <DataTable
          dataFormId='workflow-BreakLimtFileList'
          formReady={(dt)=>formReady(dt, 'workflow-BreakLimtFileList')}
          // requestData={false}
          params={{objectId: props.objectId , objectType: "breakApplyFile"}}
          disableAutoScroll={true}
          contextPath={'config'}
      >
      </DataTable>
    }
  </>)
}

const _busBreakLimtList = () => {
  return ( <>
    <div className={`${_prefix}-breaklimit-container-title`} style={{borderBottom: '#e6e6e6 solid 1px'}}>
      <span className={`${_prefix}-breaklimit-container-title-hLine`}/>
      <span style={{display: 'block'}}
            className={`${_prefix}-breaklimit-container-title-text`}>特批流程</span>
    </div>

    {
      <DataTable
          dataFormId='business-BusBreakLimtList'
          formReady={(dt)=>listFormReady(dt, 'business-BusBreakLimtList')}
          // requestData={false}
          params={{objectId: props.objectId}}
          // disableAutoScroll={true}
          contextPath={'mid'}
      >
      </DataTable>
    }
  </>)
}




const newAdd = (val) => {
  _this.$openModal(<specialApprovalList/>, {
    title: '请选择关联商务事项',
    width: '60%',
    defaultButton: true,
    readly:'false',
    dataType:'breakLimits',
    onOk: (modal, component, btn) => {
      btn.setDisabled(true);
      const rows = component.getSelectRows();
      if (!rows || rows.length <= 0){
        _this.$Message.warn('请至少选择一个商务事项！');
        btn.setDisabled(false);
        return;
      }
      const specialApprovalIds = [];
      rows.map(item => {
        specialApprovalIds.push(item.id);
      })
      debugger;
      val.invoke('saveSpecialApproval',{specialApprovalIds:specialApprovalIds,objectId:props.objectId}).then(() => {
        _this.$Message.success("添加成功！")
        val.refresh();
        modal.close();
      }).catch(e=>{
        _this.$Message.error(e.message)
        btn.setDisabled(false);
      })
    },
    onCancel(a, b) {
    }
  });
}



const formReady = (voList,key) => {
  debugger;
  breakLimitsThis[key]=voList;
 //   breakLimitsThis.voList=voList;
  let objectId = props.objectId;
  let objectType="breakApplyFile";
  if(!props.readOnly){
    breakLimitsThis[key].addTemplate([
      <Upload
          action={`/file/opr/uploadSimpleFileByObj/${objectId}/${objectType}`}
          fileListNumber={1}
          showUploadList={false}
          contextPath={'config'}
          onChange={onChangeUploadFile}
          name="新增"
      />
    ]);

    breakLimitsThis[key].addButton([
      {
        name: '删除',
        selectBind:true,
        onClick: removeFile
      }]);
    breakLimitsThis[key].setColumnTemplate('name', (text, record) => {
      return <><a onClick={() => eyePreviewFile(record)}>{text}</a><Icon onClick={() => removeFile(record)} style={{ marginLeft: '10px' }} type={'gy-delete'}></Icon><Icon type='gy-download' style={{ marginLeft: '10px' }} onClick={() => downloadFile(record)} /></>
    })
  }else {
    breakLimitsThis[key].setColumnTemplate('name', (text, record) => {
      return <><a onClick={() => eyePreviewFile(record)}>{text}</a><Icon type='gy-download' style={{ marginLeft: '10px' }} onClick={() => downloadFile(record)} /></>
    })
  }


  breakLimitsThis[key].setColumnTemplate('operate', (text, record, i) => {
    // <Button onClick={() => uploadAndUpdateFile(record)}>{'上传'}</Button>
    let objectId = props.objectId;
    let objectType = "breakApplyFile";
    return <div>
      {!props.readOnly&& <Upload
          action={`/file/opr/uploadAndUpdateSimpleFile/${objectId}/${objectType}/${record.fileId}`}
          disabled = {props.readOnly }
          fileListNumber={1}
          showUploadList={false}
          contextPath="config"
          onChange={onChangeUploadFile}
          name="上传"
      />}
    </div>;
  });

  breakLimitsThis[key].setColumnTemplate('fileType', (text, record, i) => {
    return "突破限制申请资料";
  });



}

const uploadAndUpdateFile = (record) => {
  let objectId = props.objectId;
  let objectType = "breakApplyFile";
  const uploadRef = ref(null);
  _this.$openModal(
      <Upload
          action={`/file/opr/uploadAndUpdateSimpleFile/${objectId}/${objectType}/${record.fileId}`}
          contextPath="config"
          disableOnlineSigning={false}
          showBeforeRent={false}
          ref={uploadRef}
          onChange={onChangeUploadFile}
      />,
      {
        title,
        defaultButton: true,
        refresh: breakLimitsThis.voList.refresh,
        onOk: (modal, component, but) => {
          modal.close();
        },
        onCancel: (modal, component) => {},
      }
  );
};

const downloadFile = (record) => {
  _this.$rest.download(`/file/opr/downloadFileByFileId/${record.fileId}`, 'get' ,{},{},{},'config');
}

const eyePreviewFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.name})
}

const getBreakLimitList= ()=>{
  let params = {
    procId:props.procId,
  }
  post(`/detector/getBreakInfo/${props.procId}`, params, undefined, 'config').then((value) => {
    if(value){
      //已突破限制的数据
      let blocks = []
      let list = value.data?.breakItemList
      list.map(item=>{
        let block = blocks.find(i=>i.groupCode===item.groupCode)
        if(!block){
          blocks.push({header:item.groupCode,items:[item]})
        }else{
          blocks.find(i=>i.title===item.groupCode).items.push(item)
        }
      })
      state.blocks=blocks
      state.limitWay = value.data.applyType
    }

  }).catch((error) => {
    _this.$Message.error(error.message);
  });
}


const _renderDetector = () => {
  let comp = <div className='m'>
    <Spin size="large" spinning={state.flag} tip="加载中...">
      <div className={`${_prefix}-breaklimit`}>
        {state.blocks.map((block, index) => {
          return (
              <div key={index} className={`${_prefix}-breaklimit-container`}>
                <div className={`${_prefix}-breaklimit-container-title`}
                     style={{borderBottom: block.header && block.header.length > 0 ? '#e6e6e6 solid 1px' : 'none'}}>
                  <span className={`${_prefix}-breaklimit-container-title-hLine`}/>
                  <span style={{display: block.header && block.header.length > 0 ? 'block' : 'none'}}
                        className={`${_prefix}-breaklimit-container-title-text`}>{block.header}</span>
                  <div
                      style={{marginLeft: '10px'}}>{block.done ? props.customEvent && props.customEvent.length > 0 && props.customEvent.find(custom => custom.code === block.code) && block.licit === false ?
                      <div>{props.customEvent.find(custom => custom.code === block.code)['element']}</div> : undefined : undefined}</div>

                </div>
                <div className={`${_prefix}-breaklimit-container-table`}>
                  {blockTable(block.items)}
                </div>
              </div>
          )
        })}


        <div className={`${_prefix}-breaklimit-container-title`} style={{borderBottom: '#e6e6e6 solid 1px'}}>
          <span className={`${_prefix}-breaklimit-container-title-hLine`}/>
          <span style={{display: 'block'}}
                className={`${_prefix}-breaklimit-container-title-text`}>申请突破方式选择</span>
        </div>
        <div className={`${_prefix}-breaklimit-container-item`}>
          <span className={`${_prefix}-breaklimit-container-item-title`}>申请突破方式:</span>
          <RadioGroup value={state.limitWay}disabled={props.readOnly} onChange={(e) => {
            state.limitWay = e.target.value;
          }}>
            <Radio value='1'>上传突破限制申请材料</Radio>
            {props.procId&&<Radio value='2'>征询他人意见</Radio>}
            <Radio value='3'>关联特批流程</Radio>
          </RadioGroup>
        </div>
      </div>

    </Spin>
  </div>;

    return comp

}
defineExpose({
  saveBreakApply
})

</script>
<style lang="less">
@import url('./style/index.less');
</style>
