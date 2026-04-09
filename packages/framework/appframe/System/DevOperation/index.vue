<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Button} from "@amix/components"

let _this  = getCurrentInstance().proxy

const state = reactive({
})

const formReady = (voinfo) =>{
  _this.voInfo = voinfo
  _this.voInfo.addButton([{
    name: '3031批量查询补充跑批',
    onClick: handleBatch
  }]);
}

const handleBatch = () => {
  _this.$confirm({
    title: '请输入批次号',
    content: (
      <div>
        <input
          id="batchQueryInput"
          placeholder="请输入批次号"
          style={{ width: '100%' }}
        />
      </div>
    ),
    onOk() {
      const inputValue = document.getElementById('batchQueryInput').value;
      if(inputValue) {
        console.log('输入的值:', inputValue);
        _this.$rest.post('/credlink/handleBatch', {batchNo: inputValue}, undefined,'pre')
      } else {
        _this.$message.warning('未输入查询条件');
      }
    },
    onCancel() {
      _this.$message.warning('取消批量查询');
    },
  });
}


const dataReady = (voinfo) => {
  _this.voInfo = voinfo

  // 隐藏模板字段，原模板显示，但数据为空
  _this.voInfo.setItemVisible('cloneProjNo', false);
  _this.voInfo.setItemVisible('lesseeName', false);
  _this.voInfo.setItemVisible('projType', false);
  _this.voInfo.setItemVisible('crdtid', false);
  _this.voInfo.setItemVisible('lesseeIdType', false);
  _this.voInfo.setItemVisible('lesseeIdNo', false);
  _this.voInfo.setItemVisible('bizType', false);
  _this.voInfo.setItemVisible('productName', false);
  _this.voInfo.setItemVisible('projManagerName', false);
  _this.voInfo.setItemVisible('departmentName', false);
}


const _render = () => {
  return (
      <div style={{height:'100%',margin:'10px 0px 0px 10px'}}>
        <Upload
            name='批量查询CL3031'
            action={`/credlink/queryCLBatch3031`}
            contextPath={'pre'}
        />
        <DetailInfo
            dataFormId="credit-AddManageCreditInfo"
            dataReady={dataReady}
            contextPath={'pre'}
            formReady={formReady}
            reading={true}
        />
      </div>
  )
}
</script>
<style lang='less'>
</style>
