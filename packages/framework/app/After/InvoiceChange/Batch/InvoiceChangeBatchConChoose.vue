<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DataTable, Fieldset} from "@amix/components";

const _this = getCurrentInstance().proxy;

const props = defineProps(["params"]);

onMounted(() => {
  console.log("info4参数---:{}", props.params)

})
const formReady = async (voList) => {
  _this.voList = voList;

  if (!props.params.readOnly){
    _this.voList.addButton({
      name: '退回至待选',
      type: "primary",
      selectBind: true,
      onclick: doDeleteChoose
    })
  }
}
const doDeleteChoose = (e, setArg) => {
  const selectRows = _this.voList.getSelectedRows();
  if (selectRows.length < 1) {
    return
  }
  const dateList = selectRows.map(row => {
    return row
  })
  _this.$rest.post('/InvoiceChange/deletedTableData', {
    dateList
  }, null, 'after').then((res) => {
    if (res.code === '00000000') {
      _this.$Message.success("退回成功")
      tableRefresh()
    }
  })
}
const tableRefresh = () => {
  _this.voList.refresh();
  _this.voList2.refresh()
}

const formReady2 = async (voList2) => {
  _this.voList2 = voList2
  if (!props.params.readOnly){
    _this.voList2.addButton(
        {
          name: '添加至已选',
          type: "primary",
          selectBind: true,
          onclick: doChooseContract
        })
  }
}
const doChooseContract = () => {
  const selectRows = _this.voList2.getSelectedRows();
  if (selectRows.length < 1) {
    return
  }
  const dateList = selectRows.map(row => {
    return row
  })
  _this.$rest.post('/InvoiceChange/saveTableData', {
    dateList
  }, null, 'after').then((res) => {
    if (res.code === '00000000') {
      _this.$Message.success("添加成功")
      tableRefresh()
    }
  })
}

const getData = () => {
  const result = {};
  const chooseData = _this.voList.getData();
  const unChooseData = _this.voList2.getData();
  result.chooseData = chooseData;
  result.unChooseData = unChooseData;
  return result;
}

const render = () => {
  return (
    <Fieldset legend={'变更合同选择'} >

        <Fieldset showArrow={true} legend={'未选数据'} expanded={!props.params.readOnly}>
          <div>
            <DataTable
                dataFormId="invoicechange-InvoiceChangeBatch_UnChooseList"
                formReady={formReady2}
                contextPath="after"
                selectionType="multiple"
                pageSize={15}
                params={{ recordId: props.params.recordId }}
            />
          </div>
        </Fieldset>
        <Fieldset showArrow={true}  legend={'本次变更信息(已选)'}>
          <div>
            <DataTable
                dataFormId="invoicechange-InvoiceChangeBatch_ContractChooseList"
                formReady={formReady}
                contextPath="after"
                selectionType="multiple"
                pageSize={15}
                params={{ recordId: props.params.recordId }}
            ></DataTable>
          </div>

        </Fieldset>
    </Fieldset>
  )
}
defineExpose({
  getData
})
</script>