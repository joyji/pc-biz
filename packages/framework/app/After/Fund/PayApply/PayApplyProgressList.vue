<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

import { Button, GenerateImg } from '@amix/components';
import {utils} from '@amix/tools';
import {onUnmounted} from "vue";//引入

let _this = getCurrentInstance().proxy;
let insThis = {};


const props = defineProps({});

const {formatDate} = utils;

//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})


const state = reactive({
  adSearchTerm: { rentBalance: { value: [0, 100000], __opt: 'Range' } },
});

const generateImgRef = ref({});

const formReady = (voList) => {
  insThis.voList = voList;

  insThis.voList.addButton([
    {
      name: '下载投放明细',
      type: 'primary',
      selectBind: true,
      permissionCode: "B500",
      onClick: viewDetail,
    }, {
      name: '查看相关流程',
      type: 'primary',
      selectBind: true,
      permissionCode: "B501",
      onClick: viewProcess,
    },{
      name: '导出',
      type: 'primary',
      permissionCode: "B539",
      onClick: exportList
    }
  ]);


  insThis.voList.setColFixed(['contractNo', 'custName'], 'left')
}

const exportList = () => {
  insThis.voList.exportExcel(true, '投放进度查询'+formatDate( new Date(),'yyyyMMdd hhmmss')+'.xlsx');
}

// 下载图片
const downloadClick = () => {
  generateImgRef.value.downloadImg();
}

const viewDetail = () => {
  const record = insThis.voList.getSelectedRow();

  _this.$rest.post(`/fund/payapply/getPayDetail/${record.payDetailId}`, {}).then((res) => {
    if (res && res.data) {
      const info = res.data;
      const modalRef = _this.$openModal(<GenerateImg info={info} supportDownload={true} ref={generateImgRef}></GenerateImg>, {
        title: '投放明细',
        width: '450px',
        defaultButton: false,
        class: 'deliveryModal',
        footer: [
          <>
            <Button
              key="reset"
              disabled={false}
              loading={false}
              onClick={() => { modalRef.close() }}
            >关闭</Button>
            <Button
              key="ok"
              type="primary"
              onClick={() => downloadClick()}
            >下载图片</Button>
          </>
        ]
      })
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '获取支付明细数据失败！');
  });
}

const viewProcess = () => {
  const record = insThis.voList.getSelectedRow();

  _this.$flexTabs.open('查看流程', 'After/Fund/PayApply/PayApplyRelaFlowList', {
    ...record,
  });
}

const _render = () => {
  return (
    <DataTable
      dataFormId="payapply-PayApplyProgressList"
      formReady={formReady}
      contextPath="after"
      autoScroll={true}
      params={{}}
      enableTotal
      pageSize={20}
    />
  )
}
</script>

<style lang="less" scoped>
.ro-modal-com {
  min-height: 630px !important;
}

.ant-modal-header {
  background: #F3F3F3 !important;
  text-align: center;
}
</style>
