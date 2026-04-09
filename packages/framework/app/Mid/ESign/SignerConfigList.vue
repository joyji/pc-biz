<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message } from '@amix/components/src/index'
import SignerConfigInfo from './SignerConfigInfo';

let _this  = getCurrentInstance().proxy
const props = defineProps(['contractDocumentId'])

const state = reactive({})

onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;
};

const handleShowSignerInfo =(record)=> {
  const modalRef=_this.$openModal(<SignerConfigInfo />, {
      contractDocSignatoryId: record.contractDocSignatoryId,
      readOnly:true,
      title: '修改签约人',
      width:'80%',
      defaultButton: true,
      onOk: (modal, compnent, btn) => {
        compnent.save((err, value) => {
          if (!err) {
            modal.close();
            _this.voList.refresh();
          } else {
            btn.setLoading(false); // 取消按钮加载状态
          }
        });
      }
  })
}

const dataReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
     return <div>
        <a onClick={() => handleShowSignerInfo(record)}>修改</a>
    </div>;
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const render = () => {
  return (<DataTable
      dataFormId="esign-ESignSignatoryConfigList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="mid"
      params = {{contractDocumentId: props.contractDocumentId}}
  />)
}
</script>

<style lang="less">

</style>
