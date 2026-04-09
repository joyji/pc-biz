<template>
  <component :is="renderDetail"></component>
</template>
<script lang="jsx" setup>
import DealerList from './DealerList.vue'
import { cache } from "@amix/tools";


import {
  Fieldset,
  DetailInfo,
  Button,
  Upload,
  Message,
  Download,
  DataTablePicker,
  Select, DataTable, TimePicker
} from "@amix/components";
import env from "@/../app/Prod/env";
import { nextTick, onBeforeMount } from 'vue';
import dayjs from "dayjs";
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  histTaskResourceMode: Boolean,
});
const roleType=props.param.roleType


const user = cache.getUser();

const fileType='品牌经销商授权文件';
const state = reactive({
  params: { brandId: null, brandCode: null, recordId: null, uuid: "" },
  brandList:[],
  brandObj:{},
  brandListSelect:[],
  selectVal:{},
  hasLoaded:false,
  brandIds:[],
  dealerIds:[]
});
state.params.brandId = props.param.brandId;
state.params.brandCode = props.param.brandCode;
state.params.procId = props.param.procId;
state.params.recordId = props.param.recordId;

_this.voListMaintainList = {}
_this.curData = {}

const getBrandList=(callBack)=>{
  _this.$rest.post('/brandDealer/getBrandList', {},null,'prod')
      .then(data => {
        state.brandListSelect = data.map(item=>{
          return {
            code:item.brandCode,
            name:item.brandName,
          }
        });
      })
      .catch(error => {
        // 处理异常
      })
}


onMounted(() => {
  getBrandList()
  _this.$rest.post('/brandDealer/queryBrandByRecordId',{
    recordId:props.param.recordId
  },null,'prod').then((res)=>{
    state.brandList = res.data
  }).then((res)=>{
    if (!state.brandList||state.brandList.length===0){
      nextTick(addBrand)
    }
  })



  // genData()
});
const genData = () =>{
  _this.$rest.post('/brandDealer/queryBrandByRecordId',{
    recordId:props.param.recordId
  },null,'prod').then((res)=> {
    state.brandList = res.data
    Object.keys(_this.voListMaintainList).map(i=>{
      _this.voListMaintainList[i].refresh&&_this.voListMaintainList[i].refresh()
    })
  })



}
const addBrandDealer = (relationId) => {
  _this.$rest.post('/brandDealer/queryRelation',{
    relationId:relationId
  },null,'prod').then((res)=>{
    if (res.data.brandCode){
      openListModal('请选择经销商', 'add',relationId)
    }else {
      _this.$Message.info("请先选择有效的品牌名称才可以添加经销商。");
    }
  })

}

const appendManageInput = () => {
  return <DataTablePicker
      dataFormId="customer-EquipManagerList"
      pageSize={10}
      title='请选择项目经理'
      param={{userId:user.id}}
      onOk={(e, row) => {
        row && _this.voInfoDetail.setData({
          managerId: row.id,
          managerName: row.name
        });
      }}
      contextPath={'config'}
  />
}


const openListModal = (title, operation,relationId) => {
  _this.$openModal(<DealerList/>, {
    title,
    defaultButton: true,
    operation,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      let row = component.getSelectedRows()
      if(row.length===0){
        _this.$Message.warn('请至少选择一条')
        return;
      }
      //校验是否是新经销商
      _this.$rest.post('/dealer/addDealerCheck',{
        relationId:relationId,
        row
      }).then((res)=>{
            _this.$rest.post('/brandDealer/addSave',{
              data: row,
              relationId:relationId,
              recordId:props.param.recordId
            },null,'prod').then((res)=>{
              if (res){
                _this.$Message.success("保存成功")
                _this.voListMaintainList[relationId].refresh()
              }else {
                _this.$Message.info("保存失败")
              }
            }).catch((e)=>{
              Message.warn(e.message)
            })
          }
      ).catch(e=> {
        _this.$Message.info(e.message)
      })
      modal.close()
    },
    onCancel: (modal, component) => {
    }
  })
}
const tableRefresh = () => {
  _this.voList.refresh()
}
const formReady = async (voInfo) => {

  _this.voInfoDetail = voInfo;
  const hasYWZC = user?.roles?.filter(item => item.code === 'R0205').length > 0;
  //业务支持岗发起的则展示项目经理 展示项目经理可选框
  if(roleType ==='R0205'){
    voInfo.setItemVisible('managerName', true);
    if(hasYWZC && !props.param.readOnly){
      voInfo.setItemRequired('managerName', true);
      voInfo.setItemSuffix('managerName', (value, item) => {
      return appendManageInput();
      });
    }
  }
};


