<template>
  <component :is='_renderEnterpriseInfo'></component>
</template>

<script lang="jsx" setup>
import {Button, DataTable, DetailInfo, Message, openModal} from "@amix/components"

import {nextTick, reactive} from 'vue'
import { cache } from "@amix/tools";

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object,
  readOnly:Boolean,
})
const state = reactive({
  showCtr:false,
  showOld:false,
  custIds:'',
  afterReady: false,
})
const applyId = props.param.applyId;
const fromId = props.param.fromId;
const taskDefKey = props.param.workflowTask.taskDefKey;

//提交结束后展示历史关联记录
onMounted(() => {
  let status = props.param.workflowTask.workflowProc.status;
  if(status === 'abolished' || status === 'reject' || status === 'finished') {
    state.showOld = true;
  }

})


// state.showOld = await _this.$rest.get(`/workflow/process/workflowProc/{procId}`)

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  if('person' === props.param.custType || props.param.applyCustType === 'CUST_INFO_PERSON'){
    _this.voinfo.setItemRequired('relationProject',false)
    _this.voinfo.setItemVisible('relationProject',false)
  }
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  if(!voinfo.getValue('approveStatus') ||  !voinfo.getValue('approveStatus')){
    voinfo.setValue('approveStatus', "待提交");
  }
  _this.voinfo.setItemOnChange('relationProject',changeRelationProject)
  changeRelationProject(_this.voinfo.getValue('relationProject'))
}
const formReadyPer = (volist) => {
  _this.volist = volist
  if(!props.readOnly) {
    _this.volist.addButton([{
      name: '选择接收人',
      type: "primary",
      onClick: selectReceiver
    }])
  }
}

const dataReadyPer = (volist) => {

}
const formReadyAfter = (volist) =>{
  _this.afterList = volist;
  if(!props.readOnly) {
    _this.afterList.addButton([{
      name: '取消选择接收人',
      type: "primary",
      onClick: unselectReceiver
    }])
  }
}

const dataReadyAfter = (volist) =>{
  _this.afterList = volist;
  state.custIds = _this.afterList.getData().map(item=>item.custId).join(',')
  state.afterReady = true;
}

const formReadyCtr = (volist) =>{
  _this.ctrList = volist;
  _this.ctrList.setColumnTemplate('projNo', (text, record, i) => {
    return <a onClick={() => goDetail(record)}>{text}</a>
  })
}

const formReadyCtr1 = (volist1) =>{
  _this.ctrList1 = volist1;
  _this.ctrList1.setColumnTemplate('projNo', (text, record, i) => {
    return <a onClick={() => goDetail(record)}>{text}</a>
  })
}

const goDetail=(record)=>{
  _this.$rest.post(`/credit/checkToDetailAuth/${record.projNo}`, {},undefined,'pre').then(res =>{
    if(res && res.data){
      const workflowTask = {
        // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
        taskDefKey : "manageCreditFlowXXXX"
      };
      _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
        _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
          projManageId: record.projManageId,
          projNo:record.projNo,
          procId: res,
          workflowTask : workflowTask,
          readOnly: true
        })
      });
    }else{
      _this.$Message.error('未拥有权限！')
    }
  })
}

const dataReadyCtr = (volist) =>{
  _this.ctrList = volist;
  _this.ctrList.setData(_this.ctrList.getData().map(item=>{

    return {
      ...item,
      toManage:_this.afterList.getData().find(i=>i.custId===item.lesseeId).toIdNameVirName
    }
  })
  )

}

const dataReadyCtr1 = (volist1) =>{
  _this.ctrList1 = volist1;
}

const selectReceiver = () => {
  if(_this.volist.getAllSelectedRows().length==0){
    _this.$Message.warn('请至少选择一条')
    return;
  }
  openModal(<DataTable
      dataFormId="system-SelectUserList"
      contextPath="config"
      params={{ selectType: 4,userId: cache.getUser().id}}
      formReady={(volist) => _this.receiverList = volist}
  />, {
    title: '请选择接收人',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      let row = _this.receiverList.getAllSelectedRows()[0];
      if (!row) {
        _this.$Message.warn('请选中一条记录')
        return;
      }

      _this.afterList.removeRows(_this.volist.getAllSelectedRows().map(item=>{
        return {...item,fromIdNameVirName: item.userNameVirName,fromId: item.userId,toIdNameVirName:row.empName,toId:row.managerId,transferId:applyId,id:''}
      }))
      _this.afterList.addRows(_this.volist.getAllSelectedRows().map(item=>{
        return {...item,fromIdNameVirName: item.userNameVirName,fromId: item.userId,toIdNameVirName:row.empName,toId:row.managerId,transferId:applyId,id:''}
      }))
      state.custIds = _this.afterList.getData().map(item=>item.custId).join(',')
      modal.close()
      _this.volist.setSelectedRows([])
      tempSave();
    }
  })


}
const unselectReceiver=() =>{
  if(_this.afterList.getAllSelectedRows().length==0){
    _this.$Message.warn('请至少选择一条')
    return;
  }
  _this.afterList.removeRows(_this.afterList.getAllSelectedRows())
  state.custIds = _this.afterList.getData().map(item=>item.custId).join(',')
  tempSave();
}
const changeRelationProject = (value=>{
  if(value==='1'){
    state.showCtr = true
    state.custIds = _this.afterList.getData().map(item=>item.custId).join(',')
  }else{
    state.showCtr = false;
  }
})

