<template>
  <component :is="_renderCompany"></component>
</template>

<script lang="jsx" setup>
import LeaveQuashCaseInfo from "./LeaveQuashCaseInfo.vue";

const _this = getCurrentInstance().proxy;
const state = reactive(
    {
      "selectFinish": false,
      "unSelectFinish": false,
      'status': null
    });

const props = defineProps(['param', 'readOnly']);

const objectId = props.param.ObjectId;

const unselectFormReady = async (volist) => {
  _this.unselectList = volist;

  if (props.param.workflowTask.taskDefKey == 'LeaveQuashCaseFlow01' && !props.readOnly) {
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
  state.unSelectFinish = true;
};


const selectedFormReady = async (volist) => {
  _this.selectedList = volist;
  if (props.param.workflowTask.taskDefKey == 'LeaveQuashCaseFlow01' && !props.readOnly) {

    _this.selectedList.addButton([
      {
        name: '删除',
        onClick: del,
        type: 'primary',
        selectBind: true
      }
    ]);
  }

};

const selectedDataReady = (volist) => {
  _this.selectedList = volist;
  state.selectFinish = true
};


const getCaseSelect = () => {
  return _this.selectedList.getData()
}

const refresh = () => {
  _this.selectedList.refresh();
  _this.unselectList.refresh();
}

const add = () => {
  const data = _this.unselectList.getSelectedRows()
  _this.unselectList.invoke('add', {caseFollowId: objectId, data: data}).then(() => {
    refresh();
  })
}

const del = () => {
  const data = _this.selectedList.getSelectedRows()
  _this.selectedList.deleteRows(data).then(() => {
    _this.unselectList.refresh();
  });
}

const saveAll = () => {
  return _this.leaveQuashCaseInfo.save()
}
const setStatus = (status) => {
  state.status = status;
}

const _renderCompany = () => {
  return (
      <div>
        <div>
          <Fieldset legend="基础信息">
            <LeaveQuashCaseInfo
                param={{...props.param}}
                ref={instance => _this.leaveQuashCaseInfo = instance}
                setStatus={setStatus}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend="业务合同选择">
            {props.param.workflowTask.taskDefKey == 'LeaveQuashCaseFlow01'  ?
                <Fieldset legend="未选数据">
                  {state.status ? <DataTable
                      dataFormId= {!props.readOnly  ?  'collection-CaseUnselect' : 'collection-CaseUnselect_1'   }
                      formReady=   {unselectFormReady}
                      hideAdBtn={true}
                      dataReady={unselectDataReady}
                      selectionType="multiple"
                      params={{id: objectId, status: state.status}}
                      reading={props.readOnly}
                      contextPath={'after'}
                  /> : null}
                </Fieldset>
                : null}
            <Fieldset legend="已选数据">
              <DataTable
                  dataFormId="collection-CaseSelect"
                  formReady={selectedFormReady}
                  dataReady={selectedDataReady}
                  selectionType="multiple"
                  params={{id: objectId}}
                  reading={props.readOnly}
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
  getCaseSelect,
  saveAll
});
</script>
