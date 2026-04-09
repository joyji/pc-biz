<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { AutoTooltip } from "@amix/components";
const props = defineProps([]);

const _this = getCurrentInstance().proxy;
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: "导出",
      icon: "Icon-Btn-Download-4",
      permissionCode: "B172",
      onClick: exportExcel,
    },
  ]);

  _this.volist.setColumnTemplate('alloReason', (text, record, i) => {
    return (
        <AutoTooltip title={text}>
          <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
        </AutoTooltip>
    );
  });
};

const exportExcel = () => {
  _this.volist.exportExcel(true, "人工维护分配记录.xlsx");
};

const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-CollMmaRecordList"
        formReady={formReady}
        contextPath="after"
        pageSize={20} 
        autoScroll={true}
        hiddenTooltipColumns={['alloReason']}
      />
    </div>
  );
};
</script>
