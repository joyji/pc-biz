<template>
  <component :is="_businessSupport"></component>
</template>

<script lang="jsx" setup>
import { cache } from "@amix/tools";
import BusinessSupportAllocation from "./BusinessSupportAllocation"
let _this  = getCurrentInstance().proxy;
const user = cache.getUser();
const props = defineProps({});

const state = reactive({});
const styleObj = {display:'block', maxWidth:'200px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'};

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "权限分配",
      type: 'primary',
      icon: "Icon-Btn-Edit",
      permissionCode: 'B600',
      onClick: operation,
    },
    {
      name: "导出",
      icon: "Icon-Btn-Download-4",
      permissionCode: 'B600',
      onClick: handleExport,
    },
  ]);

};

const operateRecord = () => {
  const row = _this.voList.getSelectedRow();
  if (!row) {
    return;
  }
  _this.$flexTabs.open("操作记录", "Pre/DiffPricing/OperateRecordList", {
    pricingId: row.pricingId,
  });
};

const openDetail = (record) => {
  const id = record.id;
  _this.$flexTabs.open("差异化定价详情", "Pre/DiffPricing/DiffPricingApplyFlowInfo", {
    id: id,
    readOnly: true,
  });
};



const handleExport = () => {
  _this.voList.exportExcel(true, "业务支持管理" + _this.$dayjs(new Date()).format('YYYYMMDD') + '.xlsx');
};

const operation = () => {
  _this.$openModal(<BusinessSupportAllocation/>, {
    title: '权限分配',
    width:'95%',
    defaultButton: true,
    onOk(modal, component, button) {
      // component为弹窗内的组件实例
      component.saveOrgAndUser((err, value) => {
        if (!err) {
          modal.close();
          _this.$Message.success('分配成功！');
          tableRefresh()
        } else {
          _this.$Message.warn(err);
          button.setLoading(false)
        }
      })
    }
  })
};

const dataReady = (voList) => {
  _this.voList = voList;
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _businessSupport = () => {
  return (
      <DataTable
          dataFormId="configuration-BusinessSupportPermissions"
          formReady={formReady}
          dataReady={dataReady}
          autoScroll={true}
          params={{}}
          pageSize={20}
          contextPath={"config"}
          showToolTip={false}
      />
  );
};
</script>
<style lang="less"></style>
