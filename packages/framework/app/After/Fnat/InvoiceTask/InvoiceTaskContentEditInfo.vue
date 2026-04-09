<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(["label", "legend", "taskId", "operationType"]);

const state = reactive({ reason: "" });

const getInvoiceContent = () => {
  return _this.voInfo.getValue("newInvoiceContent");
};

const formInfoReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const formReady = (voList) => {
  _this.voList = voList;
  let columns = _this.voList.getColumns();
  columns = columns.map((column) => {
    if (column.dataIndex === "reason") {
      column.title = props.label;
    }
    return column;
  });
};

const _render = () => {
  return (
    <div>
      <Fieldset legend={"内容"} showArrow={true}>
        <DetailInfo
          dataFormId="fnat-InvoiceTaskContentEditInfo"
          params={{
            taskId: props.taskId,
          }}
          formReady={formInfoReady}
          contextPath="after"
          saveMessageEnable={false}
        />
      </Fieldset>
      <Fieldset legend={props.legend} showArrow={true}>
        <DataTable
          dataFormId="fnat-InvoiceTaskOperationList"
          showPagination={false}
          formReady={formReady}
          contextPath="after"
          params={{ taskIds: [props.taskId], operationType: props.operationType }}
        />
      </Fieldset>
    </div>
  );
};

defineExpose({
  getInvoiceContent,
});
</script>
