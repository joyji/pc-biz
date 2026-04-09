<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy;

const props = defineProps(["label", "legend", "taskIds", "operationType"]);

const state = reactive({ reason: "" });

const getReason = () => {
  return state.reason;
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
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: "100px" }}>{props.label}</div>
          <TextArea style={{width:'100%'}} value={state.reason} onChange={(value) => (state.reason = value)} />
        </div>
      </Fieldset>
      <Fieldset legend={props.legend} showArrow={true}>
        <DataTable
          dataFormId="fnat-InvoiceTaskOperationList"
          showPagination={false}
          formReady={formReady}
          contextPath="after"
          params={{ taskIds: props.taskIds, operationType: props.operationType }}
        />
      </Fieldset>
    </div>
  );
};

defineExpose({
  getReason,
});
</script>
