<template>
  <component :is='_renderBlackApplyPage'></component>
</template>

<script lang="jsx" setup>
import {DataTable, DetailInfo} from "@amix/components"

import SimpleDocList from "../../../../appframe/Common/DocList/Operate/SimpleDocList.vue";
import { useAppStore } from '@/stores/app'
import { nextTick } from "vue";
import BlackApplyDoc from './BlackApplyDoc.vue'
const store = useAppStore()

let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function,
  param: Object,
  readOnly:Boolean,
})
const getApplyData = () => {
    _this.$rest.get(`/blackList/getApplyById/${props.param.applyId}`,undefined,undefined,'cust').then((res) => {
      if(res.pickCertNos){
        state.certNos=res.pickCertNos.split(',')
      }
      state.hasInit=true

    })
  }
  
//页面挂载前，初始化数据源
onBeforeMount(() => {
  getApplyData();
})

const state = reactive({
  certNos:['default'],
  hasInit: false,
  sponsor: props.param.workflowTask?props.param.workflowTask.workflowProc.sponsor:_this.$cache.getUser().id
})

_this.roId = props.id


const formReady1 = (voInfo) =>{
  _this.voInfo = voInfo;
   
  
}
const dataReady1 = async(voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('listType',props.param.type)
  let flag = false
  let getUserRes = await _this.voInfo.invoke('getUser',{'sponsor':state.sponsor})
    if(getUserRes){
      const roles = getUserRes.data.roleIdList;
      if (roles) {
        flag = roles.includes('R0205')
     }
    }
  if(flag){//业务支持岗
    _this.voInfo.setItemVisible('provinceManager', true);
    _this.voInfo.setItemRequired('provinceManager',true);
    _this.voInfo.invoke('getUserList',{readOnly:props.readOnly}).then((data) => {
      if (data) {
        let ownIdDict = []
        data.forEach((item, index, array) => {
          ownIdDict.push({
            code:item.id,
            name:item.name,
          })
        })
        _this.voInfo.setItemDict('provinceManager', ownIdDict)
      }
    })
  }else{//非业务支持岗
    _this.voInfo.setItemVisible('provinceManager', false);
    _this.voInfo.setItemRequired('provinceManager',false);
  }
}


const save = (cb) => {
  return new Promise((resolve,reject)=>{
    if(props.param.record.taskDefKey !== 'BlackListMoveOutFlow_1'){
        resolve()
    }else{
      _this.voInfo.validate((error)=>{
      if(!error){
          if(_this.volist3.getData().length > 0){
        //校验是否在黑名单
            _this.voInfo.invoke("checkBlackOrGrey",{type : props.param.type,pickCertNos:_this.volist3.getData().map(item=>item.certNo).join(',')}).then((res)=>{
                if(res && res.data == null || res.data == ''){
                    //校验数据权限
                    // _this.voInfo.invoke('checkCanMoveOut',{sponsor : state.sponsor,pickCertNos:_this.volist3.getData().map(item=>item.certNo).join(','),type : props.param.type}).then((res)=>{
                      // if(res && res.data == null || res.data == ''){
                        //校验是否有审批中的流程
                        _this.voInfo.invoke('checkExistFlow',{applyId:props.param.applyId,type : props.param.type,pickCertNos:_this.volist3.getData().map(item=>item.certNo).join(',')}).then((res)=>{
                          if(res && res.data != null){
                                _this.$Message.error(res.data+"客户已经存在在途移出流程，请勿重复申请")
                          }else{
                              _this.voInfo.setValue('pickCertNos',_this.volist3.getData().map(item=>item.certNo).join(','));
                                //保存
                                nextTick(()=>{
                                  _this.voInfo.saveData((err, values) => {
                                  if (err) {
                                    _this.$Message.error(langData.base.appframe.system.saveFailed)
                                    reject(err)
                                  } else {
                                    resolve()
                                }
                                })
                              })
                          }
                        })
                      // }else{
                      //    _this.$Message.error("只能移出存在于黑名单客户内的客户")
                      // }
                    // })
                }else{
                 const custNames =  _this.volist3.getData().filter((item)  => res.data.contains(item.certNo)).map((item) => item.custName)
                  _this.$Message.error(custNames.join(",")+"已被移出黑名单，无需重复移出")
                }
            })
          
          }else{
              _this.$Message.error("请选中一条客户")
          }
      }
       
    })
    }
 
  
    })
}
const tempSave =  (cb) =>{
  _this.$openLoading();
  _this.voInfo.setValue('pickCertNos',_this.volist3.getData().map(item=>item.certNo).join(','));
  _this.voInfo.saveWithoutValidate((err, values) => {
      if (err) {
        _this.$Message.error(langData.base.appframe.system.saveFailed)
      }
      _this.$closeLoading();
    })
}

