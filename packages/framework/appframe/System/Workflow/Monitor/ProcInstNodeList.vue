<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  procId: String
})


const voList = ref(null);

const formReady = (dataTable) => {
  voList.value = dataTable;
};

const recoverProc = (cb) => {
  const row = voList.value.getSelectedRow();
  const params = {
    procId: props.procId,
    taskDefKey: row.taskKey
  };
  _this.$rest.post('/workflow/process/recoverProc', {}, {
    data: _this.$utils.param(params, true),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest'
    }
  })
      .then((data) => {
        cb('', '');
      })
      .catch((error) => {
        cb('', error);
      });
};


onMounted(() => {
})

const render = () => {
  return (
      <DataTable
          dataFormId="workflow-WorkFlowNodesNodesList"
          formReady={formReady}
          params={{procId: props.procId}}
      />
  )
}
</script>