const save = () =>{
  return _this.voInfoDetail.saveData();
}

const getData2  = () =>{
  let maintainDataList = [];
  state.brandList.forEach(item => {
    if(item.show){
      const maintainInfo = _this.voListMaintainList[item.id].getData();
      maintainDataList.push(maintainInfo);
    }
    console.log("-----data-----",maintainDataList)
    return maintainDataList;
  })
}
const disabledDate = (current) => {
  return current && current <dayjs().endOf("day").subtract(1, "day");
};
const formReadyMaintainList = (voList,id) => {
  // debugger
  _this.voListMaintainList[id] = voList;
  _this.voListMaintainList[id].setColumnTemplate('grantDueDate',(text, record, i)  => {
    return props.param.readOnly?text:(
        <div style={{width:'150px'}}><DatePicker
            value={text}
            onChange={ (v) => updateGrantDueDate(record.id,v)}
            disabledDate={disabledDate} disabled ={state.readOnly}
        /></div>
    );
  });
  _this.voListMaintainList[id].setColumnTemplate('operation', (text, record) => {
    return props.param.readOnly?null:(
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <Upload
              buttonType={"上传"}
              name={"上传"}
              key={Math.uuid()}
              classType={'link'}
              beforeUpload={beforeUploadAttachment}
              action={() => getUploadAttachmentURI(record)}
              onChange={(status) => onChangeUploadAttachment(status, id)}
          />&nbsp;
          <a onClick={() => deleteBrandDealer(record)} style={{width: '56px'}}>删除</a>
        </div>
    )
  });
  _this.voListMaintainList[id].setColumnTemplate('fileName', (text, record) => {
    let fileList = undefined
    if (record.fileName && record.fileName.value) {
      fileList = JSON.parse(record.fileName.value)
      return props.param.readOnly ? (<div style={{width: '400px'}}>
            {fileList.map(item => {
              return <Tooltip title={item.auth_cert_name}>
                <div style={{
                  color: '#0f56d5',
                  cursor: 'pointer',
                  width: '500px',
                  overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }} onClick={() => lastBaseFileOpen(item)}>{item.auth_cert_name}</div>

              </Tooltip>
            })}
          </div>
      ):(<div style={{width:'400px'}}>
            {fileList.map(item=>{
              return <Tooltip title={item.auth_cert_name}>
                <div style={{display: 'flex'}}>
                  <div style={{
                    color: '#0f56d5',
                    cursor: 'pointer',
                    width: '500px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }} onClick={() => lastBaseFileOpen(item)}>{item.auth_cert_name}</div>
                  <Icon style={{paddingLeft: '8px'}} onClick={() => deleteItem(item.file_id, id)}
                        type={'gy-delete'}></Icon>
                </div>

              </Tooltip>
            })}
          </div>
      )
    }else{
      return  <div style={{minWidth:'400px'}}></div>
    }
  });
};
const lastBaseFileOpen =(record) =>{
  _this.$previewDocument({fileId:record.auth_cert_url,fileName:record.auth_cert_name})
}
const updateGrantDueDate=(id,v)=>{
  _this.$rest.post('/brandDealer/updateGuaDate',{
    id,
    grantDueDate:v
  },null,'prod').then((res)=>{
    _this.voListMaintainList[id].refresh()
  })
}

const deleteItem = (fileId,id) => {
  _this.$rest.post('/dealer/deleteFile',{id:fileId}).then(() => {
    _this.voListMaintainList[id].refresh()
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}

//文件上传
const beforeUploadAttachment = (file, fileList, extral,id) => {
};
const getUploadAttachmentURI = (file) => {
  const fileType='brandDealer';
  return `/dealer/upload/${file.id}/${fileType}/${file.brandId}/${file.supplierCode}`;
};
const onChangeUploadAttachment = (status, id) => {
  if (status === "done") {
    Message.success("上传成功");
    _this.voListMaintainList[id].refresh()
    return;
  }
  if (status === "error") {
    Message.error("上传失败");
    return;
  }
};
const deleteBrandDealerInfo = (id) => {
  _this.voListMaintainList[id].removeRows([record])
}

const deleteBrandDealer = (record) => {
  _this.$Modal.confirm({
    title: "删除确认",
    content: "确定要删除吗",
    onOk: () => {
      _this.$rest.post('/brandDealer/deleteDealerById',{
        relationId: record.procId,
        id:record.id
      },null,'prod').then((res)=>{
        if (res.code==='00000000'){
          _this.$Message.info("删除成功");
          _this.voListMaintainList[record.procId].refresh()
        }else {
          _this.$Message.info("删除失败");
        }
      })
    },
    onCancel() {},
  });
}


const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    Message.info('导入成功');
    genData()
    console.log()
  }else if (fileStatus === 'error') {
    Message.info(data.error.message)
  }
}
const deleteBrand = (id) => {
  _this.$Modal.confirm({
    title: "删除确认",
    content: "确定要删除吗",
    onOk: () => {
      _this.$rest.post('/brandDealer/deleteBrand',{
        relationId:id
      },null,'prod').then((res)=>{
        if (res.code==='00000000'){
          _this.$Message.success("删除成功")
          genData()
        }else {
          _this.$Message.error("删除成功")
        }
      })
    },
    onCancel() {},
  });
}
const exportData = () => {
  _this.$rest.download('/dealer/downloadTemplate')
};

const dataReady = (voInfo) => {
  _this.voInfoDetail = voInfo;
};

const showFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
};
const beforeDownloadFile = (row) => {
  return new Promise((resolve, reject) => {
    if (!row.fileId) {
      reject(new Error());
    } else {
      resolve({
        action: `/common/FileOperateController/downloadFileByFileId/${row.fileId}`,
      });
    }
  });
};

const checkBrandSelectData=()=>{
  if (!state.brandList[0]) {
    return false;
  }
  let listb = state.brandList.filter(item => _this.voListMaintainList[item.id].getData());
  if (listb.length<=0){
    return false
  }else {
    return true;
  }
}
const checkBrandDealerStatus=()=>{
  const result={}
  let maintainDataList = [];
  state.brandList.forEach(item => {
    if(item.show){
      const maintainInfo = _this.voListMaintainList[item.id].getData().map(itemV=>{
        return {
          ...itemV,
          selectVal:state.selectVal[item.id]
        }
      });
      maintainDataList.push(maintainInfo);
    }
  })
  _this.$rest.post('/brandDealer/checkBrandDealerStatus',{
    brandDealerList: maintainDataList
  },null,'prod').then((res)=>{
    if (res.data.flag==='1'){
      result.flag=true;
      return true;
    }else {
      result.flag=false;
      result.brandName=res.data.brandName;
      result.supplierCode=res.data.supplierName;
      _this.$Message.info("["+res.data.brandName+"]["+res.data.supplierName+"]已有审批中记录，请勿重复提交");
      return false;
    }
  }).catch((e)=>{
    _this.$Message.error(e)
  })
}

const saveDataWithoutValidate = () => {
  // 点击暂存之后调用方法
  let maintainDataList = [];
  state.brandList.forEach(item => {
    if(item.show){
      const maintainInfo = _this.voListMaintainList[item.id].getData().map(itemV=>{
        return {
          ...itemV,
          selectVal:state.selectVal[item.id]
        }
      });
      maintainDataList.push(maintainInfo);
    }
  })
  console.log("---",props.param.recordId)
  _this.$rest.post('/brandDealer/brandDealerSaveHandle', {
    brandDealerList: maintainDataList,
    procId: props.param.procId,
    recordId:props.param.recordId
  },null,'prod')
      .then(data => {
        state.brandList = state.brandList.filter(fit => fit.show);
        _this.$Message.success('保存成功！');
      })
      .catch(error => {
        // 处理异常
        _this.$Message.error('保存失败！');
      })
};

const addBrand = () => {
  _this.$rest.post('/brandDealer/addBrand',{
    recordId:props.param.recordId
  },null,'prod').then((res)=>{
    genData()
  })
}

const saveBrandCode= (e,item)=>{
  console.log(e,item)
  _this.$rest.post('/brandDealer/saveBrandCode',{
    relationId:item.relationId,
    brandCode:e,
  },null,'prod')
}

// 品牌经销商授权-基本信息
const renderDetail=()=>{
  return (<div>
    <Fieldset legend={"基本信息"} toggle={false}  showArrow={false}>
      <DetailInfo
          dataFormId="branddealer-Detail"
          formReady={formReady}
          dataReady={dataReady}
          params={state.params}
          saveMessageEnable={false}
          reading={props.param.readOnly}
          context={env.context}
          contextPath={'prod'}
      />
    </Fieldset>
    <Fieldset legend={"品牌经销商维护"} toggle={false}  showArrow={false}>
      <div>{props.param.readOnly? <div></div>:
          <div style={{marginTop: '12px'}}>
            <Button onClick={addBrand} style={{marginRight: '8px'}} type={'primary'}>
              添加品牌
            </Button>
            <Upload
                action={`/dealer/importBrandDealer/${props.param.recordId}`}
                onChange={onChangeUploadFile}
                name={"批量导入"}
            />
            <Button onClick={exportData} type={'secondary'} style={{marginRight: '8px',marginLeft:'8px'}}>
              下载模板
            </Button>
          </div>
      }</div>

      {state.brandList.map(item => {
        return <div style={{position: 'relative'}}>
          <div>
              <div style={{paddingTop: '12px'}}>
                <span style={{paddingRight: '12px'}}>品牌名称</span>
                {props.param.readOnly?
                <Select style={{width: '200px'}} value={item.brandName} readOnly={true}/>:
                <Select style={{width: '200px'}} value={item.brandName} onChange={(e)=>saveBrandCode(e,item)} options={state.brandListSelect}/>}
                {props.param.readOnly?<div></div>:<Button type="primary" onClick={() => deleteBrand(item.relationId)} style={{marginRight: '8px',marginLeft:'8px',height:'32px'}}>删除品牌</Button>}
              </div></div>
              {props.param.readOnly ?<div></div>:
              <div style={{marginTop:'10px'}}><Button type="primary" onClick={() => addBrandDealer(item.relationId)}
                        style={{marginRight: '8px'}}>添加经销商</Button></div>}
          <DataTable
              dataFormId="branddealer-MaintainList"
              formReady={(volist) => formReadyMaintainList(volist, item.relationId)}
              params={{relationId: item.relationId}}
              saveMessageEnable={false}
              selectionType="multiple"
              reading={props.readOnly}
              context={env.context}
              pageSize={15}
              contextPath={'Prod'}
          />
        </div>
      })}
    </Fieldset>
  </div>)

}

defineExpose({
  save,
  saveDataWithoutValidate,
  getData2,
  checkBrandSelectData,
  checkBrandDealerStatus,
  recordId:props.param.recordId
})
</script>

<style lang="less"></style>
