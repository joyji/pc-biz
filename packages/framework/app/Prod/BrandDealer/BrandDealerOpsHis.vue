<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { DataTable, Message, Modal, Fieldset } from "@amix/components";
import env from "@/../app/Prod/env";
import BrandDealerApplyProcessor from "./Detail/Processor/BrandDealerApplyProcessor.vue";
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  brandCode: String,
  supplierCode: String,
  approvalFlow: String,
});
const state = reactive({});
const processor=ref({BrandDealerApplyProcessor})

onMounted(() => {
});
const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('approvalFlow',(text,record,i)=>{
    return (
        <a
            onClick={() =>
                _this.$rest.post('/brandDealer/getTaskAuth',{
                  procId:text,
                  assignee:record.lastAssigneeDesc
                }).then((res)=>{
                  if (res.code==='00000000'){
                    if (res.data){
                      _this.$flexTabs.open("品牌经销商", "Prod/BrandDealer/Detail/Processor/BrandDealerApplyProcessor", {
                        record: {taskId:record.taskId}
                      })
                    }else {
                      _this.$flexTabs.open('品牌经销商', 'Common/Workflow/TaskProcess/HistTaskPage', {
                        record: {
                          taskId: record.taskId,
                          pageParam: record.pageParam
                        },
                        contextPath: 'Prod',
                        preId: record._key
                      });
                    }
                  }
                }).catch(e=>{
                  _this.$Message.info(e.message);
                })
            }
        >
          {text}
        </a>
    );
  })



  _this.voList.setColumnTemplate("brandCode", (text, record, i) => {
    return (
      <a
        onClick={() =>
          _this.$flexTabs.open("品牌经销商", "Prod/BrandDealer/Detail", {
            brandId: record?.id,
            readOnly: true,
          })
        }
      >
        {text}
      </a>
    );
  });
  voList.setColumnTemplate("fileName", (text, record, i) => {
    let fileList = undefined
    if(record.fileName&&record.fileName.value){
      fileList = JSON.parse(record.fileName.value)
      return (<div>
            {fileList.map(item=>{
              return <div>
                <a onClick={() => lastBaseFileOpen(item)}>{item.auth_cert_name}</a>
              </div>
            })}

          </div>
      )
    }else{
      return  <div></div>
    }
  });
};
const lastBaseFileOpen =(record) =>{
  _this.$previewDocument({fileId:record.auth_cert_url,fileName:record.auth_cert_name})
}

const dataReady = (voList) => {
  _this.voList = voList;
};
const showFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.authCertUrl})
};
const render = () => {
  return (
    <div>
      <Fieldset legend={props.header}>
        <DataTable
          dataFormId="branddealer-OperationHistoryList"
          params={{brandCode:props.brandCode,supplierCode:props.supplierCode}}
          formReady={formReady}
          dataReady={dataReady}
          pageSize={20}
          contextPath={'Prod'}
        />
      </Fieldset>
    </div>
  );
};
</script>

<style lang="less"></style>