const tempSave = () =>{
  return new Promise((resolve,reject)=>{
    Promise.all([_this.voinfo.saveWithoutValidate(),_this.$rest.post(`/cust/permission/saveTransfer/${applyId}`,{dataList:_this.afterList.getData()})])
        .then(res=>{
          resolve()
          _this.volist.refresh();
          _this.ctrList.refresh();
  }).catch(e=>{
    reject(e)
  })
  })

}

const save = async() =>{
  if(taskDefKey === 'CustTransfer_task01'){
    if(_this.afterList.getData().size() <=0 ){
      return Promise.reject('请选择移交对象')
    }
    return new Promise(async (resolve,reject)=>{
      try{
        await  _this.voinfo.saveData();
        let res =  await _this.$rest.post('/cust/permission/checkDoingWorkflow', {relationProject: _this.voinfo.getValue("relationProject") ,transferId: applyId,dataList: _this.afterList.getData(),fromId:_this.voinfo.getValue("createdBy"),custType:props.param.applyCustType})
        if(res.code === '00000000' && res.data.errMsg !== ''){
          reject(res.data.errMsg);
          return;
        }
        await _this.$rest.post(`/cust/permission/saveTransfer/${applyId}`,{dataList:_this.afterList.getData()})
        resolve()
      }
      catch (e){
        reject(e)
      }
    })
  }
}
const checkHandoverType = () =>{
  let transferType = _this.voinfo.getValue('transferType')
  return (transferType.includes('1') && _this.volist.getData().length!==0)
}
const _renderEnterpriseInfo = () => {
  return <div>
    <div>
      <Fieldset legend="客户移交">
        <DetailInfo
            dataFormId="cust-cust_ent_permission_transfer"
            params={{applyId: applyId}}
            formReady={formReady}
            contextPath={'cust'}
            dataReady={dataReady}
            saveMessageEnable={false}
            reading={props.readOnly}
        />
      </Fieldset>
    </div>
    <di style={{display:taskDefKey === 'CustTransfer_task01'?'':'none'}}><>{props.param.applyCustType === 'CUST_INFO_PERSON'?
      <Fieldset legend="客户信息(待选)">
        <DataTable
            dataFormId="cust-cust_indivi_permission_transfer_item"
            formReady={formReadyPer}
            dataReady={dataReadyPer}
            selectionType="multiple"
            pageSize={10}
            contextPath={'cust'}
            params={{fromId: fromId}}
            showHeaderTips
            majorKey={'custId'}
        />

      </Fieldset>
      :
      <Fieldset legend="客户信息(待选)">
        <DataTable
            dataFormId="cust-cust_ent_permission_transfer_item"
            formReady={formReadyPer}
            dataReady={dataReadyPer}
            selectionType="multiple"
            pageSize={10}
            contextPath={'cust'}
            params={{fromId: fromId}}
            showHeaderTips
            majorKey={'custId'}
        />
      </Fieldset>


    }</></di>
      {props.param.applyCustType === 'CUST_INFO_PERSON'?

      <Fieldset legend="客户信息(已选)">
        <DataTable
            dataFormId="cust-cust_indivi_permission_transfer_item2"
            formReady={formReadyAfter}
            dataReady={dataReadyAfter}
            params={{applyId: applyId}}
            contextPath={'cust'}
            pageSize={0}
            selectionType="multiple"
            saveMessageEnable={false}
        />
      </Fieldset>
      :
      <Fieldset legend="客户信息(已选)">
        <DataTable
            dataFormId="cust-cust_ent_permission_transfer_item2"
            formReady={formReadyAfter}
            dataReady={dataReadyAfter}
            params={{applyId: applyId}}
            selectionType="multiple"
            contextPath={'cust'}
            pageSize={0}
            saveMessageEnable={false}
            scroll={{
              x:1000,
              y:400
            }}
        />
       </Fieldset>}
      {state.afterReady && state.showCtr && !state.showOld &&
          <Fieldset legend="项目信息">
            <DataTable
                dataFormId="credit-CustEntPermissionTransferCtr"
                formReady={formReadyCtr}
                dataReady={dataReadyCtr}
                params={{applyId:applyId, fromId: fromId}}
                contextPath="pre"
                scroll={{
                  x:1000,
                  y:400
                }}
            />
          </Fieldset>
      }

    {state.showCtr && state.showOld &&
        <Fieldset legend="项目信息">
          <DataTable
              dataFormId="cust-cust_ent_permission_transfer_proj"
              formReady={formReadyCtr1}
              dataReady={dataReadyCtr1}
              params={{applyId: applyId}}
              contextPath="cust"
              scroll={{
                x:1000,
                y:400
              }}
          />
        </Fieldset>
    }

    </div>
}


defineExpose({
  // 暴露方法供父组件调用
  tempSave,
  save,
  checkHandoverType,
  getInfo:()=>_this.voinfo,
  getList:()=>_this.volist
})
</script>
<style lang='less'>
</style>
  