const cancel = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}



const formReady2 = (volist) =>{
  _this.volist2 = volist;
  if(!props.readOnly){
    _this.volist2.addButton([{
    name: '添加至已选客户信息',
    type: "primary",
    selectBind:true,
    onClick: pick
  }])
  }
 
}

const formReady3 = (volist) =>{
  _this.volist3 = volist;
  if(!props.readOnly){
  _this.volist3.addButton([{
    name: '退回至待选客户信息',
    type: "primary",
    selectBind:true,
    onClick: unPick
  }])
}
}

const pick =()=>{
  const selectCertNos = _this.volist2.getAllSelectedRows();
  const selectedCertNos = _this.volist3.getData();
  const selectedList = [];
  selectedCertNos.forEach(row =>{
    selectedList.push(row.certNo)
  })

    _this.volist3.removeRows(selectCertNos)
    _this.volist3.addRows(selectCertNos);

  // selectCertNos.forEach((item)=>{
  //   state.certNos.push(item.certNo)
  // })
  // _this.volist2.refresh()
  // _this.volist3.refresh()
}
const unPick = ()=>{
  const selectCertNos = _this.volist3.getAllSelectedRows();
  _this.volist3.removeRows(selectCertNos)
  // selectCertNos.forEach((item)=>{
  //   state.certNos.push(item.certNo)
  // })
  // _this.volist2.refresh()
  // _this.volist3.refresh()
}


const _renderBlackApplyPage = () => {
  return (
    <div>
    <div>
      <Fieldset legend="基本信息">
        <DetailInfo
          dataFormId="cust-black_apply"
          dataReady={dataReady1}
          saveMessageEnable={false}
          contextPath={'cust'}
          reading={props.readOnly}
          params = {{applyId :props.param.applyId}}
        />
      </Fieldset>
    </div>
    <div>
        {props.param.workflowTask.taskDefKey == 'BlackListMoveOutFlow_1'?<Fieldset legend="客户信息（待选）">
        {state.hasInit?<DataTable
          dataFormId="cust-black_apply_picked"
          saveMessageEnable={false}
          formReady={formReady2}
          selectionType={'multiple'}
          showPagination={true}
          pageSize = {20}
          openAdSearch={true}
          showHeaderTips={true}
          contextPath={'cust'}
          majorKey='certNo'
          params = {{certNos:state.certNos.join(','),type:props.param.type,sponsor:state.sponsor}}
        />:null}
      </Fieldset>: null}  
    </div>
    <div>
      <Fieldset legend="客户信息（已选）">
        {state.hasInit?<DataTable
          dataFormId="cust-black_apply_picked1"
          saveMessageEnable={false}
          formReady={formReady3}
          showPagination={false}
          openAdSearch={true}
          pageSize={200}
          contextPath={'cust'}
          selectionType={'multiple'}
          majorKey='certNo'
          params = {{certNos:state.certNos.join(','),type:props.param.type,sponsor:state.sponsor}}
        />:null}
        
      </Fieldset>
    </div>
    </div>

  )
}
defineExpose({
  // 暴露方法供父组件调用
  save,
  tempSave
})
</script>
<style lang='less'>

</style>
