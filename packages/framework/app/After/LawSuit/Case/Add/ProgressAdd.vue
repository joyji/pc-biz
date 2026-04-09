<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo, MultiTablePicker } from "@amix/components"


const _this  = getCurrentInstance().proxy;
const props = defineProps(['param', 'reading']);
onMounted(() => {
})

const state = reactive({
  defaultSelectedRows: props.param.selectedRows,
})

const multiTablePickerRef = ref({});
const formReady = (voInfo) => {
  _this.voInfo = voInfo;

  _this.$rest.post('/lawsuitcase/getStageLastOne', { "caseId": props.param.caseId }, null, 'after'
  ).then((res) => {
    if (res.code === '00000000') {
      if (res.data != null && res.data.stageCode !== undefined && res.data.stageCode != null) {
        nextTick(() => {
          _this.voInfo.setValue("stageId", res.data.stageCode);
        })
      }else{
        // 默认赋值立案
        _this.voInfo.setValue("stageId", 'Register');
      }
    }
  })
  
  _this.voInfo.setValue("caseId", props.param.caseId);
  // 使用多选列表组件:MultiTablePicker
  _this.voInfo.setItemTemplate('contractNos', (text, record, index) => {
    return <div style={{ width: '100%' }}>
      <MultiTablePicker ref={multiTablePickerRef}
        dataFormId={"lawsuitcase-processorAddContractList"}
        params={{ "caseId": props.param.caseId }}
        title={'选择合同'}
        pageSize={10}
        contextPath={'after'}
        majorKey={'contractId'}
        majorText={'contractNo'}
        defaultSelectedRows={state.defaultSelectedRows}
        readOnly={props.reading}
        showClearBtn={!props.reading}
        onClear={onClear}
        onOk={onSaveSelected}
        iconClick={chooseData}
      >
        {{
          // 此处需要拼接 名称和信用码,需要使用 result 插槽,来自定义显示结果
          result: () =>
            <div class='pickerResult'>
              {state.defaultSelectedRows && state.defaultSelectedRows.length > 0 ?
                state.defaultSelectedRows.map((it) =>
                  <div class="seletedItem" style="{display: 'inline-flex',alignItems: 'center',background: '#ddd',borderRadius: '2px',padding:'4px 8px',margin: '0 8px 8px'}">
                    <span class="txt">{it.contractNo}</span>
                    {props.reading ? '' : <Icon onClick={() => removeItem(it.contractId)} type='Icon-Btn-Delete3' style={{ color: 'red', fontSize: '22px' }}></Icon>}
                  </div>
                )
                :
                '未选择数据'
              }
            </div>
        }}
      </MultiTablePicker>
    </div>
  })
}

// 单个删除
const removeItem = (contractId) => {
  state.defaultSelectedRows = state.defaultSelectedRows.filter(it => it.contractId !== contractId);
  nextTick(() => {
    multiTablePickerRef.value && multiTablePickerRef.value.removeItem && multiTablePickerRef.value.removeItem(state.defaultSelectedRows, contractId);
  })
  setContractVal()
}


// 清空
const onClear = () => {
  state.defaultSelectedRows = [];
  setContractVal()
}


// 点击弹层-确定事件
const onSaveSelected = (rows) => {
  const rowIds = state.defaultSelectedRows.map(it => it.contractId);
  if (rows) {
    rows.forEach(row => {
      if (!rowIds.includes(row.contractId)) {
        // 用于回写到结果面板上
        state.defaultSelectedRows.push({ contractId: row.contractId, contractNo: row.contractNo });
      }
    })
    multiTablePickerRef.value.setSelectedRows(state.defaultSelectedRows);
    setContractVal()
  }
}

const chooseData = () => {
  if (props.reading) {
    return false;
  }
  return true;
}


const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const setContractVal = () => {
  if (state.defaultSelectedRows != null && state.defaultSelectedRows.length > 0) {
    const contractNos = [];
    const contractIds = [];
    state.defaultSelectedRows.forEach(row => {
      contractNos.push(row.contractNo)
      contractIds.push(row.contractId)
    })

    _this.voInfo.setValue("contractNos", contractNos.join(','))
    _this.voInfo.setValue("contractIds", contractIds.join(','))
    _this.voInfo.setValue('contractList',state.defaultSelectedRows)
  } else {
    _this.voInfo.setValue("contractNos", null)
    _this.voInfo.setValue("contractIds", null)
    _this.voInfo.setValue('contractList',null)

  }
}

const save = (cb) => {
  _this.voInfo.validate(error => {
    if (!error) {
      _this.voInfo.saveData((err, value) => {
        if (!err) {
          // _this.voInfo.refresh();
          if (cb) {
            cb();
          }
        }
      });
    }else{
    }
  });
}

const getData = () => {
  return _this.voInfo.getData()
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="lawsuitcase-progressAdd"
      dataReady={dataReady}
      formReady={formReady}
      contextPath="after"
      params={{ progressId: props.param.progressId }}
      reading={props.reading}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save
})
</script>
