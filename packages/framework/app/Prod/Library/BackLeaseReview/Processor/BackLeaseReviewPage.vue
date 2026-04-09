<template>
 <div>
    <Fieldset legend="基本信息" :showArrow="false">
      <DetailInfo
        dataFormId="backleaser-BackLeaseReviewInfo"
        :formReady="infoFormReady"
        :dataReady="infoDataReady"
        :params="{ id: props.param.id }"
        contextPath="Prod"
        :readOnly="props.param.readOnly"
      />
    </Fieldset>
   
    <Fieldset legend="回租租赁物审核清单" :showArrow="true">
     <template v-if="state.infoReady" >
        <BackLesaeReviewAcceptanceList
          :params="{
            id: props.param.id,
            objectType: props.param.workflowTask.workflowProc.objectType,
            lesseeId: state.lesseeId,
            bizDirectionBig: state.bizDirectionBig,
            taskDefKey: props.param.workflowTask.taskDefKey,
            taskName: props.param.workflowTask.taskName,
            taskCreateTime: state.createdTime,
            readOnly: props.param.readOnly
          }"
          :param="props.param"
          :fileRefresh="fileRefresh"
        />
         </template>
      </Fieldset>
  </div>
</template>
<script lang="jsx" setup>
import {cache} from '@amix/tools'
import BackLesaeReviewAcceptanceList from "./BackLesaeReviewAcceptanceList.vue";
import { nextTick, reactive } from "vue";
import { Fieldset} from "@amix/components";

let _this  = getCurrentInstance().proxy
const props = defineProps(['param','readOnly','getSubRegionComponent'])


const state = reactive({
  bizDirectionBig:null,
  lesseeId:null,
  infoReady:false,
  createdTime:null,
});

const infoDataReady = (voInfo) => {
  _this.voInfo = voInfo;
  state.infoReady = true;

}
const infoFormReady = (voInfo) => {

  _this.voInfo = voInfo;
  const user = cache.getUser();
  state.bizDirectionBig = _this.voInfo.getValue('bizDirectionBig');
  state.createdTime = _this.voInfo.getValue('createdTime');
  debugger
  state.lesseeId = _this.voInfo.getValue('lesseeId');

  if (!props.param.readOnly){
    _this.voInfo.setItemSuffix('lesseeName', () => {
      return (
          <DataTablePicker
              dataFormId="cust-credit_ent_customer_pick"
              params={{creator:user.id}}
              pageSize={10}
              openAdSearch={true}
              autoClose={false}
              contextPath="cust"
              title = '请选择客户'
              onOk={(e, row,close) => {
                if (row) {
                  row && _this.voInfo.setData({
                    lesseeName: row.custName,
                    lesseeId: row.id
                  });
                  state.lesseeId = row.id;
                  close();
                }
              }}
          />
      );
    });

    if (["BackLeaseReviewApply_01","BackLeaseReviewChange_01"].contains(props.param.workflowTask.taskDefKey)){
      let haveSupRole = false;
      if(user.roles){
        let supRole = user.roles.filter(x=>{return x.code=='R0205'})
        if(supRole&&supRole.length>0){
          haveSupRole = true;
        }
      }
      if(haveSupRole){
        let value1 = _this.voInfo.getValue("lesseeId");
        if (value1 ===  null || value1 === ''){
          _this.voInfo.setValueReadonly('managerName',true);
        }else{
          _this.voInfo.invoke('getManagerIdByUserId',{lesseeId:value1}).then((res) => {
            if (res && res.size() > 0) {

              _this.voInfo.setItemSuffix('managerName', () => {
                return (
                    <DataTablePicker
                        dataFormId="system-credit_pickUser"
                        pageSize={10}
                        contextPath="config"
                        params={{manageIds:res.join(',')}}
                        title = '请选择项目经理'
                        onOk={(e, row) => {
                          row && _this.voInfo.setData({
                            managerName: row.name,
                            managerId: row.id,
                          });
                          modifymanager(props.param.id,row.id,row.name);
                          _this.voInfo.invoke('getBigDirection', {userId:row.id}).then((data) => {
                            if(data){
                              _this.voInfo.setData({
                                bizDirectionBig:data
                              });
                            }

                          }).catch(e=>[
                            _this.$message.error(e.message)
                          ])
                        }}
                    />
                );
              });
            }
          })
        }
      }
    }
  }

  _this.voInfo.setItemOnChange('lesseeId',(value)=>{
    state.lesseeId = value;
    modifyLessee(props.param.id,value,_this.voInfo.getValue('lesseeName'));

    let haveSupRole = false;
    if(user.roles){
      let supRole = user.roles.filter(x=>{return x.code=='R0205'})
      if(supRole&&supRole.length>0){
        haveSupRole = true;
      }
    }

    if(!haveSupRole) return
    _this.voInfo.setData({
      managerName: null,
      managerId: null,
      bizDirectionBig:null,
    });
    modifymanager(props.param.id,null,null);
    _this.voInfo.invoke('getManagerIdByUserId',{lesseeId:value}).then((res) => {
      if (res && res.size() > 0) {

        _this.voInfo.setItemSuffix('managerName', () => {
          return (
              <DataTablePicker
                  dataFormId="system-credit_pickUser"
                  pageSize={10}
                  contextPath="config"
                  params={{manageIds:res.join(',')}}
                  title = '请选择项目经理'
                  onOk={(e, row) => {
                    row && _this.voInfo.setData({
                      managerName: row.name,
                      managerId: row.id,
                    });
                    modifymanager(props.param.id,row.id,row.name);
                    _this.voInfo.invoke('getBigDirection', {userId:row.id}).then((data) => {
                      if(data){
                        _this.voInfo.setData({
                          bizDirectionBig:data
                        });
                      }
                    }).catch(e=>[
                      _this.$message.error(e.message)
                    ])
                  }}
              />
          );
        });
      }
    })
  })
  _this.voInfo.setItemOnChange('bizDirectionBig',(value)=>{
    state.bizDirectionBig = value;
    state.infoReady=false;
    nextTick(()=>{
      state.infoReady=true;
    })
  })


}

