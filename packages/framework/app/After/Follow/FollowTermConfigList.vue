<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable, Message} from '@amix/components';
import FollowTermConfigInfo from "./FollowTermConfigInfo.vue";

const props = defineProps({
})
const _this = getCurrentInstance().proxy;

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
        name: '修改',
        type: "primary",
        selectBind: true,
        permissionCode: 'B270',
        onClick: changeFollowTermConfig
      }]
  )
  _this.volist.addTemplate([<div>以下列表各期限指起租后x个自然日，特殊注明除外</div>])
}

const changeFollowTermConfig =()=> {
  const selectedRow = _this.volist.getSelectedRow();
  _this.$openModal(<FollowTermConfigInfo termConfigId={selectedRow.termConfigId} />, {
    termConfigId: selectedRow.termConfigId,
    title: '修改-'+selectedRow.supplierName,
    width:'800px',
    defaultButton: true,
    onOk: (modal, compnent, btn) => {
      compnent.save((err, value) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          btn.setLoading(false); // 取消按钮加载状态
        }
      });
    }
  })
}

const render = () => {
  return <DataTable
      dataFormId="follow-FollowTermConfigList"
      formReady={formReady}
      contextPath="after"
      scroll={{y:300}}
      params={{
        contractId: props.contractId,
        contractApplyId: props.contractApplyId
      }}
  />;
}
</script>
<style lang='less'>

</style>
