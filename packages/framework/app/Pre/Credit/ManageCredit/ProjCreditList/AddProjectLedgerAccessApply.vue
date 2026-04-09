<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Fieldset} from "@amix/components"
import {Upload, Message} from '@amix/components';

let _this = getCurrentInstance().proxy;
const props = defineProps(['param', 'readOnly']);
let insThis = {};
const state = reactive({

})


const infoDataReady = (voInfo) => {
  insThis.voInfo = voInfo;
}

const infoFormReady = (voInfo) => {
  insThis.voInfo = voInfo;
}

const beforeFormReady = (voList) => {
  insThis.beforeVoList = voList;

  if (!props.readOnly){
    insThis.beforeVoList.addButton([
      {
        type: 'primary',
        name: '添加',
        onClick: () => newAdd(),
      }
    ]);
  }

}

const beforeDataReady = (voList) => {
  insThis.beforeVoList = voList;
}

const afterFormReady = (voList) => {
  insThis.afterVoList = voList;

  if (!props.readOnly){
    insThis.afterVoList.addButton([
      {
        type: 'primary',
        name: '移除',
        onClick: () => deleted(),
      }
    ]);
  }
}

const afterDataReady = (voList) => {
  insThis.afterVoList = voList;
}

const tempSave = (cb) => {
  insThis.voInfo.invoke("saveDataInfo", {id: props.param.id,data: insThis.voInfo.getData()}).then((data) => {
    _this.$Message.success("保存成功!");
  }).catch((e)=>{
    _this.$Message.error(e.message);
  });

}

const deleted = () => {
  const rows = insThis.afterVoList.getAllSelectedRows();
  insThis.afterVoList.invoke("deleteDateList", {id: props.param.id, rows: rows}).then((data) => {
    _this.$Message.success("移除成功!");
    insThis.beforeVoList.refresh();
    insThis.afterVoList.refresh();
  }).catch((e)=>{
    _this.$Message.error(e.message);
  });

}

const newAdd = () => {
  const rows = insThis.beforeVoList.getAllSelectedRows();
  insThis.beforeVoList.invoke("newAdd", {id: props.param.id, rows: rows}).then((data) => {
    _this.$Message.success("添加成功!");
    insThis.beforeVoList.refresh();
    insThis.afterVoList.refresh();
  }).catch((e)=>{
    _this.$Message.error(e.message);
  });
}

const commit = (cb) => {
  return new Promise((resolve, reject) => {

    let applyReason = insThis.voInfo.getValue('applyReason');
    let validityPeriod = insThis.voInfo.getValue('validityPeriod');

    if (applyReason  === null  || applyReason === '' ){
      _this.$Message.error("申请原因不能为空!");
      return Promise.reject();
    }
    if ( validityPeriod === null  || validityPeriod === ''){
      _this.$Message.error("有效期限不能为空!");
      return Promise.reject();
    }
    tempSave();
    insThis.afterVoList.invoke("saveDataList", {id: props.param.id}).then((data) => {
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

const _render = () => {
  return (
      <div>
        <Fieldset legend={'查询权限申请'}>
          <DetailInfo
              dataFormId="credit-ProjCreditReviewPermissionApply"
              dataReady={infoDataReady}
              formReady={infoFormReady}
              params={{id: props.param.id}}
              reading={props.readOnly}
              contextPath={'pre'}
          />
        </Fieldset>
        { !props.readOnly ?
        <Fieldset legend={'待选择项目信息'}>
          <DataTable
              dataFormId="credit-ProjCreditReviewPermissionBeforeList"
              formReady={beforeFormReady}
              dataReady={beforeDataReady}
              contextPath="pre"
              reading={props.readOnly}
              pageSize={20}
              selectionType={'multiple'}
              majorKey={'projManageId'}
          />
        </Fieldset> : null
      }
        <Fieldset legend={'已选择项目信息'}>
          <DataTable
              dataFormId="credit-ProjCreditReviewPermissionAfterList"
              formReady={afterFormReady}
              dataReady={afterDataReady}
              contextPath="pre"
              params={{id: props.param.id}}
              reading={props.readOnly}
              pageSize={20}
              selectionType={'multiple'}
              majorKey={'projManageId'}
          />
        </Fieldset>
      </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  tempSave,
  commit
})
</script>
<style lang='less'>

</style>
