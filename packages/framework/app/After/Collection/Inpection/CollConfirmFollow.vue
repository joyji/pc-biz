<template>
  <component :is="_renderCompany"></component>
</template>



<script lang="jsx" setup>

import { cache } from "@amix/tools";
import { DetailInfo } from "@amix/components";
import { Button } from 'ant-design-vue';

import CollConfirmInfo from "./CollConfirmInfo.vue";
import PlanCollDate from "./PlanCollDate.vue";

import { nextTick } from 'vue';
const _this = getCurrentInstance().proxy;

const props = defineProps(["param", 'readOnly']);
const collConfirmInfoRef = ref(null);
const user = cache.getUser();
const objectId = props.param.ObjectId;
const saveType ="CollConfirmProcess"
const recordObj = props.param.record.pageParam ? JSON.parse(props.param.record.pageParam) : props.param;

const selectedFormReady = async (volist) => {
  _this.selectedList = volist;
  if (props.param.workflowTask.taskDefKey == 'CollConfirm01' && !props.readOnly) {
    _this.selectedList.setColumnTemplate('actualCollDate', (text, record, i) => {
      return (<div>{text}
        <a style="padding-left: 10px" onClick={() => setPlanCollDate(record)}>设置日期</a>
      </div>)
    })
  }

};
const setPlanCollDate = (record) => {
  _this.$openModal(<PlanCollDate id={record.id} saveType={saveType} refresh={refresh} siteId={record.siteId} />, {
    defaultButton: true,
    title: "设置实际催收日期",
    width: '25%',
    refresh: refresh,
    onOk: (modal, component, btn) => {
      component
          .save(modal)
          .then(() => {
          })
          .catch((e) => {
            btn.setLoading(false);
          });
    },
    onCancel: (a, b) => { },
  });
}




const getSelectData = () => {
  return _this.selectedList.getData();
}


const selectedDataReady = (volist) => {
  _this.selectedList = volist;
 };


const saveData = () => {
  collConfirmInfoRef.value.saveValidate();
}

const submitData = (cb) => {
  const voinfo = collConfirmInfoRef.value.getVoinfo()
  voinfo?.validate((res) => {
    if (!res) {
      if (!(props.param.workflowTask.taskDefKey == 'CollConfirm02')) {
        voinfo?.saveData();
      }
      cb();
    }
  })
}


const refresh = () => {
  _this.selectedList.refresh();
}


const _renderCompany = () => {
  return (
    <div>
      <div>
        <Fieldset legend="催收信息">
          <CollConfirmInfo
              ref={collConfirmInfoRef}
              param={{ ...props.param }}
              readOnly={props.readOnly}
          />
        </Fieldset>
      </div>
      <div>
          <Fieldset legend="现场催收合同清单">
            <DataTable
                dataFormId="inpection-CollConFirmContractList"
                formReady={selectedFormReady}
                dataReady={selectedDataReady}
                selectionType="multiple"
                params={{ id: props.param.ObjectId, payer: recordObj.payer }}
                contextPath={'after'}
                pageSize={0}
                scroll={{x:1100,y:470}}
            />
          </Fieldset>
      </div>
    </div>
  );
};
defineExpose({
  refresh,
  saveData,
  submitData,
  getSelectData
});
</script>