const modifyLessee = (applyId,lesseeId,lesseeName,e) => {
  //调用接口,更新字段值
  _this.$rest.post('/leasereview/updateLessee', {
    'applyId':applyId,
    'lesseeId':lesseeId,
    'lesseeName':lesseeName,
  },{},'prod').then(res=>{
  }).catch(e=>{
    _this.$Message.error('承租人修改失败');
  })
}

const modifymanager = (applyId,managerId,managerName,e) => {
  //调用接口,更新字段值
  _this.$rest.post('/leasereview/modifymanager', {
    'applyId':applyId,
    'managerId':managerId,
    'managerName':managerName,
  },{},'prod').then(res=>{
  }).catch(e=>{
    _this.$Message.error('承租人修改失败');
  })
}
const fileRefresh = () =>{

    props?.getSubRegionComponent&&props?.getSubRegionComponent('BackLeaseReviewApplyDocList')&&props?.getSubRegionComponent('BackLeaseReviewApplyDocList')?.refreshDoc();
    props?.getSubRegionComponent&&props?.getSubRegionComponent('BackLeaseReviewChangeDocList')&&props?.getSubRegionComponent('BackLeaseReviewChangeDocList')?.refreshDoc();
}

const tempSave = (cb) => {

  _this.voInfo.invoke("saveData", {id: props.param.id,data: _this.voInfo.getData()}).then((data) => {
    _this.$Message.success("保存成功!");
  }).catch((e)=>{
    _this.$Message.error(e.message);
  });
}

const commit = (cb) => {
  return new Promise((resolve, reject) => {
    // tempSave();
    _this.voInfo.invoke("checkData", {id: props.param.id,taskDefKey:props.param.workflowTask.taskDefKey}).then((data) => {
      resolve();
    }).catch((e)=>{
      _this.$Message.error(e.message);
      return Promise.reject();
    });
  }).catch(err => {
    _this.$Message.error(err.message);
    return Promise.reject();
  })
}
defineExpose({
  tempSave,
  commit
})
</script>

<style lang="less">

</style>
