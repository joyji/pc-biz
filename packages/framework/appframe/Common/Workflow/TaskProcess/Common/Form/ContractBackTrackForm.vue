<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import {DataTable, DataTablePicker, DetailInfo, NumberInput, openModal} from '@amix/components';
import TaskSelect from "../../../WorkflowTaskProcessor/TaskSelect.vue";


const _this = getCurrentInstance().proxy;
const props = defineProps({
  comment: String,
  taskId: String,
  procInstId: String,
  activityId: String,
});
let insThis = {}
const state = reactive({});
const formReady = (voinfo) => {
  insThis.voinfo = voinfo;

  insThis.voinfo.setItemSuffix('taskName', (text, record) => {
    return <Icon type="Icon-Form-SelectPopup-Nomal" onClick={chooseactivityName}/>
  })
}
const chooseactivityName = () => {
  openModal(h(TaskSelect, {
    taskId: props.taskId,
    autoConfig: true,
    procInstId: props.procInstId
  }), {
    onOk: (modal, component, btn) => {
      let selectedRow = component.getSelectedRow();
      insThis.voinfo.setValue('taskName', selectedRow.taskName);
      insThis.voinfo.setValue('activityId', selectedRow.taskKey);
      insThis.voinfo.setValue('assigneeId', selectedRow.assigneeId);
      insThis.voinfo.setValue('assignee', selectedRow.assignee);
      modal.close()
    },
    defaultButton: true,
    title: '请选择退回节点'
  })
}
const onSubmit = () => {
  return new Promise((resolve, reject) => {
    const data = insThis.volist.getData();
    insThis.voinfo.validate((err, values) => {
      if (!err) {
        if (data?.length > 0) {
          saveAll((err, values) => {
            resolve(insThis.voinfo.getData())
          });
        }
        else {
          _this.$Message.warn('退回标记记录不能为空！')
          reject();
        }
      } else {
        _this.$Message.warn('存在必输项未输入！')
        reject()
      }
    })
  })
}

const chooseLabelTaskName = (record) => {
  openModal(h(TaskSelect, {
    taskId: props.taskId,
    autoConfig: true,
    procInstId: props.procInstId
  }), {
    onOk: (modal, component, btn) => {
      let selectedRow = component.getSelectedRow();
      record.labelTaskKey = selectedRow.taskKey;
      record.labelTaskName = selectedRow.taskName + '(' + selectedRow.assignee + ')';

      modal.close()
    },
    defaultButton: true,
    title: '请选择标记对象'
  })
}
const listformReady = (volist) => {
  insThis.volist = volist;

  insThis.volist.addButton([
    {name: "新增", onClick: () => addRows()},
    {name: "复制", type: 'primary', onClick: () => copyRow()},
    {name: "保存", type: 'primary', onClick: () => saveAll()},
    {selectBind: true, name: "删除", onClick: () => deleteRows()}
  ])
  insThis.volist.setColumnTemplate('labelTaskName', (text, record) => {
    return (
        <div className={'ro-table-editableCell'}>
          <div className={`ro-data-table-td-com`}>
            <Input placeholder="请选择" value={text} readOnly suffix={<Icon type="Icon-Form-SelectPopup-Nomal"
                                                                            onClick={() => chooseLabelTaskName(record)}/>}></Input>
          </div>
        </div>
    )

  })
}

const addRows = () => {
  const newRow = {taskId: props.taskId};
  if (insThis.voinfo.getValue('taskKey')) {
    newRow.labelTaskKey = insThis.voinfo.getValue('taskKey');
  }
  if (insThis.voinfo.getValue('taskName')) {
    newRow.labelTaskName = insThis.voinfo.getValue('taskName') + '(' + insThis.voinfo.getValue('assignee') + ')';
  }
  insThis.volist.addRow(newRow);
}

const copyRow=()=>{
  let selectedRows = insThis.volist.getSelectedRows();
  if(selectedRows.length!==1){
    _this.$Message.warn('请选择一行数据！');
    return;
  }
  const selectedRow = insThis.volist.getSelectedRows()[0];
  insThis.volist.addRow({taskId: props.taskId,
    labelTaskKey:selectedRow.labelTaskKey,
    labelTaskName:selectedRow.labelTaskName,
    type:selectedRow.type,
    summary:selectedRow.summary,
    remark:selectedRow.remark
  });
}

const saveAll = (cb) => {
  const data = insThis.volist.getData();
  // 上传后更新文件信息再保存一下
  insThis.volist.saveData(data).then(() => {
    insThis.volist.refresh();
    cb&&cb(null,null)
  }).catch(error => {

  });
}


const deleteRows = () => {
  const selectedRow = insThis.volist.getSelectedRows();
  insThis.volist.deleteRows(selectedRow).then(() => {
    insThis.volist.refresh();
  })

}


const render = () => {
  return <div>
    <fieldset>
      <DetailInfo
          dataFormId={'workflow-ContractBackInfo'}
          contextPath={'workflow'}
          formReady={formReady}
      />
    </fieldset>
    <fieldset legend="操作质量标记">
      <DataTable
          dataFormId={'workflow-BackModifyList'}
          contextPath={'workflow'}
          formReady={listformReady}
          params={{taskId: props.taskId}}
          disableAutoScroll={true}
          editMode={true}
          selectionType='multiple'
      />
    </fieldset>
  </div>
}
defineExpose({
  onSubmit: onSubmit
})
</script>

<style lang='less'>

</style>
