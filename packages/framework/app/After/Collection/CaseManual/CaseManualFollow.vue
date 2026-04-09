<template>
  <component :is="_renderCompany"></component>
</template>










<script lang="jsx" setup>

import { cache } from "@amix/tools";
import { DetailInfo } from "@amix/components";
import { Button } from 'ant-design-vue';

import CaseManualInfo from "./CaseManualInfo.vue";
import { nextTick } from 'vue';
const _this = getCurrentInstance().proxy;


const props = defineProps(["param", 'readOnly']);
const caseManualInfoRef = ref(null);
const user = cache.getUser();
const objectId = props.param.ObjectId;

const unselectFormReady = async (volist) => {
  _this.unselectList = volist;
  if (props.param.workflowTask.taskDefKey == 'CaseCollManual01' && !props.readOnly) {
    _this.unselectList.addButton([
      {
        name: '添加',
        onClick: add,
        type: 'primary',
        selectBind: true
      }
    ]);
  }
};

const unselectDataReady = (volist) => {
  _this.unselectList = volist;
 };
const add = () => {
  const data =_this.unselectList.getSelectedRows()
  _this.unselectList.invoke('add', {caseFollowId:objectId, data:data}).then(()=>{
    refresh();
  })
}

const selectedFormReady = async (volist) => {
  _this.selectedList = volist;

  if (props.param.workflowTask.taskDefKey == 'CaseCollManual01' && !props.readOnly) {
    _this.selectedList.addButton([
      {
        name: '删除',
        type: 'primary',
        onClick: del,
        selectBind: true
      }
    ]);
  }
};

const del= async() =>{
  await _this.selectedList.deleteRows(_this.selectedList.getSelectedRows());
  nextTick(()=>{
    _this.unselectList.refresh();
  })


}

const getSelectData = () => {
  return _this.selectedList.getData();
}


const selectedDataReady = (volist) => {
  _this.selectedList = volist;
 };


const saveData = () => {
  caseManualInfoRef.value.save();
}

const submitData = (cb) => {
  const voinfo = caseManualInfoRef.value.getVoinfo()
  voinfo?.validate((res) => {

    if (!res) {
      if (!(props.param.workflowTask.taskDefKey == 'CaseCollManual02')) {
        voinfo?.saveData();
      }
      cb();
    }
  })
}


const refresh = () => {
  _this.selectedList.refresh();
  _this.unselectList.refresh();
}


const _renderCompany = () => {
  return (
    <div>
      <div>
        <Fieldset legend="基础信息">
          <CaseManualInfo
              ref={caseManualInfoRef}
              param={{ ...props.param }}
              readOnly={props.readOnly}
          />
        </Fieldset>
      </div>
      <div>
        <Fieldset legend="业务合同选择">
          {props.param.workflowTask.taskDefKey == 'CaseCollManual01'  ?
              <Fieldset legend="未选数据"     >
                <DataTable
                    dataFormId={!props.readOnly  ?  'collection-CaseUnselect' : 'collection-CaseUnselect_1'   }
                    formReady={unselectFormReady}
                    dataReady={unselectDataReady}
                    hideAdBtn={true}
                    selectionType="multiple"
                    params={{
                      id: props.param.ObjectId
                    }}
                    contextPath={'after'}
                />
              </Fieldset>
          : null}
          <Fieldset legend="已选数据">
            <DataTable
                dataFormId="collection-CaseSelect"
                formReady={selectedFormReady}
                dataReady={selectedDataReady}
                selectionType="multiple"
                params={{ id: props.param.ObjectId }}
                contextPath={'after'}
            />
          </Fieldset>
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
