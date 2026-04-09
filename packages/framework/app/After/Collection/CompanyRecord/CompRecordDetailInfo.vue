<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id"]);

const _this = getCurrentInstance().proxy;


const state = reactive({
  W: 0
});

onMounted(() => {
  state.W = _this.establish.clientWidth * 0.2
})

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;

  _this.voinfo.setColumnTemplate('oldValue', (text, record, i) => {
    return (
      <AutoTooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </AutoTooltip>
    );
  });

  _this.voinfo.setColumnTemplate('newValue', (text, record, i) => {
    return (
      <AutoTooltip title={text}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </AutoTooltip>
    );
  });


};
const render = () => {
  return (
    <div ref={instance => _this.establish = instance} >
      <DataTable
        dataFormId="collection-CollCompOptRecordDetailList"
        formReady={formReady}
        contextPath="after"
        params={{
          id: props.id,
        }}
      />
    </div>
  );
};
defineExpose({});
</script>
