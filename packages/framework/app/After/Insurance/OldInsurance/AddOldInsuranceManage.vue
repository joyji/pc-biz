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
  specialBigScene: {},

})
const infoFormReady = (voInfo) => {
  insThis.voInfo = voInfo;


}
const infoDataReady = (voInfo) => {
  insThis.voInfo = voInfo
}
const formReady = (voList) => {
  insThis.voList = voList;
  if (!props.readOnly) {
    insThis.voList.addTemplate([
      <Upload
          name='导入'
          // disabled={!props.param.readOnly}
          action={`/oldInsurance/importExcel/${props.param.id}`}
          onChange={uploadDataCallback}
          customDocumentSuffix={['.xls', '.xlsx']}
      />])
  }


}

const dataReady = (voList) => {
  insThis.voList = voList;

}

const uploadDataCallback = (status, ret) => {
  _this.$openLoading('导入中...')
  if (status === 'done') {
    const result = ret.response.data;
    if (result !== null && '' !== result) {
      _this.$Notify.success(result);
    } else {
      _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    }
    insThis.voList.refresh();
    _this.$closeLoading()
  }
  if (status === 'error') {
    _this.$Message.error(ret.error.message)
    _this.$closeLoading()
  }
}

const tempSave = (cb) => {
  _this.$Message.success("保存成功!");

}

const commit = (cb) => {
  return new Promise((resolve, reject) => {
    insThis.voList.invoke("saveDataList", {id: props.param.id}).then((data) => {
      _this.$Message.success("保存成功!");
      resolve();
    }).catch((e)=>{
      _this.$Notify.error(e.message);
      reject();
    });
  }).catch(err => {
    return Promise.reject();
  })


}

const _render = () => {
  return (
      <div>
        <Fieldset legend={'基本信息'}>
          <DetailInfo
              dataFormId="insurance-AddOldInsuranceInfo"
              dataReady={infoDataReady}
              formReady={infoFormReady}
              params={{id: props.param.id}}
              reading={props.readOnly}
              contextPath={'after'}
          />
        </Fieldset>
        <Fieldset legend={'详情数据'}>
          <DataTable
              dataFormId="insurance-AddOldInsuranceDetailList"
              formReady={formReady}
              dataReady={dataReady}
              contextPath="after"
              params={{id: props.param.id}}
              reading={props.readOnly}
              pageSize={20}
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
