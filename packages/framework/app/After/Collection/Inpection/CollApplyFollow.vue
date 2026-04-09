<template>
  <component :is="_renderCompany"></component>
</template>


<script lang="jsx" setup>

import { cache } from "@amix/tools";
import { DetailInfo } from "@amix/components";
import { Button } from 'ant-design-vue';

import CollApplyInfo from "./CollApplyInfo.vue";
import { nextTick } from 'vue';
import PlanCollDate from "./PlanCollDate.vue";
const _this = getCurrentInstance().proxy;


const props = defineProps(["param", 'readOnly']);
const collApplyInfoRef = ref(null);
const user = cache.getUser();
const objectId = props.param.ObjectId;
const saveType ="CollApplyProcess"

const unselectFormReady = async (volist) => {
  _this.unselectList = volist;
  if (props.param.workflowTask.taskDefKey == 'CollApply01' && !props.readOnly) {
    _this.unselectList.addButton([
      {
        name: '添加至已选',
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
  _this.unselectList.invoke('add', {siteInpectionFollowId:objectId, data:data}).then(()=>{
    refresh();
  })
}

const selectedFormReady = async (volist) => {
  _this.selectedList = volist;

  if (props.param.workflowTask.taskDefKey == 'CollApply01' && !props.readOnly) {
    _this.selectedList.addButton([
      {
        name: '退回至待选',
        type: 'primary',
        onClick: del,
        selectBind: true
      }
    ]);

    _this.selectedList.setColumnTemplate('planCollDate', (text, record, i) => {
      return (<div>{text}
        <a style="padding-left: 10px" onClick={() => setPlanCollDate(record)}>设置日期</a>
      </div>)
    })
  }



};

const setPlanCollDate = (record) => {
  _this.$openModal(<PlanCollDate id={record.id} saveType={saveType} refresh={tableRefresh} />, {
    defaultButton: true,
    title: "设置计划催收日期",
    width: '25%',
    refresh: tableRefresh,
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
  collApplyInfoRef.value.save();
}
const tableRefresh = () => {
  _this.selectedList.refresh();
}
const refresh = () => {
  _this.selectedList.refresh();
  _this.unselectList.refresh();
}

const _renderCompany = () => {
  return (
    <div>
      <div>
        <Fieldset legend="基本信息">
          <CollApplyInfo
              ref={collApplyInfoRef}
              param={{ ...props.param }}
              refresh={refresh}
              readOnly={props.readOnly}
          />
        </Fieldset>
      </div>
      <div>
        <Fieldset legend="现场催收发起申请">
          {props.param.workflowTask.taskDefKey == 'CollApply01'  ?
              <Fieldset legend="未选数据"     >
                <DataTable
                    dataFormId={'inpection-CollApplyUnselectList'}
                    formReady={unselectFormReady}
                    dataReady={unselectDataReady}
                    hideAdBtn={true}
                    selectionType="multiple"
                    params={{
                      id: props.param.ObjectId
                    }}
                    contextPath={'after'}
                    pageSize={0}
                    scroll={{x:1100,y:470}}
                />
              </Fieldset>
          : null}
          <Fieldset legend="已选数据">
            <DataTable
                dataFormId="inpection-CollApplySelectList"
                formReady={selectedFormReady}
                dataReady={selectedDataReady}
                selectionType="multiple"
                params={{ id: props.param.ObjectId }}
                contextPath={'after'}
                pageSize={0}
                scroll={{x:1100,y:470}}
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
  getSelectData
});
</script>
